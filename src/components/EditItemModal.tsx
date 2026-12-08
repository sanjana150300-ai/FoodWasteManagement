import { X } from 'lucide-react';
import { useEffect } from 'react';
import { FoodCategory, FoodItem, FoodUnit } from '../types/food';
import { FoodForm } from './FoodForm';

interface EditItemModalProps {
  item: FoodItem | null;
  onClose: () => void;
  onSave: (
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
  ) => void;
}

export function EditItemModal({ item, onClose, onSave }: EditItemModalProps) {
  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white border border-[#E4E3D8] rounded-2xl p-6 sm:p-7 max-h-[90vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-[#ECEBE2]">
          <div>
            <h2 id="edit-modal-title" className="font-display text-xl font-bold text-[#142018]">
              Edit Food Item
            </h2>
            <p className="text-xs text-[#5A665D] mt-0.5">
              Update quantity, category, or expiry date.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit dialog"
            className="w-9 h-9 rounded-lg border border-[#E4E3D8] flex items-center justify-center text-[#4B574E] hover:bg-[#FAF8F2] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <FoodForm
          initialItem={item}
          submitLabel="Update Item"
          onCancel={onClose}
          onSubmit={(values) => {
            onSave(item.id, values);
            onClose();
          }}
        />
      </div>
    </div>
  );
}
