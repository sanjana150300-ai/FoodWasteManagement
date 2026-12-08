import { ChefHat, Clock, Info, Search, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { RECIPE_LIBRARY } from '../data/sampleData';
import { FoodItem, NavSection } from '../types/food';
import { getExpiryStatus } from '../utils/expiry';

interface RecipesViewProps {
  items: FoodItem[];
  initialIngredientFilter?: string;
  onClearIngredientFilter?: () => void;
  onNavigate: (section: NavSection) => void;
}

export function RecipesView({
  items,
  initialIngredientFilter = '',
  onClearIngredientFilter,
  onNavigate,
}: RecipesViewProps) {
  const [ingredientSearch, setIngredientSearch] = useState(initialIngredientFilter);
  const [bowlImgError, setBowlImgError] = useState(false);

  // Only match non-expired items in inventory
  const usableItems = useMemo(
    () => items.filter((item) => getExpiryStatus(item.expiryDate) !== 'Expired'),
    [items]
  );

  const expiringSoonItems = useMemo(
    () => usableItems.filter((item) => getExpiryStatus(item.expiryDate) === 'Expiring Soon'),
    [usableItems]
  );

  const rankedRecipes = useMemo(() => {
    const filterTerm = ingredientSearch.trim().toLowerCase();

    return RECIPE_LIBRARY.map((recipe) => {
      const matchedItems: { name: string; isExpiringSoon: boolean }[] = [];

      usableItems.forEach((item) => {
        const lowerName = item.name.toLowerCase();
        const isMatch = recipe.matchKeywords.some((kw) => lowerName.includes(kw));
        if (isMatch) {
          matchedItems.push({
            name: item.name,
            isExpiringSoon: getExpiryStatus(item.expiryDate) === 'Expiring Soon',
          });
        }
      });

      const expiringMatchCount = matchedItems.filter((m) => m.isExpiringSoon).length;
      const score = expiringMatchCount * 3 + matchedItems.length;

      return {
        recipe,
        matchedItems,
        expiringMatchCount,
        score,
      };
    })
      .filter(({ recipe, matchedItems }) => {
        if (!filterTerm) return true;
        return (
          recipe.title.toLowerCase().includes(filterTerm) ||
          recipe.ingredients.some((ing) => ing.toLowerCase().includes(filterTerm)) ||
          matchedItems.some((m) => m.name.toLowerCase().includes(filterTerm))
        );
      })
      .sort((a, b) => b.score - a.score);
  }, [usableItems, ingredientSearch]);

  const handleIngredientSelect = (name: string) => {
    if (ingredientSearch.toLowerCase() === name.toLowerCase()) {
      setIngredientSearch('');
      onClearIngredientFilter?.();
    } else {
      setIngredientSearch(name);
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142018]">
            Recipe Ideas From Your Pantry
          </h1>
          <p className="text-sm text-[#5A665D] mt-1">
            Prioritizes recipes that rescue your expiring-soon ingredients first.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('inventory')}
          className="px-4 py-2 min-h-[42px] rounded-xl border border-[#D8D6C8] bg-white text-sm font-semibold text-[#17231B] hover:bg-[#FAF8F2] whitespace-nowrap shrink-0 cursor-pointer w-fit"
        >
          Manage Ingredients
        </button>
      </div>

      {/* Mandatory Food-Safety Disclaimer Banner */}
      <div
        role="note"
        className="bg-[#F5F3E8] border border-[#DFDCCB] rounded-2xl p-4 sm:p-5 flex items-start gap-3.5"
      >
        <Info className="w-5 h-5 text-[#6B5A28] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs sm:text-sm text-[#3E3926] leading-relaxed">
          <strong className="font-semibold text-[#142018]">
            Example Recipe Suggestions Only:
          </strong>{' '}
          These ideas are general kitchen examples matched by ingredient name—not verified food-safety advice. Always inspect produce, dairy, and proteins for odor, texture, or spoilage, and follow safe storage temperatures before cooking.
        </div>
      </div>

      {/* Filter by Ingredient / Expiring Soon Quick Chips */}
      <section className="bg-white border border-[#E4E3D8] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#6B766D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={ingredientSearch}
              onChange={(e) => setIngredientSearch(e.target.value)}
              placeholder="Filter recipes by ingredient (e.g., Spinach, Yogurt, Tomatoes)..."
              aria-label="Filter recipes by ingredient"
              className="w-full min-h-[42px] pl-10 pr-3.5 py-2 rounded-xl border border-[#D8D6C8] bg-[#FAF8F2]/50 text-sm text-[#17231B] placeholder:text-[#8A928B] focus:outline-none focus:bg-white focus:border-[#1B5E3A]"
            />
          </div>
          {ingredientSearch && (
            <button
              type="button"
              onClick={() => {
                setIngredientSearch('');
                onClearIngredientFilter?.();
              }}
              className="px-4 py-2 min-h-[42px] rounded-xl border border-[#D8D6C8] bg-white text-xs font-semibold text-[#17231B] hover:bg-[#FAF8F2] whitespace-nowrap cursor-pointer"
            >
              Show All Recipes
            </button>
          )}
        </div>

        {expiringSoonItems.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#5A665D]">
              Filter by expiring soon:
            </span>
            {expiringSoonItems.map((item) => {
              const active = ingredientSearch.toLowerCase() === item.name.toLowerCase();
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleIngredientSelect(item.name)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1B5E3A] text-white border-[#1B5E3A]'
                      : 'bg-amber-50/70 text-[#92400E] border-amber-200 hover:bg-amber-100/70'
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Recipes List */}
      {rankedRecipes.length === 0 ? (
        <div className="bg-white border border-[#E4E3D8] rounded-2xl p-10 text-center space-y-3">
          <ChefHat className="w-8 h-8 text-[#1B5E3A] mx-auto" aria-hidden="true" />
          <p className="font-display text-lg font-semibold text-[#142018]">
            No recipe examples match &ldquo;{ingredientSearch}&rdquo;
          </p>
          <p className="text-sm text-[#5A665D]">
            Clear your ingredient filter to browse all available kitchen ideas.
          </p>
          <button
            type="button"
            onClick={() => setIngredientSearch('')}
            className="px-4 py-2 min-h-[42px] rounded-xl bg-[#1B5E3A] text-white text-sm font-semibold hover:bg-[#14472C] cursor-pointer"
          >
            Reset Ingredient Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {rankedRecipes.map(({ recipe, matchedItems, expiringMatchCount }) => (
            <article
              key={recipe.id}
              className="bg-white border border-[#E4E3D8] rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                {recipe.image && !bowlImgError && (
                  <img
                    src={recipe.image}
                    alt={`${recipe.title} served in a stoneware bowl`}
                    referrerPolicy="no-referrer"
                    onError={() => setBowlImgError(true)}
                    className="w-full h-48 object-cover border-b border-[#E4E3D8]"
                  />
                )}

                <div className="p-6 space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5A665D]">
                      <span className="font-semibold text-[#1B5E3A]">{recipe.focusLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {recipe.prepTimeMinutes} min
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Users className="w-3.5 h-3.5" aria-hidden="true" />
                        {recipe.servings} servings
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#142018]">
                      {recipe.title}
                    </h2>
                  </div>

                  {/* Inventory Match Summary */}
                  <div className="p-3.5 rounded-xl bg-[#FAF8F2] border border-[#E4E3D8] space-y-1.5">
                    <p className="text-xs font-semibold text-[#142018] tabular-nums">
                      Pantry match: {matchedItems.length} available{' '}
                      {matchedItems.length === 1 ? 'ingredient' : 'ingredients'}
                      {expiringMatchCount > 0 && (
                        <span className="text-[#B45309]">
                          {' '}
                          ({expiringMatchCount} expiring soon)
                        </span>
                      )}
                    </p>
                    {matchedItems.length > 0 ? (
                      <p className="text-xs text-[#4B574E]">
                        In your kitchen:{' '}
                        {matchedItems.map((m, idx) => (
                          <span key={`${recipe.id}-${m.name}-${idx}`}>
                            <span
                              className={
                                m.isExpiringSoon ? 'font-semibold text-[#B45309]' : 'font-medium text-[#17231B]'
                              }
                            >
                              {m.name}
                            </span>
                            {idx < matchedItems.length - 1 ? ', ' : ''}
                          </span>
                        ))}
                      </p>
                    ) : (
                      <p className="text-xs text-[#6B766D]">
                        Key ingredients: {recipe.ingredients.join(', ')}
                      </p>
                    )}
                  </div>

                  {/* Steps */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-[#5A665D]">Example Steps</h3>
                    <ol className="space-y-1.5 text-sm text-[#3B473E] list-decimal list-inside">
                      {recipe.instructions.map((step, i) => (
                        <li key={i} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>

              <div className="px-6 py-3.5 bg-[#FAF8F2]/80 border-t border-[#ECEBE2] text-xs text-[#5A665D]">
                <strong className="font-semibold text-[#17231B]">Tip:</strong> {recipe.tip}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
