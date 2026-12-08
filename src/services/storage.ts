import { createInitialInventory, createInitialWasteLogs } from '../data/sampleData';
import { FoodItem, WasteLogEntry } from '../types/food';
import { getDaysRemaining, getExpiryStatus } from '../utils/expiry';

const INVENTORY_KEY = 'foodwise_inventory_v1';
const LOGS_KEY = 'foodwise_waste_logs_v1';

export function loadInventory(): FoodItem[] {
  try {
    const raw = window.localStorage.getItem(INVENTORY_KEY);
    if (!raw) {
      const initial = createInitialInventory();
      saveInventory(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const initial = createInitialInventory();
      saveInventory(initial);
      return initial;
    }
    return parsed as FoodItem[];
  } catch {
    return createInitialInventory();
  }
}

export function saveInventory(items: FoodItem[]): void {
  try {
    window.localStorage.setItem(INVENTORY_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadWasteLogs(): WasteLogEntry[] {
  try {
    const raw = window.localStorage.getItem(LOGS_KEY);
    if (!raw) {
      const initial = createInitialWasteLogs();
      saveWasteLogs(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const initial = createInitialWasteLogs();
      saveWasteLogs(initial);
      return initial;
    }
    return parsed as WasteLogEntry[];
  } catch {
    return createInitialWasteLogs();
  }
}

export function saveWasteLogs(logs: WasteLogEntry[]): void {
  try {
    window.localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetAllDemoData(): { inventory: FoodItem[]; logs: WasteLogEntry[] } {
  const inventory = createInitialInventory();
  const logs = createInitialWasteLogs();
  saveInventory(inventory);
  saveWasteLogs(logs);
  return { inventory, logs };
}

export function clearInventoryOnly(): FoodItem[] {
  saveInventory([]);
  return [];
}

export function exportInventoryCSV(items: FoodItem[]): void {
  const headers = [
    'Name',
    'Category',
    'Quantity',
    'Unit',
    'Purchase Date',
    'Expiry Date',
    'Days Remaining',
    'Status',
    'Notes',
  ];

  const rows = items.map((item) => {
    const days = getDaysRemaining(item.expiryDate);
    const status = getExpiryStatus(item.expiryDate);
    const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    return [
      escape(item.name),
      escape(item.category),
      escape(item.quantity),
      escape(item.unit),
      escape(item.purchaseDate),
      escape(item.expiryDate),
      escape(days),
      escape(status),
      escape(item.notes ?? ''),
    ].join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'foodwise-inventory.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
