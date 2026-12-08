import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when returned on time', () => {
    const due = new Date('2026-01-10');
    const returned = new Date('2026-01-10');
    expect(calculateFine(due, returned)).toBe(0);
  });

  it('returns 0 when returned early', () => {
    const due = new Date('2026-01-10');
    const returned = new Date('2026-01-08');
    expect(calculateFine(due, returned)).toBe(0);
  });

  it('charges for each day late using the default rate', () => {
    const due = new Date('2026-01-10');
    const returned = new Date('2026-01-13');
    expect(calculateFine(due, returned)).toBe(30);
  });

  it('supports a custom daily fine rate', () => {
    const due = new Date('2026-01-10');
    const returned = new Date('2026-01-12');
    expect(calculateFine(due, returned, 5)).toBe(10);
  });
});