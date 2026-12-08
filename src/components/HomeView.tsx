import { ArrowRight, BarChart3, BellRing, ChefHat, Database, Plus, Sprout } from 'lucide-react';
import { useState } from 'react';
import { NavSection } from '../types/food';

interface HomeViewProps {
  totalItems: number;
  freshCount: number;
  expiringSoonCount: number;
  wasteAvoidedKg: number;
  savedCount: number;
  onNavigate: (section: NavSection) => void;
  onResetDemo: () => void;
}

export function HomeView({
  totalItems,
  freshCount,
  expiringSoonCount,
  wasteAvoidedKg,
  savedCount,
  onNavigate,
  onResetDemo,
}: HomeViewProps) {
  const [heroImgError, setHeroImgError] = useState(false);

  return (
    <div className="space-y-10">
      {/* Hero Section: Balanced 2-Column Split */}
      <section className="bg-white border border-[#E4E3D8] rounded-2xl p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-sm font-semibold text-[#1B5E3A] tracking-tight">
                Track Freshness. Reduce Waste. Save Food.
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#142018] leading-[1.1] text-balance">
                FoodWise — Smart Food Management
              </h1>
              <p className="text-base sm:text-lg text-[#4B574E] leading-relaxed max-w-2xl">
                Monitor pantry freshness automatically from today&apos;s date, surface items expiring within three days before they spoil, and turn near-expiry ingredients into practical meals.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#1B5E3A] text-white text-sm font-semibold hover:bg-[#14472C] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3A]"
                >
                  Open Live Dashboard
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('add')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#FAF8F2] border border-[#D8D6C8] text-[#17231B] text-sm font-semibold hover:bg-[#F0EDE2] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3A]"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Add Food Item
                </button>
              </div>

              <div className="flex items-start gap-2.5 pt-2 text-xs sm:text-sm text-[#5A665D]">
                <Database className="w-4 h-4 text-[#1B5E3A] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-[#17231B]">Local Storage Demo Mode:</strong>{' '}
                  No cloud database is configured, so your pantry inventory and waste logs save automatically in this browser.{' '}
                  <button
                    type="button"
                    onClick={onResetDemo}
                    className="underline font-medium text-[#1B5E3A] hover:text-[#14472C] cursor-pointer"
                  >
                    Restore sample items
                  </button>
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex">
            {!heroImgError ? (
              <img
                src="/src/assets/images/foodwise_hero_produce_1796720621171.jpg"
                alt="Fresh leafy greens, tomatoes, bell peppers, herbs, and dry pantry jars on a sunlit cream kitchen counter"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-64 sm:h-80 lg:h-full object-cover rounded-xl border border-[#E4E3D8]"
              />
            ) : (
              <div className="w-full h-64 sm:h-80 lg:h-full rounded-xl border border-[#E4E3D8] bg-gradient-to-br from-[#E9F3EC] via-[#FAF8F2] to-[#EFECE0] flex flex-col items-center justify-center p-6 text-center">
                <Sprout className="w-12 h-12 text-[#1B5E3A] mb-3" aria-hidden="true" />
                <p className="font-display text-lg font-semibold text-[#17231B]">
                  Freshness Tracking Pantry
                </p>
                <p className="text-sm text-[#5A665D] mt-1">
                  Track purchase dates, expiry timelines, and waste avoided
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Live KPI Strip */}
      <section aria-label="Live pantry snapshot" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E4E3D8] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#5A665D]">Tracked Pantry Items</p>
          <p className="font-display text-3xl font-bold text-[#142018] mt-1.5 tabular-nums">
            {totalItems}
          </p>
          <p className="text-xs text-[#6B766D] mt-1">Active items in inventory</p>
        </div>

        <div className="bg-white border border-[#E4E3D8] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#5A665D]">Fresh Items</p>
          <p className="font-display text-3xl font-bold text-[#15803D] mt-1.5 tabular-nums">
            {freshCount}
          </p>
          <p className="text-xs text-[#6B766D] mt-1">More than 3 days remaining</p>
        </div>

        <div className="bg-white border border-[#E4E3D8] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#5A665D]">Expiring Within 3 Days</p>
          <p className="font-display text-3xl font-bold text-[#B45309] mt-1.5 tabular-nums">
            {expiringSoonCount}
          </p>
          <p className="text-xs text-[#6B766D] mt-1">Ready for priority use</p>
        </div>

        <div className="bg-white border border-[#E4E3D8] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#5A665D]">Food Waste Avoided</p>
          <p className="font-display text-3xl font-bold text-[#1B5E3A] mt-1.5 tabular-nums">
            {wasteAvoidedKg.toFixed(1)} kg
          </p>
          <p className="text-xs text-[#6B766D] mt-1 tabular-nums">
            {savedCount} {savedCount === 1 ? 'item' : 'items'} consumed before spoilage
          </p>
        </div>
      </section>

      {/* Mechanism-to-Outcome 3-Step Feature Grid */}
      <section aria-labelledby="workflow-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 id="workflow-heading" className="font-display text-2xl font-bold text-[#142018]">
              How FoodWise Works
            </h2>
            <p className="text-sm text-[#5A665D] mt-1">
              Three practical habits to keep groceries fresh and cut household food waste.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white border border-[#E4E3D8] rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#E9F3EC] text-[#1B5E3A] flex items-center justify-center">
                <BellRing className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#142018]">
                01. Automatic Expiry Alerts
              </h3>
              <p className="text-sm text-[#4B574E] leading-relaxed">
                Every food entry is compared against today&apos;s local calendar date and sorted into Fresh, Expiring Soon (0–3 days), or Expired with practical FIFO storage tips.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('inventory')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B5E3A] hover:text-[#14472C] w-fit cursor-pointer"
            >
              Manage inventory
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="bg-white border border-[#E4E3D8] rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#F4F1E4] text-[#7A4E24] flex items-center justify-center">
                <ChefHat className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#142018]">
                02. Ingredient-Matched Recipes
              </h3>
              <p className="text-sm text-[#4B574E] leading-relaxed">
                Match your active pantry items against quick meal ideas that prioritize ingredients nearing expiry first so nothing sits forgotten in the fridge.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('recipes')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B5E3A] hover:text-[#14472C] w-fit cursor-pointer"
            >
              Browse recipe ideas
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="bg-white border border-[#E4E3D8] rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#E6F1F0] text-[#1E5B58] flex items-center justify-center">
                <BarChart3 className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#142018]">
                03. Measurable Waste Reports
              </h3>
              <p className="text-sm text-[#4B574E] leading-relaxed">
                Mark items as consumed when used in time or discarded when spoiled. Charts calculate real food weight saved, category trends, and waste reduction rate.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B5E3A] hover:text-[#14472C] w-fit cursor-pointer"
            >
              View waste report
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
