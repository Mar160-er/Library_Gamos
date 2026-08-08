import type { Book } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import type {
  BookWithLocation,
  BookFormData,
  BookFilter,
  BookStatus,
} from '@/lib/types'

/**
 * Derives the display status of a book based on available copies.
 * UNAVAILABLE = 0, LOW_STOCK = 1, AVAILABLE > 1
 */
export function deriveBookStatus(availableCopies: number): BookStatus {
  if (availableCopies <= 0) return 'UNAVAILABLE'
  if (availableCopies === 1) return 'LOW_STOCK'
  return 'AVAILABLE'
}

/**
 * Transforms a raw Prisma Book+ShelfLocation record into BookWithLocation,
 * computing the derived `status` and `borrowedCount` fields.
 */
async function enrichBook(
  book: Book & { shelfLocation: import('@prisma/client').ShelfLocation | null }
): Promise<BookWithLocation> {
  const borrowedCount = await prisma.borrowTransaction.count({
    where: {
      bookId: book.id,
      status: { not: 'CANCELLED' },
    },
  })
  return {
    ...book,
    status: deriveBookStatus(book.availableCopies),
    borrowedCount,
  }
}

/**
 * Batch-enriches a list of books in a single aggregate query.
 */
async function enrichBooks(
  books: Array<Book & { shelfLocation: import('@prisma/client').ShelfLocation | null }>
): Promise<BookWithLocation[]> {
  if (books.length === 0) return []

  const bookIds = books.map((b) => b.id)

  // Count non-CANCELLED transactions per book in one query
  const counts = await prisma.borrowTransaction.groupBy({
    by: ['bookId'],
    where: {
      bookId: { in: bookIds },
      status: { not: 'CANCELLED' },
    },
    _count: { id: true },
  })

  const countMap = new Map(counts.map((c) => [c.bookId, c._count.id]))

  return books.map((book) => ({
    ...book,
    status: deriveBookStatus(book.availableCopies),
    borrowedCount: countMap.get(book.id) ?? 0,
  }))
}

/**
 * Creates a new book. Sets availableCopies = totalCopies.
 * Throws if the ISBN is already in use.
 */
export async function createBook(data: BookFormData): Promise<BookWithLocation> {
  const existing = await prisma.book.findUnique({ where: { isbn: data.isbn } })
  if (existing) {
    throw new Error(`A book with ISBN "${data.isbn}" already exists.`)
  }

  const book = await prisma.book.create({
    data: {
      title: data.title,
      author: data.author,
      isbn: data.isbn,
      category: data.category,
      publisher: data.publisher,
      yearPublished: data.yearPublished,
      description: data.description,
      coverImageUrl: data.coverImageUrl,
      totalCopies: data.totalCopies,
      availableCopies: data.totalCopies, // available starts equal to total
      shelfLocationId: data.shelfLocationId ?? null,
    },
    include: { shelfLocation: true },
  })

  return enrichBook(book)
}

/**
 * Updates an existing book. Adjusts availableCopies by the delta when
 * totalCopies changes. Throws if ISBN conflicts with another book.
 */
export async function updateBook(
  bookId: number,
  data: Partial<BookFormData>
): Promise<BookWithLocation> {
  const current = await prisma.book.findUnique({ where: { id: bookId } })
  if (!current) throw new Error(`Book ${bookId} not found.`)

  // ISBN uniqueness check (ignore self)
  if (data.isbn && data.isbn !== current.isbn) {
    const clash = await prisma.book.findUnique({ where: { isbn: data.isbn } })
    if (clash) throw new Error(`A book with ISBN "${data.isbn}" already exists.`)
  }

  // Compute availableCopies adjustment when totalCopies changes
  let availableCopiesDelta = 0
  if (data.totalCopies !== undefined && data.totalCopies !== current.totalCopies) {
    availableCopiesDelta = data.totalCopies - current.totalCopies
  }

  const newAvailable = Math.max(0, current.availableCopies + availableCopiesDelta)

  const book = await prisma.book.update({
    where: { id: bookId },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.author !== undefined && { author: data.author }),
      ...(data.isbn !== undefined && { isbn: data.isbn }),
      ...(data.category !== undefined && { category: data.category }),
      ...(data.publisher !== undefined && { publisher: data.publisher }),
      ...(data.yearPublished !== undefined && { yearPublished: data.yearPublished }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.coverImageUrl !== undefined && { coverImageUrl: data.coverImageUrl }),
      ...(data.totalCopies !== undefined && {
        totalCopies: data.totalCopies,
        availableCopies: newAvailable,
      }),
      ...(data.shelfLocationId !== undefined && { shelfLocationId: data.shelfLocationId }),
    },
    include: { shelfLocation: true },
  })

  return enrichBook(book)
}

/**
 * Soft-deletes a book (sets isActive = false).
 * Rejects if there are active PENDING, APPROVED, or BORROWED transactions.
 */
export async function deleteBook(bookId: number): Promise<void> {
  const active = await prisma.borrowTransaction.count({
    where: {
      bookId,
      status: { in: ['PENDING', 'APPROVED', 'BORROWED'] },
    },
  })
  if (active > 0) {
    throw new Error(
      `Cannot delete book ${bookId}: there are ${active} active transaction(s). Resolve them first.`
    )
  }

  await prisma.book.update({
    where: { id: bookId },
    data: { isActive: false },
  })
}

/**
 * Searches active books with optional filters.
 * Returns a paginated result with enriched BookWithLocation items.
 */
export async function searchBooks(
  filter: BookFilter,
  page: number,
  pageSize: number
): Promise<{ books: BookWithLocation[]; total: number }> {
  const skip = (page - 1) * pageSize

  // Build where clause
  const where: import('@prisma/client').Prisma.BookWhereInput = {
    isActive: true,
  }

  if (filter.query) {
    const q = filter.query
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { author: { contains: q, mode: 'insensitive' } },
      { isbn: { contains: q, mode: 'insensitive' } },
    ]
  }

  if (filter.category) {
    where.category = { equals: filter.category, mode: 'insensitive' }
  }

  if (filter.availability === 'available') {
    where.availableCopies = { gt: 0 }
  } else if (filter.availability === 'unavailable') {
    where.availableCopies = { equals: 0 }
  }

  if (filter.section) {
    where.shelfLocation = { section: { equals: filter.section, mode: 'insensitive' } }
  }

  const [rawBooks, total] = await Promise.all([
    prisma.book.findMany({
      where,
      include: { shelfLocation: true },
      skip,
      take: pageSize,
      orderBy: { title: 'asc' },
    }),
    prisma.book.count({ where }),
  ])

  const books = await enrichBooks(rawBooks)
  return { books, total }
}

/**
 * Returns a single book by ID (with location and derived fields), or null.
 */
export async function getBookById(bookId: number): Promise<BookWithLocation | null> {
  const book = await prisma.book.findUnique({
    where: { id: bookId },
    include: { shelfLocation: true },
  })
  if (!book) return null
  return enrichBook(book)
}

export const bookService = {
  createBook,
  updateBook,
  deleteBook,
  searchBooks,
  getBookById,
  deriveBookStatus,
}
