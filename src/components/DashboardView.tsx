import { AlertTriangle, ArrowRight, Check, ChefHat, Pencil, Plus, Trash2 } from 'lucide-react';
import { FoodItem, NavSection } from '../types/food';
import { formatShortDate, getDaysRemaining, getExpiryStatus, getUseFirstSuggestion } from '../utils/expiry';
import { CategoryIcon } from './CategoryIcon';
import { StatusIndicator } from './StatusIndicator';

interface DashboardViewProps {
  items: FoodItem[];
  totalItems: number;
  freshCount: number;
  expiringSoonCount: number;
  expiredCount: number;
  wasteAvoidedKg: number;
  savedCount: number;
  onMarkConsumed: (item: FoodItem) => void;
  onMarkWasted: (item: FoodItem) => void;
  onEditItem: (item: FoodItem) => void;
  onFindRecipeForItem: (ingredientName: string) => void;
  onNavigate: (section: NavSection) => void;
}

export function DashboardView({
  items,
  totalItems,
  freshCount,
  expiringSoonCount,
  expiredCount,
  wasteAvoidedKg,
  savedCount,
  onMarkConsumed,
  onMarkWasted,
  onEditItem,
  onFindRecipeForItem,
  onNavigate,
}: DashboardViewProps) {
  const sortedByExpiry = [...items].sort(
    (a, b) => getDaysRemaining(a.expiryDate) - getDaysRemaining(b.expiryDate)
  );

  const expiringSoonItems = sortedByExpiry.filter(
    (item) => getExpiryStatus(item.expiryDate) === 'Expiring Soon'
  );
  const expiredItems = sortedByExpiry.filter(
    (item) => getExpiryStatus(item.expiryDate) === 'Expired'
  );

  const freshPct = totalItems > 0 ? Math.round((freshCount / totalItems) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142018]">
            Pantry Dashboard
          </h1>
          <p className="text-sm text-[#5A665D] mt-1">
            Live freshness overview calculated automatically against today&apos;s date.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('add')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#1B5E3A] text-white text-sm font-semibold hover:bg-[#14472C] transition-colors whitespace-nowrap shrink-0 cursor-pointer w-fit"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add Food Item
        </button>
      </div>

      {/* 5 Live Metric Cards */}
      <section aria-label="Dashboard metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-[#E4E3D8] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#5A665D]">Total Food Items</p>
          <p className="font-display text-3xl font-bold text-[#142018] mt-2 tabular-nums">
            {totalItems}
          </p>
          <p className="text-xs text-[#6B766D] mt-1">Currently in pantry</p>
        </div>

        <div className="bg-white border border-[#E4E3D8] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#5A665D]">Fresh Items</p>
          <p className="font-display text-3xl font-bold text-[#15803D] mt-2 tabular-nums">
            {freshCount}
          </p>
          <p className="text-xs text-[#6B766D] mt-1 tabular-nums">{freshPct}% of inventory</p>
        </div>

        <div className="bg-white border border-[#E4E3D8] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#5A665D]">Expiring in 3 Days</p>
          <p className="font-display text-3xl font-bold text-[#B45309] mt-2 tabular-nums">
            {expiringSoonCount}
          </p>
          <p className="text-xs text-[#6B766D] mt-1">Use-first priority queue</p>
        </div>

        <div className="bg-white border border-[#E4E3D8] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#5A665D]">Expired Items</p>
          <p className="font-display text-3xl font-bold text-[#B91C1C] mt-2 tabular-nums">
            {expiredCount}
          </p>
          <p className="text-xs text-[#6B766D] mt-1">Inspect or remove</p>
        </div>

        <div className="bg-[#1B5E3A] text-white rounded-2xl p-5">
          <p className="text-xs font-medium text-[#D2E8D9]">Food Waste Avoided</p>
          <p className="font-display text-3xl font-bold text-white mt-2 tabular-nums">
            {wasteAvoidedKg.toFixed(1)} kg
          </p>
          <p className="text-xs text-[#D2E8D9] mt-1 tabular-nums">
            {savedCount} {savedCount === 1 ? 'item' : 'items'} saved via consumption
          </p>
        </div>
      </section>

      {/* Priority Expiry Alerts + Use-First Suggestions */}
      <section aria-labelledby="alerts-heading" className="bg-white border border-[#E4E3D8] rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[#E4E3D8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-[#B45309] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="alerts-heading" className="font-display text-lg font-bold text-[#142018]">
                Expiring Soon Alerts — Use First
              </h2>
              <p className="text-xs sm:text-sm text-[#5A665D]">
                Items expiring within 3 days, sorted by urgency with practical first-in, first-out tips.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('recipes')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B5E3A] hover:text-[#14472C] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Match recipes
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {expiringSoonItems.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-[#17231B]">
              No items expiring in the next 3 days.
            </p>
            <p className="text-xs text-[#5A665D] mt-1">
              Your pantry is in great shape. Add new groceries anytime to keep tracking freshness.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#ECEBE2]">
            {expiringSoonItems.map((item) => {
              const days = getDaysRemaining(item.expiryDate);
              const tip = getUseFirstSuggestion(item, days);
              return (
                <li
                  key={item.id}
                  className="px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FAF8F2]/60 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <CategoryIcon category={item.category} />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-semibold text-[#142018] text-sm sm:text-base">
                          {item.name}
                        </span>
                        <span className="text-xs text-[#6B766D] tabular-nums">
                          {item.quantity} {item.unit} · {item.category} · Exp {formatShortDate(item.expiryDate)}
                        </span>
                      </div>
                      <StatusIndicator status="Expiring Soon" daysRemaining={days} />
                      <p className="text-xs sm:text-sm text-[#4B574E]">{tip}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onFindRecipeForItem(item.name)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#D8D6C8] bg-white text-xs font-semibold text-[#17231B] hover:bg-[#FAF8F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ChefHat className="w-3.5 h-3.5 text-[#1B5E3A]" aria-hidden="true" />
                      Cook With This
                    </button>
                    <button
                      type="button"
                      onClick={() => onMarkConsumed(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-[#1B5E3A] text-white text-xs font-semibold hover:bg-[#14472C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Mark Used
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditItem(item)}
                      aria-label={`Edit ${item.name}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#D8D6C8] bg-white text-[#4B574E] hover:bg-[#FAF8F2] transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Expired Items Attention Row (if any) + Upcoming Inventory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-white border border-[#E4E3D8] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E4E3D8] flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#142018]">
              Expired Items ({expiredItems.length})
            </h2>
            <span className="text-xs text-[#6B766D]">Review &amp; clear</span>
          </div>

          {expiredItems.length === 0 ? (
            <div className="p-6 text-sm text-[#5A665D]">
              Zero expired items in your pantry. Keep checking the 3-day queue above.
            </div>
          ) : (
            <ul className="divide-y divide-[#ECEBE2]">
              {expiredItems.map((item) => {
                const days = getDaysRemaining(item.expiryDate);
                return (
                  <li key={item.id} className="px-6 py-4 flex items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <p className="font-semibold text-sm text-[#142018] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#6B766D] tabular-nums">
                        {item.quantity} {item.unit} · Expired {Math.abs(days)}d ago
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onMarkWasted(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-lg border border-red-200 bg-red-50 text-xs font-semibold text-[#B91C1C] hover:bg-red-100 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Log Discarded
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="lg:col-span-7 bg-white border border-[#E4E3D8] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E4E3D8] flex items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold text-[#142018]">
              Soonest Expiry Overview
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('inventory')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B5E3A] hover:text-[#14472C] whitespace-nowrap cursor-pointer"
            >
              Full inventory table
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {sortedByExpiry.length === 0 ? (
            <div className="p-6 text-sm text-[#5A665D]">
              Your inventory is empty. Add your first food item to track freshness.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#ECEBE2] text-xs font-semibold text-[#5A665D] bg-[#FAF8F2]/70">
                    <th className="py-2.5 px-5">Food Item</th>
                    <th className="py-2.5 px-4">Qty</th>
                    <th className="py-2.5 px-4">Expiry</th>
                    <th className="py-2.5 px-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEBE2] text-sm">
                  {sortedByExpiry.slice(0, 6).map((item) => {
                    const days = getDaysRemaining(item.expiryDate);
                    const status = getExpiryStatus(item.expiryDate);
                    return (
                      <tr key={item.id} className="hover:bg-[#FAF8F2]/60">
                        <td className="py-3 px-5 font-medium text-[#142018]">
                          {item.name}
                        </td>
                        <td className="py-3 px-4 text-[#4B574E] tabular-nums whitespace-nowrap">
                          {item.quantity} {item.unit}
                        </td>
                        <td className="py-3 px-4 text-[#4B574E] tabular-nums whitespace-nowrap">
                          {formatShortDate(item.expiryDate)}
                        </td>
                        <td className="py-3 px-5">
                          <StatusIndicator status={status} daysRemaining={days} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
