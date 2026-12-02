import { describe, it, expect } from 'vitest';
import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  it('returns 0 when returned on the due date', () => {
    const due = new Date('2024-06-01T00:00:00Z');
    const returned = new Date('2024-06-01T14:30:00Z'); // same day, later time
    expect(calculateFine(due, returned)).toBe(0);
  });

  it('returns 0 when returned before the due date', () => {
    const due = new Date('2024-06-10T00:00:00Z');
    const returned = new Date('2024-06-07T00:00:00Z');
    expect(calculateFine(due, returned)).toBe(0);
  });

  it('charges one day when returned exactly one day late', () => {
    const due = new Date('2024-06-01T00:00:00Z');
    const returned = new Date('2024-06-02T00:00:00Z');
    expect(calculateFine(due, returned)).toBe(0.5);
  });

  it('charges the correct amount for multiple overdue days', () => {
    const due = new Date('2024-06-01T00:00:00Z');
    const returned = new Date('2024-06-08T00:00:00Z'); // 7 days late
    expect(calculateFine(due, returned)).toBe(3.5); // 7 * 0.50
  });

  it('respects a custom ratePerDay', () => {
    const due = new Date('2024-01-01T00:00:00Z');
    const returned = new Date('2024-01-04T00:00:00Z'); // 3 days late
    expect(calculateFine(due, returned, 1.0)).toBe(3.0);
  });

  it('rounds to 2 decimal places', () => {
    const due = new Date('2024-01-01T00:00:00Z');
    const returned = new Date('2024-01-04T00:00:00Z'); // 3 days late
    expect(calculateFine(due, returned, 0.333)).toBe(1.0); // 0.999 → rounds to 1.00
  });
});
