import { Check, Download, Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FOOD_CATEGORIES } from '../data/sampleData';
import { ExpiryStatus, FoodCategory, FoodItem } from '../types/food';
import { formatShortDate, getDaysRemaining, getExpiryStatus } from '../utils/expiry';
import { CategoryIcon } from './CategoryIcon';
import { StatusIndicator } from './StatusIndicator';

interface InventoryViewProps {
  items: FoodItem[];
  onEditItem: (item: FoodItem) => void;
  onDeleteItem: (id: string) => void;
  onMarkConsumed: (item: FoodItem) => void;
  onMarkWasted: (item: FoodItem) => void;
  onAddNew: () => void;
  onExportCSV: () => void;
  onResetDemo: () => void;
}

type StatusFilter = 'All' | ExpiryStatus;
type SortOption = 'expiry-asc' | 'name-asc' | 'purchase-desc';

export function InventoryView({
  items,
  onEditItem,
  onDeleteItem,
  onMarkConsumed,
  onMarkWasted,
  onAddNew,
  onExportCSV,
  onResetDemo,
}: InventoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | FoodCategory>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [sortBy, setSortBy] = useState<SortOption>('expiry-asc');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const countsByStatus = useMemo(() => {
    const counts = { All: items.length, Fresh: 0, 'Expiring Soon': 0, Expired: 0 };
    items.forEach((item) => {
      const status = getExpiryStatus(item.expiryDate);
      counts[status] += 1;
    });
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matched = items.filter((item) => {
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.notes ?? '').toLowerCase().includes(query);

      const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
      const status = getExpiryStatus(item.expiryDate);
      const matchesStatus = statusFilter === 'All' || status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });

    return matched.sort((a, b) => {
      if (sortBy === 'expiry-asc') {
        return getDaysRemaining(a.expiryDate) - getDaysRemaining(b.expiryDate);
      }
      if (sortBy === 'name-asc') {
        return a.name.localeCompare(b.name);
      }
      return b.purchaseDate.localeCompare(a.purchaseDate);
    });
  }, [items, searchQuery, categoryFilter, statusFilter, sortBy]);

  const clearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setStatusFilter('All');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142018]">
            Food Inventory
          </h1>
          <p className="text-sm text-[#5A665D] mt-1">
            Search, filter by category or freshness, edit dates, or log items as consumed or discarded.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onExportCSV}
            disabled={items.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-xl border border-[#D8D6C8] bg-white text-xs sm:text-sm font-medium text-[#17231B] hover:bg-[#FAF8F2] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-xl border border-[#D8D6C8] bg-white text-xs sm:text-sm font-medium text-[#17231B] hover:bg-[#FAF8F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Reset Demo
          </button>
          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl bg-[#1B5E3A] text-white text-xs sm:text-sm font-semibold hover:bg-[#14472C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add Food
          </button>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <section className="bg-white border border-[#E4E3D8] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-[#6B766D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search food name, category, or notes..."
              aria-label="Search inventory"
              className="w-full min-h-[42px] pl-10 pr-3.5 py-2 rounded-xl border border-[#D8D6C8] bg-[#FAF8F2]/50 text-sm text-[#17231B] placeholder:text-[#8A928B] focus:outline-none focus:bg-white focus:border-[#1B5E3A]"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | FoodCategory)}
              aria-label="Filter by category"
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#D8D6C8] bg-white text-sm text-[#17231B] focus:outline-none focus:border-[#1B5E3A]"
            >
              <option value="All">All Categories</option>
              {FOOD_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort inventory"
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#D8D6C8] bg-white text-sm text-[#17231B] focus:outline-none focus:border-[#1B5E3A]"
            >
              <option value="expiry-asc">Sort: Expiry Soonest</option>
              <option value="name-asc">Sort: Name (A–Z)</option>
              <option value="purchase-desc">Sort: Purchase Newest</option>
            </select>
          </div>
        </div>

        {/* Status Segmented Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div
            role="tablist"
            aria-label="Filter by expiry status"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F2F0E6] rounded-xl"
          >
            {(['All', 'Fresh', 'Expiring Soon', 'Expired'] as StatusFilter[]).map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#142018] shadow-xs'
                      : 'text-[#5A665D] hover:text-[#142018]'
                  }`}
                >
                  {status} ({countsByStatus[status]})
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#5A665D] tabular-nums">
            Showing {filteredItems.length} of {items.length} items
          </p>
        </div>
      </section>

      {/* Inventory Content */}
      {items.length === 0 ? (
        <div className="bg-white border border-[#E4E3D8] rounded-2xl p-10 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-[#142018]">
            Your pantry inventory is empty
          </p>
          <p className="text-sm text-[#5A665D] max-w-md mx-auto">
            Add your first grocery item to automatically calculate expiry dates and receive use-first alerts.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onAddNew}
              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#1B5E3A] text-white text-sm font-semibold hover:bg-[#14472C] cursor-pointer"
            >
              Add First Food Item
            </button>
            <button
              type="button"
              onClick={onResetDemo}
              className="px-4 py-2.5 min-h-[44px] rounded-xl border border-[#D8D6C8] bg-white text-sm font-medium text-[#17231B] hover:bg-[#FAF8F2] cursor-pointer"
            >
              Load Sample Items
            </button>
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white border border-[#E4E3D8] rounded-2xl p-10 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-[#142018]">
            No matching food items found
          </p>
          <p className="text-sm text-[#5A665D]">
            Try adjusting your search keywords, category filter, or expiry status tab.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="px-4 py-2 min-h-[42px] rounded-xl border border-[#D8D6C8] bg-white text-sm font-semibold text-[#1B5E3A] hover:bg-[#FAF8F2] cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block bg-white border border-[#E4E3D8] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E4E3D8] bg-[#FAF8F2] text-xs font-semibold text-[#5A665D]">
                    <th className="py-3 px-5">Food Item</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-right">Quantity</th>
                    <th className="py-3 px-4">Purchased</th>
                    <th className="py-3 px-4">Expires</th>
                    <th className="py-3 px-4">Expiry Status</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEBE2] text-sm">
                  {filteredItems.map((item) => {
                    const days = getDaysRemaining(item.expiryDate);
                    const status = getExpiryStatus(item.expiryDate);
                    const isDeleting = confirmDeleteId === item.id;

                    return (
                      <tr key={item.id} className="hover:bg-[#FAF8F2]/60 transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <CategoryIcon category={item.category} size="sm" />
                            <div className="min-w-0">
                              <p className="font-semibold text-[#142018]">{item.name}</p>
                              {item.notes && (
                                <p className="text-xs text-[#6B766D] truncate max-w-[240px]">
                                  {item.notes}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-[#4B574E] whitespace-nowrap">
                          {item.category}
                        </td>
                        <td className="py-3.5 px-4 text-right font-medium text-[#142018] tabular-nums whitespace-nowrap">
                          {item.quantity} {item.unit}
                        </td>
                        <td className="py-3.5 px-4 text-[#5A665D] tabular-nums whitespace-nowrap">
                          {formatShortDate(item.purchaseDate)}
                        </td>
                        <td className="py-3.5 px-4 text-[#142018] font-medium tabular-nums whitespace-nowrap">
                          {formatShortDate(item.expiryDate)}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusIndicator status={status} daysRemaining={days} />
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="flex items-center justify-end gap-1.5">
                            {isDeleting ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteItem(item.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold hover:bg-red-800 whitespace-nowrap cursor-pointer"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2.5 py-1.5 rounded-lg border border-[#D8D6C8] bg-white text-xs font-medium text-[#4B574E] hover:bg-[#FAF8F2] whitespace-nowrap cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                {status !== 'Expired' ? (
                                  <button
                                    type="button"
                                    onClick={() => onMarkConsumed(item)}
                                    title="Mark as used before expiry (adds to waste avoided)"
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E9F3EC] text-[#1B5E3A] text-xs font-semibold hover:bg-[#D7EBDD] transition-colors whitespace-nowrap cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                    Used
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => onMarkWasted(item)}
                                    title="Log expired item as discarded"
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 text-[#B91C1C] text-xs font-semibold hover:bg-red-100 transition-colors whitespace-nowrap cursor-pointer"
                                  >
                                    Discard
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onEditItem(item)}
                                  aria-label={`Edit ${item.name}`}
                                  title="Edit item"
                                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#E4E3D8] text-[#4B574E] hover:bg-[#FAF8F2] hover:text-[#142018] transition-colors cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  aria-label={`Delete ${item.name}`}
                                  title="Delete item"
                                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#E4E3D8] text-[#6B766D] hover:bg-red-50 hover:text-[#B91C1C] hover:border-red-200 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile / Tablet Responsive Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:hidden">
            {filteredItems.map((item) => {
              const days = getDaysRemaining(item.expiryDate);
              const status = getExpiryStatus(item.expiryDate);
              const isDeleting = confirmDeleteId === item.id;

              return (
                <article
                  key={item.id}
                  className="bg-white border border-[#E4E3D8] rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <CategoryIcon category={item.category} />
                        <div className="min-w-0">
                          <h3 className="font-semibold text-base text-[#142018] truncate">
                            {item.name}
                          </h3>
                          <p className="text-xs text-[#5A665D] tabular-nums">
                            {item.category} · {item.quantity} {item.unit}
                          </p>
                        </div>
                      </div>
                    </div>

                    <StatusIndicator status={status} daysRemaining={days} />

                    <div className="text-xs text-[#5A665D] tabular-nums flex flex-wrap gap-x-3 gap-y-1">
                      <span>Purchased: {formatShortDate(item.purchaseDate)}</span>
                      <span>Expires: {formatShortDate(item.expiryDate)}</span>
                    </div>

                    {item.notes && (
                      <p className="text-xs text-[#4B574E]">{item.notes}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#ECEBE2]">
                    {isDeleting ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteItem(item.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-3 py-2 min-h-[40px] rounded-lg bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3 py-2 min-h-[40px] rounded-lg border border-[#D8D6C8] text-xs font-medium text-[#4B574E] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        {status !== 'Expired' ? (
                          <button
                            type="button"
                            onClick={() => onMarkConsumed(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-[#E9F3EC] text-[#1B5E3A] text-xs font-semibold cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            Mark Used
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onMarkWasted(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-red-50 text-[#B91C1C] text-xs font-semibold cursor-pointer"
                          >
                            Log Discarded
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onEditItem(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#D8D6C8] text-xs font-medium text-[#17231B] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#D8D6C8] text-xs font-medium text-[#B91C1C] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
