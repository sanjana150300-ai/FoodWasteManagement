import { Download, RotateCcw } from 'lucide-react';
import { useMemo } from 'react';
import { FOOD_CATEGORIES } from '../data/sampleData';
import { FoodCategory, FoodItem, WasteLogEntry } from '../types/food';
import { formatShortDate, getExpiryStatus } from '../utils/expiry';

interface ReportsViewProps {
  items: FoodItem[];
  logs: WasteLogEntry[];
  onExportCSV: () => void;
  onResetDemo: () => void;
}

export function ReportsView({ items, logs, onExportCSV, onResetDemo }: ReportsViewProps) {
  const stats = useMemo(() => {
    const savedLogs = logs.filter((l) => l.outcome === 'saved');
    const wastedLogs = logs.filter((l) => l.outcome === 'wasted');

    const savedKg = savedLogs.reduce((acc, l) => acc + l.estimatedKg, 0);
    const wastedKg = wastedLogs.reduce((acc, l) => acc + l.estimatedKg, 0);
    const totalHandledKg = savedKg + wastedKg;
    const reductionRate =
      totalHandledKg > 0 ? Math.round((savedKg / totalHandledKg) * 100) : 100;

    // Illustrative estimated savings at ~$4.50/kg average grocery cost
    const estimatedValueSaved = savedKg * 4.5;

    const freshnessCounts = {
      Fresh: 0,
      'Expiring Soon': 0,
      Expired: 0,
    };
    items.forEach((item) => {
      freshnessCounts[getExpiryStatus(item.expiryDate)] += 1;
    });

    const categoryBreakdown = FOOD_CATEGORIES.map((category) => {
      const catSavedKg = savedLogs
        .filter((l) => l.category === category)
        .reduce((sum, l) => sum + l.estimatedKg, 0);
      const catWastedKg = wastedLogs
        .filter((l) => l.category === category)
        .reduce((sum, l) => sum + l.estimatedKg, 0);
      const activeCount = items.filter((i) => i.category === category).length;
      return {
        category,
        savedKg: catSavedKg,
        wastedKg: catWastedKg,
        activeCount,
      };
    });

    const maxCategoryKg = Math.max(
      0.5,
      ...categoryBreakdown.map((c) => Math.max(c.savedKg, c.wastedKg))
    );

    return {
      savedCount: savedLogs.length,
      wastedCount: wastedLogs.length,
      savedKg,
      wastedKg,
      reductionRate,
      estimatedValueSaved,
      freshnessCounts,
      categoryBreakdown,
      maxCategoryKg,
    };
  }, [items, logs]);

  const totalInventory = items.length;
  const freshPct = totalInventory > 0 ? (stats.freshnessCounts.Fresh / totalInventory) * 100 : 0;
  const expiringPct =
    totalInventory > 0 ? (stats.freshnessCounts['Expiring Soon'] / totalInventory) * 100 : 0;
  const expiredPct = totalInventory > 0 ? (stats.freshnessCounts.Expired / totalInventory) * 100 : 0;

  // SVG Donut Ring calculations (radius 54, circumference ~339.29)
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const freshStroke = (freshPct / 100) * circumference;
  const expiringStroke = (expiringPct / 100) * circumference;
  const expiredStroke = (expiredPct / 100) * circumference;

  const sortedLogs = [...logs].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142018]">
            Waste Reduction Report
          </h1>
          <p className="text-sm text-[#5A665D] mt-1">
            Statistics and charts calculated directly from your active inventory and logged outcomes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onExportCSV}
            disabled={items.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-xl border border-[#D8D6C8] bg-white text-xs sm:text-sm font-medium text-[#17231B] hover:bg-[#FAF8F2] disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Export Inventory CSV
          </button>
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-xl border border-[#D8D6C8] bg-white text-xs sm:text-sm font-medium text-[#17231B] hover:bg-[#FAF8F2] whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Reset Demo Data
          </button>
        </div>
      </div>

      {/* Top 4 Statistics */}
      <section aria-label="Waste reduction metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E4E3D8] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#5A665D]">Food Saved From Waste</p>
          <p className="font-display text-3xl font-bold text-[#15803D] mt-2 tabular-nums">
            {stats.savedKg.toFixed(2)} kg
          </p>
          <p className="text-xs text-[#6B766D] mt-1 tabular-nums">
            {stats.savedCount} consumed items logged
          </p>
        </div>

        <div className="bg-white border border-[#E4E3D8] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#5A665D]">Food Discarded</p>
          <p className="font-display text-3xl font-bold text-[#B91C1C] mt-2 tabular-nums">
            {stats.wastedKg.toFixed(2)} kg
          </p>
          <p className="text-xs text-[#6B766D] mt-1 tabular-nums">
            {stats.wastedCount} discarded items logged
          </p>
        </div>

        <div className="bg-white border border-[#E4E3D8] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#5A665D]">Waste Avoidance Rate</p>
          <p className="font-display text-3xl font-bold text-[#1B5E3A] mt-2 tabular-nums">
            {stats.reductionRate}%
          </p>
          <p className="text-xs text-[#6B766D] mt-1">Saved vs. total handled weight</p>
        </div>

        <div className="bg-white border border-[#E4E3D8] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#5A665D]">Est. Grocery Value Saved</p>
          <p className="font-display text-3xl font-bold text-[#142018] mt-2 tabular-nums">
            ${stats.estimatedValueSaved.toFixed(2)}
          </p>
          <p className="text-xs text-[#6B766D] mt-1">Illustrative $4.50/kg benchmark</p>
        </div>
      </section>

      {/* Visual Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Bar Chart */}
        <section className="lg:col-span-7 bg-white border border-[#E4E3D8] rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#142018]">
                Saved vs. Discarded by Category (kg)
              </h2>
              <p className="text-xs text-[#5A665D]">
                Weight estimate computed from logged quantities and units.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#4B574E]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#1B5E3A]" aria-hidden="true" />
                Saved
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#DC2626]" aria-hidden="true" />
                Discarded
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {stats.categoryBreakdown.map((row: {
              category: FoodCategory;
              savedKg: number;
              wastedKg: number;
              activeCount: number;
            }) => {
              const savedWidth = Math.round((row.savedKg / stats.maxCategoryKg) * 100);
              const wastedWidth = Math.round((row.wastedKg / stats.maxCategoryKg) * 100);

              return (
                <div key={row.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#142018]">
                      {row.category}{' '}
                      <span className="font-normal text-[#6B766D] tabular-nums">
                        ({row.activeCount} active)
                      </span>
                    </span>
                    <span className="text-[#5A665D] tabular-nums">
                      {row.savedKg.toFixed(2)} kg saved · {row.wastedKg.toFixed(2)} kg lost
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="h-2.5 w-full rounded-full bg-[#F2F0E6] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#1B5E3A] transition-all duration-300"
                        style={{ width: `${Math.max(row.savedKg > 0 ? 4 : 0, savedWidth)}%` }}
                      />
                    </div>
                    {row.wastedKg > 0 && (
                      <div className="h-2 w-full rounded-full bg-[#F2F0E6] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#DC2626] transition-all duration-300"
                          style={{ width: `${Math.max(4, wastedWidth)}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Current Freshness Donut Chart */}
        <section className="lg:col-span-5 bg-white border border-[#E4E3D8] rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div>
            <h2 className="font-display text-lg font-bold text-[#142018]">
              Current Pantry Freshness Mix
            </h2>
            <p className="text-xs text-[#5A665D]">
              Live distribution across {totalInventory} active inventory items.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-6 justify-center py-2">
            <div className="relative w-36 h-36 shrink-0">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" role="img" aria-label="Inventory freshness chart">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#EFECE2"
                  strokeWidth="16"
                />
                {totalInventory > 0 && (
                  <>
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke="#15803D"
                      strokeWidth="16"
                      strokeDasharray={`${freshStroke} ${circumference}`}
                      strokeDashoffset={0}
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke="#D97706"
                      strokeWidth="16"
                      strokeDasharray={`${expiringStroke} ${circumference}`}
                      strokeDashoffset={-freshStroke}
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="16"
                      strokeDasharray={`${expiredStroke} ${circumference}`}
                      strokeDashoffset={-(freshStroke + expiringStroke)}
                    />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-2xl font-bold text-[#142018] tabular-nums">
                  {totalInventory}
                </span>
                <span className="text-[11px] text-[#5A665D]">Items</span>
              </div>
            </div>

            <ul className="space-y-3 w-full max-w-[220px] text-sm">
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-[#17231B]">
                  <span className="w-3 h-3 rounded-xs bg-[#15803D]" aria-hidden="true" />
                  Fresh
                </span>
                <span className="font-semibold text-[#142018] tabular-nums">
                  {stats.freshnessCounts.Fresh} ({Math.round(freshPct)}%)
                </span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-[#17231B]">
                  <span className="w-3 h-3 rounded-xs bg-[#D97706]" aria-hidden="true" />
                  Expiring Soon
                </span>
                <span className="font-semibold text-[#142018] tabular-nums">
                  {stats.freshnessCounts['Expiring Soon']} ({Math.round(expiringPct)}%)
                </span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-[#17231B]">
                  <span className="w-3 h-3 rounded-xs bg-[#DC2626]" aria-hidden="true" />
                  Expired
                </span>
                <span className="font-semibold text-[#142018] tabular-nums">
                  {stats.freshnessCounts.Expired} ({Math.round(expiredPct)}%)
                </span>
              </li>
            </ul>
          </div>

          <p className="text-xs text-[#5A665D] border-t border-[#ECEBE2] pt-3">
            Tip: Mark items as <strong>Used</strong> in your Dashboard or Inventory before they expire to raise your Waste Avoidance Rate.
          </p>
        </section>
      </div>

      {/* Logged Consumption & Waste Activity Table */}
      <section className="bg-white border border-[#E4E3D8] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E4E3D8] flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#142018]">
            Logged Waste &amp; Savings History ({sortedLogs.length})
          </h2>
          <span className="text-xs text-[#6B766D]">Updated live on item actions</span>
        </div>

        {sortedLogs.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5A665D]">
            No consumed or discarded items logged yet. Mark items in your Inventory to build your waste report.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#ECEBE2] bg-[#FAF8F2] text-xs font-semibold text-[#5A665D]">
                  <th className="py-3 px-5">Date</th>
                  <th className="py-3 px-4">Food Item</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Quantity</th>
                  <th className="py-3 px-4 text-right">Est. Weight</th>
                  <th className="py-3 px-5">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEBE2] text-sm">
                {sortedLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FAF8F2]/60">
                    <td className="py-3 px-5 text-[#5A665D] tabular-nums whitespace-nowrap">
                      {formatShortDate(log.date)}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#142018]">
                      {log.itemName}
                    </td>
                    <td className="py-3 px-4 text-[#4B574E] whitespace-nowrap">
                      {log.category}
                    </td>
                    <td className="py-3 px-4 text-right text-[#4B574E] tabular-nums whitespace-nowrap">
                      {log.quantity} {log.unit}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-[#142018] tabular-nums whitespace-nowrap">
                      {log.estimatedKg.toFixed(2)} kg
                    </td>
                    <td className="py-3 px-5 whitespace-nowrap">
                      {log.outcome === 'saved' ? (
                        <span className="text-xs font-semibold text-[#15803D]">
                          Saved (Consumed{log.wasExpiringSoon ? ' · Rescued in time' : ''})
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-[#B91C1C]">
                          Wasted (Discarded)
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
