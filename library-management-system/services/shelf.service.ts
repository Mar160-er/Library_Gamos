import type { ShelfLocation, Book } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import type { BookWithLocation, ShelfWithBooks } from '@/lib/types'
import { deriveBookStatus } from './book.service'

const SHELF_CAPACITY = 10

/**
 * Enriches a book (already joined with shelfLocation) with derived fields.
 * Used internally within the shelf service.
 */
async function enrichShelfBooks(
  books: Array<Book & { shelfLocation: ShelfLocation | null }>
): Promise<BookWithLocation[]> {
  if (books.length === 0) return []

  const bookIds = books.map((b) => b.id)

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
 * Returns all ShelfLocation records with their associated books.
 * Each shelf includes fillPercent derived from books.length / capacity.
 */
export async function getShelfMap(): Promise<ShelfWithBooks[]> {
  const locations = await prisma.shelfLocation.findMany({
    include: {
      books: {
        where: { isActive: true },
        orderBy: { id: 'asc' },
        include: { shelfLocation: true },
      },
    },
    orderBy: [{ section: 'asc' }, { row: 'asc' }, { shelf: 'asc' }, { position: 'asc' }],
  })

  const result: ShelfWithBooks[] = []

  for (const loc of locations) {
    const enrichedBooks = await enrichShelfBooks(loc.books)
    result.push({
      ...loc,
      books: enrichedBooks,
      capacity: SHELF_CAPACITY,
      fillPercent: (loc.books.length / SHELF_CAPACITY) * 100,
    })
  }

  return result
}

/**
 * Upserts a ShelfLocation by its derived label.
 * The label is "${section}-${row}-${shelf}-${position}".
 */
export async function getOrCreateLocation(
  section: string,
  row: number,
  shelf: number,
  position: number
): Promise<ShelfLocation> {
  const label = `${section}-${row}-${shelf}-${position}`

  const existing = await prisma.shelfLocation.findFirst({
    where: { label },
  })

  if (existing) return existing

  return prisma.shelfLocation.create({
    data: { section, row, shelf, position, label },
  })
}

/**
 * Assigns a book to a shelf location.
 */
export async function assignBookToShelf(
  bookId: number,
  shelfLocationId: number
): Promise<Book> {
  return prisma.book.update({
    where: { id: bookId },
    data: { shelfLocationId },
  })
}

/**
 * Returns all distinct section values from ShelfLocation records.
 */
export async function getAllSections(): Promise<string[]> {
  const rows = await prisma.shelfLocation.findMany({
    select: { section: true },
    distinct: ['section'],
    orderBy: { section: 'asc' },
  })
  return rows.map((r) => r.section)
}

export const shelfService = {
  getShelfMap,
  getOrCreateLocation,
  assignBookToShelf,
  getAllSections,
}
