import {
  BarChart3,
  ChefHat,
  Home,
  LayoutDashboard,
  ListChecks,
  Menu,
  Plus,
  PlusCircle,
  Sprout,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AddFoodView } from './components/AddFoodView';
import { DashboardView } from './components/DashboardView';
import { EditItemModal } from './components/EditItemModal';
import { HomeView } from './components/HomeView';
import { InventoryView } from './components/InventoryView';
import { RecipesView } from './components/RecipesView';
import { ReportsView } from './components/ReportsView';
import {
  exportInventoryCSV,
  loadInventory,
  loadWasteLogs,
  resetAllDemoData,
  saveInventory,
  saveWasteLogs,
} from './services/storage';
import { FoodCategory, FoodItem, FoodUnit, NavSection, WasteLogEntry } from './types/food';
import { estimateWeightKg, getExpiryStatus, getTodayISODate } from './utils/expiry';

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'inventory', label: 'Inventory', icon: ListChecks },
  { id: 'add', label: 'Add Food', icon: PlusCircle },
  { id: 'recipes', label: 'Recipes', icon: ChefHat },
  { id: 'reports', label: 'Waste Report', icon: BarChart3 },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [items, setItems] = useState<FoodItem[]>(() => loadInventory());
  const [logs, setLogs] = useState<WasteLogEntry[]>(() => loadWasteLogs());
  const [editingItem, setEditingItem] = useState<FoodItem | null>(null);
  const [recipeIngredientFilter, setRecipeIngredientFilter] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveInventory(items);
  }, [items]);

  useEffect(() => {
    saveWasteLogs(logs);
  }, [logs]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const metrics = useMemo(() => {
    let freshCount = 0;
    let expiringSoonCount = 0;
    let expiredCount = 0;

    items.forEach((item) => {
      const status = getExpiryStatus(item.expiryDate);
      if (status === 'Fresh') freshCount += 1;
      else if (status === 'Expiring Soon') expiringSoonCount += 1;
      else expiredCount += 1;
    });

    const savedLogs = logs.filter((l) => l.outcome === 'saved');
    const wasteAvoidedKg = savedLogs.reduce((sum, l) => sum + l.estimatedKg, 0);

    return {
      totalItems: items.length,
      freshCount,
      expiringSoonCount,
      expiredCount,
      wasteAvoidedKg,
      savedCount: savedLogs.length,
    };
  }, [items, logs]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddFood = (values: {
    name: string;
    category: FoodCategory;
    quantity: number;
    unit: FoodUnit;
    purchaseDate: string;
    expiryDate: string;
    notes: string;
  }) => {
    const newItem: FoodItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: values.name,
      category: values.category,
      quantity: values.quantity,
      unit: values.unit,
      purchaseDate: values.purchaseDate,
      expiryDate: values.expiryDate,
      notes: values.notes,
      createdAt: getTodayISODate(),
    };
    setItems((prev) => [newItem, ...prev]);
    showToast(`Added "${newItem.name}" to your inventory.`);
    setActiveSection('inventory');
  };

  const handleUpdateItem = (
    id: string,
    values: {
      name: string;
      category: FoodCategory;
      quantity: number;
      unit: FoodUnit;
      purchaseDate: string;
      expiryDate: string;
      notes: string;
    }
  ) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...values } : item))
    );
    showToast(`Updated "${values.name}".`);
  };

  const handleDeleteItem = (id: string) => {
    const target = items.find((i) => i.id === id);
    setItems((prev) => prev.filter((i) => i.id !== id));
    if (target) {
      showToast(`Deleted "${target.name}" from inventory.`);
    }
  };

  const handleMarkConsumed = (item: FoodItem) => {
    const wasExpiringSoon = getExpiryStatus(item.expiryDate) === 'Expiring Soon';
    const entry: WasteLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      itemName: item.name,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      outcome: 'saved',
      estimatedKg: estimateWeightKg(item.quantity, item.unit),
      date: getTodayISODate(),
      wasExpiringSoon,
    };
    setLogs((prev) => [entry, ...prev]);
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    showToast(`Marked "${item.name}" as used — added ${entry.estimatedKg.toFixed(2)} kg to waste avoided.`);
  };

  const handleMarkWasted = (item: FoodItem) => {
    const entry: WasteLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      itemName: item.name,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      outcome: 'wasted',
      estimatedKg: estimateWeightKg(item.quantity, item.unit),
      date: getTodayISODate(),
      wasExpiringSoon: false,
    };
    setLogs((prev) => [entry, ...prev]);
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    showToast(`Logged "${item.name}" as discarded in Waste Report.`);
  };

  const handleResetDemo = () => {
    const restored = resetAllDemoData();
    setItems(restored.inventory);
    setLogs(restored.logs);
    showToast('Restored sample pantry items and waste reduction logs.');
  };

  const handleFindRecipeForItem = (ingredientName: string) => {
    setRecipeIngredientFilter(ingredientName);
    handleNavigate('recipes');
  };

  const currentNavLabel =
    NAV_ITEMS.find((n) => n.id === activeSection)?.label ?? 'Home';

  return (
    <div className="min-h-screen bg-[#FAF8F2] text-[#17231B] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white border-r border-[#E4E3D8] justify-between"
      >
        <div>
          <div className="h-16 px-6 flex items-center gap-2.5 border-b border-[#E4E3D8]">
            <span className="w-8 h-8 rounded-lg bg-[#1B5E3A] text-white flex items-center justify-center shrink-0">
              <Sprout className="w-4 h-4" aria-hidden="true" />
            </span>
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="font-display text-lg font-bold tracking-tight text-[#142018] whitespace-nowrap cursor-pointer"
            >
              FoodWise
            </button>
          </div>

          <nav className="p-4 space-y-1">
            {NAV_ITEMS.map((nav) => {
              const Icon = nav.icon;
              const isActive = activeSection === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => handleNavigate(nav.id)}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-[42px] rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#E9F3EC] text-[#1B5E3A] font-semibold'
                      : 'text-[#4B574E] hover:bg-[#FAF8F2] hover:text-[#142018]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{nav.label}</span>
                  </span>
                  {nav.id === 'dashboard' && metrics.expiringSoonCount > 0 && (
                    <span className="text-xs font-semibold text-[#B45309] tabular-nums">
                      {metrics.expiringSoonCount}
                    </span>
                  )}
                  {nav.id === 'inventory' && (
                    <span className="text-xs text-[#6B766D] tabular-nums">
                      {metrics.totalItems}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#E4E3D8] text-xs text-[#5A665D] space-y-1">
          <p className="font-semibold text-[#17231B]">Local Storage Demo</p>
          <p className="leading-relaxed">
            Data persists automatically in your browser.
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (Mobile + Desktop Contextual Header) */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-[#E4E3D8] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#E4E3D8] text-[#17231B] hover:bg-[#FAF8F2] cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="lg:hidden font-display text-base font-bold text-[#142018] whitespace-nowrap shrink-0 cursor-pointer"
            >
              FoodWise
            </button>

            <div className="hidden lg:flex items-center gap-2 text-sm text-[#5A665D] whitespace-nowrap">
              <span className="font-medium text-[#142018]">FoodWise</span>
              <span aria-hidden="true">/</span>
              <span>{currentNavLabel}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleNavigate('add')}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-[#1B5E3A] text-white text-xs sm:text-sm font-semibold hover:bg-[#14472C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add Food
          </button>
        </header>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden bg-white border-b border-[#E4E3D8] px-4 py-3 space-y-1"
          >
            {NAV_ITEMS.map((nav) => {
              const Icon = nav.icon;
              const isActive = activeSection === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => handleNavigate(nav.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm font-medium cursor-pointer ${
                    isActive
                      ? 'bg-[#E9F3EC] text-[#1B5E3A] font-semibold'
                      : 'text-[#4B574E] hover:bg-[#FAF8F2]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                    <span>{nav.label}</span>
                  </span>
                  {nav.id === 'dashboard' && metrics.expiringSoonCount > 0 && (
                    <span className="text-xs font-semibold text-[#B45309] tabular-nums">
                      {metrics.expiringSoonCount} soon
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        )}

        {/* Toast Notification */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="mx-4 sm:mx-6 lg:mx-8 mt-4 px-4 py-3 rounded-xl bg-[#142018] text-white text-xs sm:text-sm flex items-center justify-between gap-3"
          >
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              aria-label="Dismiss notification"
              className="text-white/75 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Active Page Viewport */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeSection === 'home' && (
            <HomeView
              totalItems={metrics.totalItems}
              freshCount={metrics.freshCount}
              expiringSoonCount={metrics.expiringSoonCount}
              wasteAvoidedKg={metrics.wasteAvoidedKg}
              savedCount={metrics.savedCount}
              onNavigate={handleNavigate}
              onResetDemo={handleResetDemo}
            />
          )}

          {activeSection === 'dashboard' && (
            <DashboardView
              items={items}
              totalItems={metrics.totalItems}
              freshCount={metrics.freshCount}
              expiringSoonCount={metrics.expiringSoonCount}
              expiredCount={metrics.expiredCount}
              wasteAvoidedKg={metrics.wasteAvoidedKg}
              savedCount={metrics.savedCount}
              onMarkConsumed={handleMarkConsumed}
              onMarkWasted={handleMarkWasted}
              onEditItem={(item) => setEditingItem(item)}
              onFindRecipeForItem={handleFindRecipeForItem}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'inventory' && (
            <InventoryView
              items={items}
              onEditItem={(item) => setEditingItem(item)}
              onDeleteItem={handleDeleteItem}
              onMarkConsumed={handleMarkConsumed}
              onMarkWasted={handleMarkWasted}
              onAddNew={() => handleNavigate('add')}
              onExportCSV={() => exportInventoryCSV(items)}
              onResetDemo={handleResetDemo}
            />
          )}

          {activeSection === 'add' && (
            <AddFoodView
              recentItems={items}
              onAddFood={handleAddFood}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'recipes' && (
            <RecipesView
              key={recipeIngredientFilter || 'all'}
              items={items}
              initialIngredientFilter={recipeIngredientFilter}
              onClearIngredientFilter={() => setRecipeIngredientFilter('')}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'reports' && (
            <ReportsView
              items={items}
              logs={logs}
              onExportCSV={() => exportInventoryCSV(items)}
              onResetDemo={handleResetDemo}
            />
          )}
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-[#E4E3D8] bg-white/60 px-4 sm:px-6 lg:px-8 py-4 text-xs text-[#6B766D] flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>FoodWise — Smart Food Management · Track Freshness. Reduce Waste. Save Food.</span>
          <span>Browser localStorage persistence active</span>
        </footer>
      </div>

      {/* Edit Modal */}
      <EditItemModal
        item={editingItem}
        onClose={() => setEditingItem(null)}
        onSave={handleUpdateItem}
      />
    </div>
  );
}
