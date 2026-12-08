import { ArrowRight, Sparkles } from 'lucide-react';
import { FoodCategory, FoodItem, FoodUnit, NavSection } from '../types/food';
import { addDaysISO, formatShortDate, getDaysRemaining, getExpiryStatus, getTodayISODate } from '../utils/expiry';
import { FoodForm } from './FoodForm';
import { StatusIndicator } from './StatusIndicator';

interface AddFoodViewProps {
  recentItems: FoodItem[];
  onAddFood: (values: {
    name: string;
    category: FoodCategory;
    quantity: number;
    unit: FoodUnit;
    purchaseDate: string;
    expiryDate: string;
    notes: string;
  }) => void;
  onNavigate: (section: NavSection) => void;
}

export function AddFoodView({ recentItems, onAddFood, onNavigate }: AddFoodViewProps) {
  const today = getTodayISODate();

  const quickPresets: {
    label: string;
    name: string;
    category: FoodCategory;
    quantity: number;
    unit: FoodUnit;
    daysUntilExpiry: number;
    notes: string;
  }[] = [
    {
      label: 'Strawberries (2d)',
      name: 'Fresh Strawberries',
      category: 'Produce',
      quantity: 250,
      unit: 'g',
      daysUntilExpiry: 2,
      notes: 'Quick-add sample: expires in 2 days',
    },
    {
      label: 'Whole Milk (5d)',
      name: 'Whole Milk',
      category: 'Dairy & Eggs',
      quantity: 1,
      unit: 'L',
      daysUntilExpiry: 5,
      notes: 'Top fridge shelf',
    },
    {
      label: 'Chicken Breast (3d)',
      name: 'Chicken Breast',
      category: 'Protein',
      quantity: 500,
      unit: 'g',
      daysUntilExpiry: 3,
      notes: 'Use or freeze within 3 days',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142018]">
            Add Food Item
          </h1>
          <p className="text-sm text-[#5A665D] mt-1">
            Log groceries with purchase and expiry dates. Status is calculated automatically.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('inventory')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B5E3A] hover:text-[#14472C] w-fit cursor-pointer"
        >
          View all inventory
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white border border-[#E4E3D8] rounded-2xl p-6 sm:p-7">
          <FoodForm submitLabel="Save Food Item" onSubmit={onAddFood} />
        </section>

        <aside className="lg:col-span-5 space-y-5">
          {/* Quick Test Presets */}
          <div className="bg-white border border-[#E4E3D8] rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#1B5E3A]" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-[#142018]">
                One-Click Test Items
              </h2>
            </div>
            <p className="text-xs text-[#5A665D] leading-relaxed">
              Testing the app? Click any item below to insert it immediately into your pantry inventory.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {quickPresets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    onAddFood({
                      name: preset.name,
                      category: preset.category,
                      quantity: preset.quantity,
                      unit: preset.unit,
                      purchaseDate: today,
                      expiryDate: addDaysISO(today, preset.daysUntilExpiry),
                      notes: preset.notes,
                    })
                  }
                  className="px-3 py-2 min-h-[40px] rounded-xl border border-[#D8D6C8] bg-[#FAF8F2] text-xs font-semibold text-[#17231B] hover:bg-[#E9F3EC] hover:border-[#1B5E3A]/40 transition-colors cursor-pointer"
                >
                  + {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Automatic Status Rules Card */}
          <div className="bg-white border border-[#E4E3D8] rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#142018]">
              Expiry Status Rules
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#4B574E]">
              <li className="flex items-center justify-between gap-3">
                <span>More than 3 days left</span>
                <StatusIndicator status="Fresh" showRelative={false} />
              </li>
              <li className="flex items-center justify-between gap-3">
                <span>0 to 3 days remaining</span>
                <StatusIndicator status="Expiring Soon" showRelative={false} />
              </li>
              <li className="flex items-center justify-between gap-3">
                <span>Past expiry date</span>
                <StatusIndicator status="Expired" showRelative={false} />
              </li>
            </ul>
          </div>

          {/* Latest Entries */}
          {recentItems.length > 0 && (
            <div className="bg-white border border-[#E4E3D8] rounded-2xl p-6 space-y-3">
              <h2 className="font-display text-base font-bold text-[#142018]">
                Recently Added
              </h2>
              <ul className="divide-y divide-[#ECEBE2]">
                {recentItems.slice(0, 3).map((item) => {
                  const days = getDaysRemaining(item.expiryDate);
                  const status = getExpiryStatus(item.expiryDate);
                  return (
                    <li key={item.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold text-[#142018] truncate">{item.name}</p>
                        <p className="text-[#6B766D] tabular-nums">
                          {item.quantity} {item.unit} · Exp {formatShortDate(item.expiryDate)}
                        </p>
                      </div>
                      <StatusIndicator status={status} daysRemaining={days} />
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
