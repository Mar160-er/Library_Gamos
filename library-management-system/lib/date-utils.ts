import { LOAN_PERIOD_DAYS } from './constants'

/**
 * Returns a new Date that is `days` calendar days after `date`.
 */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

/**
 * Returns the number of full days a book is overdue.
 * Negative values indicate the book is not yet due.
 * Zero means it was returned exactly on the due date.
 *
 * @param dueDate   The date the book was due
 * @param now       The current (or return) date to compare against
 */
export function getDaysOverdue(dueDate: Date, now: Date): number {
  const diffMs = now.getTime() - dueDate.getTime()
  const DAY_MS = 1000 * 60 * 60 * 24
  return Math.floor(diffMs / DAY_MS)
}

/**
 * Returns true when `dueDate` is strictly before `now` (i.e. the item is overdue).
 */
export function isOverdue(dueDate: Date, now: Date): boolean {
  return now.getTime() > dueDate.getTime()
}

/**
 * Formats a due date for display.
 * Example output: "Aug 22, 2026"
 */
export function formatDueDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

/**
 * Convenience: given a borrowedAt timestamp, compute the dueDate.
 */
export function computeDueDate(borrowedAt: Date): Date {
  return addDays(borrowedAt, LOAN_PERIOD_DAYS)
}
