import { FINE_RATE_PER_DAY, GRACE_PERIOD_HOURS } from './constants'

const DAY_MS = 1000 * 60 * 60 * 24
const GRACE_MS = GRACE_PERIOD_HOURS * 60 * 60 * 1000

/**
 * Calculates the fine for an overdue book return.
 *
 * Algorithm (from design doc):
 *   effectiveDue = dueDate + GRACE_PERIOD_HOURS
 *   if returnedAt <= effectiveDue  → fine = 0
 *   else                           → fine = CEIL((returnedAt − effectiveDue) / DAY_MS) × FINE_RATE_PER_DAY
 *
 * @param dueDate    The original due date of the borrow transaction
 * @param returnedAt The actual date/time the book was returned (or "now" for current fine)
 * @returns          A non-negative fine amount in currency units
 */
export function calculateFine(dueDate: Date, returnedAt: Date): number {
  const effectiveDue = new Date(dueDate.getTime() + GRACE_MS)

  if (returnedAt.getTime() <= effectiveDue.getTime()) {
    return 0
  }

  const diffMs = returnedAt.getTime() - effectiveDue.getTime()
  const daysOverdue = Math.ceil(diffMs / DAY_MS)

  return daysOverdue * FINE_RATE_PER_DAY
}
