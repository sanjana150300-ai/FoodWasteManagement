import { ExpiryStatus, FoodCategory, FoodItem, FoodUnit } from '../types/food';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function getTodayISODate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(isoDate: string): Date {
  const [yearStr, monthStr, dayStr] = isoDate.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

export function isValidISODate(isoDate: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
  const [y, m, d] = isoDate.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
  );
}

export function addDaysISO(baseIso: string, days: number): string {
  const date = parseLocalDate(baseIso);
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDaysRemaining(expiryDate: string, referenceDate?: string): number {
  const ref = parseLocalDate(referenceDate ?? getTodayISODate());
  const exp = parseLocalDate(expiryDate);
  return Math.round((exp.getTime() - ref.getTime()) / MS_PER_DAY);
}

export function getExpiryStatus(expiryDate: string, referenceDate?: string): ExpiryStatus {
  const days = getDaysRemaining(expiryDate, referenceDate);
  if (days < 0) return 'Expired';
  if (days <= 3) return 'Expiring Soon';
  return 'Fresh';
}

export function formatRelativeExpiry(days: number): string {
  if (days < -1) return `Expired ${Math.abs(days)}d ago`;
  if (days === -1) return 'Expired yesterday';
  if (days === 0) return 'Expires today';
  if (days === 1) return '1 day left';
  return `${days} days left`;
}

export function formatShortDate(isoDate: string): string {
  if (!isValidISODate(isoDate)) return isoDate;
  const date = parseLocalDate(isoDate);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function estimateWeightKg(quantity: number, unit: FoodUnit): number {
  const safeQty = Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
  switch (unit) {
    case 'kg':
      return Number(safeQty.toFixed(2));
    case 'g':
      return Number((safeQty / 1000).toFixed(3));
    case 'L':
      return Number(safeQty.toFixed(2));
    case 'mL':
      return Number((safeQty / 1000).toFixed(3));
    case 'pcs':
      return Number((safeQty * 0.15).toFixed(2));
    case 'packs':
      return Number((safeQty * 0.35).toFixed(2));
    case 'bunches':
      return Number((safeQty * 0.25).toFixed(2));
    default:
      return Number((safeQty * 0.2).toFixed(2));
  }
}

export function getUseFirstSuggestion(item: FoodItem, daysRemaining: number): string {
  const nameLower = item.name.toLowerCase();
  if (daysRemaining === 0) {
    if (item.category === 'Grains & Bakery') {
      return `Use ${item.name} today for toast, bruschetta, or freeze sliced portions.`;
    }
    if (item.category === 'Produce') {
      return `Cook ${item.name} in a quick stir-fry, soup, or blend before day's end.`;
    }
    return `Prioritize ${item.name} in today's next meal to avoid spoilage.`;
  }

  const categoryTips: Record<FoodCategory, string> = {
    Produce: `Move ${item.name} to the front eye-level shelf and sauté, roast, or blend first.`,
    'Dairy & Eggs': `Incorporate ${item.name} into breakfast bowls, dressings, or baked dishes first.`,
    'Grains & Bakery': `Toast, turn into croutons, or freeze extra ${item.name} portions to extend life.`,
    Protein: `Marinate or batch-cook ${item.name} for lunches over the next two days.`,
    'Pantry & Canned': `Pair ${item.name} with expiring produce for a fast one-pot meal.`,
    Beverages: `Chill upfront and finish ${item.name} in smoothies, oats, or sauces first.`,
  };

  if (nameLower.includes('spinach') || nameLower.includes('greens') || nameLower.includes('kale')) {
    return 'Wilt into warm pasta, omelets, or blend into a morning smoothie first.';
  }
  if (nameLower.includes('tomato')) {
    return 'Roast with garlic for a quick sauce, or dice onto toast and salads first.';
  }
  if (nameLower.includes('yogurt')) {
    return 'Use in overnight oats, marinades, or herb dipping sauces before newer tubs.';
  }

  return categoryTips[item.category];
}
