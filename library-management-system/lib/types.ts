import type {
  Book,
  ShelfLocation,
  User,
  BorrowTransaction,
  Notification,
  UserRole,
  TransactionStatus,
  NotificationType,
} from '@prisma/client'

// Re-export Prisma enums for convenience
export { UserRole, TransactionStatus, NotificationType }

// ─── Derived / Enriched Types ─────────────────────────────────────────────────

export type BookStatus = 'AVAILABLE' | 'LOW_STOCK' | 'UNAVAILABLE'

export interface BookWithLocation extends Book {
  shelfLocation: ShelfLocation | null
  status: BookStatus // derived: AVAILABLE = availableCopies > 1, LOW_STOCK = 1, UNAVAILABLE = 0
  borrowedCount: number // total non-cancelled borrows
}

export interface TransactionWithDetails extends BorrowTransaction {
  user: Pick<
    User,
    'id' | 'firstName' | 'lastName' | 'email' | 'studentId' | 'profilePhotoUrl' | 'phone' | 'address'
  >
  book: Pick<Book, 'id' | 'title' | 'author' | 'isbn' | 'coverImageUrl'>
  daysRemaining: number | null // positive = days left, negative = days overdue
  isOverdue: boolean // derived
}

export interface UserWithStats extends User {
  activeLoans: number // PENDING + APPROVED + BORROWED count
  totalBorrowedAllTime: number // all non-CANCELLED transactions
  overdueCount: number // OVERDUE count
  totalFines: number // sum of fineAmount where finePaid = false
}

export interface ShelfWithBooks extends ShelfLocation {
  books: BookWithLocation[]
  capacity: number // configurable max books per shelf
  fillPercent: number // derived: (books.length / capacity) * 100
}

// ─── Dashboard & Reporting ────────────────────────────────────────────────────

export interface DashboardStats {
  totalBooks: number
  availableBooks: number // sum of availableCopies
  borrowedBooks: number // count of BORROWED transactions
  pendingRequests: number // count of PENDING transactions
  overdueBooks: number // count of OVERDUE transactions
  totalUsers: number // count of active users
}

export interface ActivityDataPoint {
  date: string // ISO date "2026-08-01"
  borrowed: number
  returned: number
}

export interface ReportData {
  topBorrowedBooks: Array<{ book: BookWithLocation; borrowCount: number }>
  mostActiveUsers: Array<{ user: User; borrowCount: number }>
  borrowingByCategory: Array<{ category: string; count: number }>
  availabilityRatio: { available: number; borrowed: number; overdue: number }
  monthlyActivity: ActivityDataPoint[]
  userRegistrationStats: Array<{ month: string; count: number }>
}

// ─── Filter / Form Types ──────────────────────────────────────────────────────

export interface BookFilter {
  query?: string
  category?: string
  availability?: 'all' | 'available' | 'unavailable'
  section?: string
}

export interface BookFormData {
  title: string
  author: string
  isbn: string
  category: string
  publisher?: string
  yearPublished?: number
  description?: string
  coverImageUrl?: string
  totalCopies: number
  shelfLocationId?: number
}

export interface UserFormData {
  firstName: string
  lastName: string
  email: string
  studentId?: string
  phone?: string
  address?: string
  role: UserRole
  profilePhotoUrl?: string
}

// ─── Utility Types ────────────────────────────────────────────────────────────

export type { Book, ShelfLocation, User, BorrowTransaction, Notification }

export interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}
