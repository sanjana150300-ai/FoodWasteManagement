import { useEffect, useState } from 'react';
import { FOOD_CATEGORIES, FOOD_UNITS } from '../data/sampleData';
import { FoodCategory, FoodItem, FoodItemFormValues, FoodUnit } from '../types/food';
import { addDaysISO, getDaysRemaining, getExpiryStatus, getTodayISODate, isValidISODate } from '../utils/expiry';
import { StatusIndicator } from './StatusIndicator';

interface FoodFormProps {
  initialItem?: FoodItem | null;
  submitLabel: string;
  onSubmit: (values: {
    name: string;
    category: FoodCategory;
    quantity: number;
    unit: FoodUnit;
    purchaseDate: string;
    expiryDate: string;
    notes: string;
  }) => void;
  onCancel?: () => void;
}

interface FormErrors {
  name?: string;
  quantity?: string;
  purchaseDate?: string;
  expiryDate?: string;
}

export function FoodForm({ initialItem, submitLabel, onSubmit, onCancel }: FoodFormProps) {
  const today = getTodayISODate();

  const [values, setValues] = useState<FoodItemFormValues>(() => ({
    name: initialItem?.name ?? '',
    category: initialItem?.category ?? 'Produce',
    quantity: initialItem ? String(initialItem.quantity) : '1',
    unit: initialItem?.unit ?? 'pcs',
    purchaseDate: initialItem?.purchaseDate ?? today,
    expiryDate: initialItem?.expiryDate ?? addDaysISO(today, 5),
    notes: initialItem?.notes ?? '',
  }));

  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (initialItem) {
      setValues({
        name: initialItem.name,
        category: initialItem.category,
        quantity: String(initialItem.quantity),
        unit: initialItem.unit,
        purchaseDate: initialItem.purchaseDate,
        expiryDate: initialItem.expiryDate,
        notes: initialItem.notes ?? '',
      });
      setErrors({});
    }
  }, [initialItem]);

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    const trimmedName = values.name.trim();
    const parsedQty = Number(values.quantity);

    if (!trimmedName) {
      nextErrors.name = 'Food name is required.';
    } else if (trimmedName.length < 2) {
      nextErrors.name = 'Enter at least 2 characters for the food name.';
    } else if (trimmedName.length > 60) {
      nextErrors.name = 'Food name must be 60 characters or fewer.';
    }

    if (!values.quantity.trim() || !Number.isFinite(parsedQty) || parsedQty <= 0) {
      nextErrors.quantity = 'Enter a valid quantity greater than 0.';
    } else if (parsedQty > 10000) {
      nextErrors.quantity = 'Quantity seems unusually large (max 10,000).';
    }

    if (!values.purchaseDate || !isValidISODate(values.purchaseDate)) {
      nextErrors.purchaseDate = 'Select a valid purchase date.';
    }

    if (!values.expiryDate || !isValidISODate(values.expiryDate)) {
      nextErrors.expiryDate = 'Select a valid expiry date.';
    } else if (
      isValidISODate(values.purchaseDate) &&
      values.expiryDate < values.purchaseDate
    ) {
      nextErrors.expiryDate = 'Expiry date cannot be earlier than the purchase date.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      name: values.name.trim(),
      category: values.category,
      quantity: Number(values.quantity),
      unit: values.unit,
      purchaseDate: values.purchaseDate,
      expiryDate: values.expiryDate,
      notes: values.notes.trim(),
    });
  };

  const previewValid = isValidISODate(values.expiryDate);
  const previewDays = previewValid ? getDaysRemaining(values.expiryDate) : 0;
  const previewStatus = previewValid ? getExpiryStatus(values.expiryDate) : 'Fresh';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label htmlFor="food-name" className="block text-sm font-medium text-[#17231B] mb-1.5">
            Food Name <span className="text-[#B91C1C]">*</span>
          </label>
          <input
            id="food-name"
            type="text"
            value={values.name}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, name: e.target.value }));
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            placeholder="e.g., Baby Spinach, Whole Milk, Avocados"
            maxLength={60}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D8D6C8] bg-white text-sm text-[#17231B] placeholder:text-[#8A928B] focus:outline-none focus:border-[#1B5E3A] focus:ring-2 focus:ring-[#1B5E3A]/15"
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && (
            <p className="text-xs text-[#B91C1C] mt-1.5 font-medium" role="alert">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="food-category" className="block text-sm font-medium text-[#17231B] mb-1.5">
            Category <span className="text-[#B91C1C]">*</span>
          </label>
          <select
            id="food-category"
            value={values.category}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, category: e.target.value as FoodCategory }))
            }
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D8D6C8] bg-white text-sm text-[#17231B] focus:outline-none focus:border-[#1B5E3A] focus:ring-2 focus:ring-[#1B5E3A]/15"
          >
            {FOOD_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="food-quantity" className="block text-sm font-medium text-[#17231B] mb-1.5">
              Quantity <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="food-quantity"
              type="number"
              min="0.01"
              step="any"
              value={values.quantity}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, quantity: e.target.value }));
                if (errors.quantity) setErrors((prev) => ({ ...prev, quantity: undefined }));
              }}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D8D6C8] bg-white text-sm text-[#17231B] tabular-nums focus:outline-none focus:border-[#1B5E3A] focus:ring-2 focus:ring-[#1B5E3A]/15"
              aria-invalid={Boolean(errors.quantity)}
            />
            {errors.quantity && (
              <p className="text-xs text-[#B91C1C] mt-1.5 font-medium" role="alert">
                {errors.quantity}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="food-unit" className="block text-sm font-medium text-[#17231B] mb-1.5">
              Unit <span className="text-[#B91C1C]">*</span>
            </label>
            <select
              id="food-unit"
              value={values.unit}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, unit: e.target.value as FoodUnit }))
              }
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D8D6C8] bg-white text-sm text-[#17231B] focus:outline-none focus:border-[#1B5E3A] focus:ring-2 focus:ring-[#1B5E3A]/15"
            >
              {FOOD_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="purchase-date" className="block text-sm font-medium text-[#17231B] mb-1.5">
            Purchase Date <span className="text-[#B91C1C]">*</span>
          </label>
          <input
            id="purchase-date"
            type="date"
            value={values.purchaseDate}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, purchaseDate: e.target.value }));
              if (errors.purchaseDate) setErrors((prev) => ({ ...prev, purchaseDate: undefined }));
            }}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D8D6C8] bg-white text-sm text-[#17231B] tabular-nums focus:outline-none focus:border-[#1B5E3A] focus:ring-2 focus:ring-[#1B5E3A]/15"
            aria-invalid={Boolean(errors.purchaseDate)}
          />
          {errors.purchaseDate && (
            <p className="text-xs text-[#B91C1C] mt-1.5 font-medium" role="alert">
              {errors.purchaseDate}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="expiry-date" className="block text-sm font-medium text-[#17231B] mb-1.5">
            Expiry Date <span className="text-[#B91C1C]">*</span>
          </label>
          <input
            id="expiry-date"
            type="date"
            value={values.expiryDate}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, expiryDate: e.target.value }));
              if (errors.expiryDate) setErrors((prev) => ({ ...prev, expiryDate: undefined }));
            }}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D8D6C8] bg-white text-sm text-[#17231B] tabular-nums focus:outline-none focus:border-[#1B5E3A] focus:ring-2 focus:ring-[#1B5E3A]/15"
            aria-invalid={Boolean(errors.expiryDate)}
          />
          {errors.expiryDate && (
            <p className="text-xs text-[#B91C1C] mt-1.5 font-medium" role="alert">
              {errors.expiryDate}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="food-notes" className="block text-sm font-medium text-[#17231B] mb-1.5">
            Storage Note <span className="text-xs text-[#6B766D] font-normal">(optional)</span>
          </label>
          <input
            id="food-notes"
            type="text"
            value={values.notes}
            onChange={(e) => setValues((prev) => ({ ...prev, notes: e.target.value }))}
            placeholder="e.g., Top fridge shelf, opened carton"
            maxLength={140}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D8D6C8] bg-white text-sm text-[#17231B] placeholder:text-[#8A928B] focus:outline-none focus:border-[#1B5E3A] focus:ring-2 focus:ring-[#1B5E3A]/15"
          />
        </div>
      </div>

      {/* Live Expiry Preview */}
      {previewValid && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#FAF8F2] border border-[#E4E3D8]">
          <span className="text-xs font-medium text-[#5A665D]">
            Calculated status from today&apos;s date:
          </span>
          <StatusIndicator status={previewStatus} daysRemaining={previewDays} />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 min-h-[44px] rounded-xl border border-[#D8D6C8] bg-white text-sm font-medium text-[#3B473E] hover:bg-[#FAF8F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#1B5E3A] text-white text-sm font-semibold hover:bg-[#14472C] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3A]"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
