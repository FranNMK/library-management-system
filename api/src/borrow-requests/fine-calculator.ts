/**
 * Calculates the fine for a late book return.
 *
 * @param dueDate    - The date the book was due back
 * @param returnDate - The date the book was actually returned
 * @param ratePerDay - Fine charged per overdue day (default $0.50)
 * @returns          - Total fine amount (0 when returned on time)
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number = 0.5,
): number {
  const msPerDay = 1_000 * 60 * 60 * 24;
  const overdueDays = Math.floor((returnDate.getTime() - dueDate.getTime()) / msPerDay);
  return overdueDays > 0 ? parseFloat((overdueDays * ratePerDay).toFixed(2)) : 0;
}
