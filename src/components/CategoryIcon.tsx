import {
  Apple,
  CupSoda,
  Fish,
  Milk,
  Package,
  Wheat,
} from 'lucide-react';
import { FoodCategory } from '../types/food';

interface CategoryIconProps {
  category: FoodCategory;
  size?: 'sm' | 'md';
}

const CATEGORY_STYLE: Record<FoodCategory, { bg: string; fg: string }> = {
  Produce: { bg: 'bg-[#E9F3EC]', fg: 'text-[#1B5E3A]' },
  'Dairy & Eggs': { bg: 'bg-[#F4F1E4]', fg: 'text-[#6B5A28]' },
  'Grains & Bakery': { bg: 'bg-[#F3EDE2]', fg: 'text-[#7A4E24]' },
  Protein: { bg: 'bg-[#EDF2EF]', fg: 'text-[#2C4C3E]' },
  'Pantry & Canned': { bg: 'bg-[#EFECE6]', fg: 'text-[#4C493F]' },
  Beverages: { bg: 'bg-[#E6F1F0]', fg: 'text-[#1E5B58]' },
};

export function CategoryIcon({ category, size = 'md' }: CategoryIconProps) {
  const style = CATEGORY_STYLE[category];
  const boxSize = size === 'sm' ? 'w-8 h-8 rounded-lg' : 'w-10 h-10 rounded-xl';
  const iconClass = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  const renderIcon = () => {
    switch (category) {
      case 'Produce':
        return <Apple className={iconClass} aria-hidden="true" />;
      case 'Dairy & Eggs':
        return <Milk className={iconClass} aria-hidden="true" />;
      case 'Grains & Bakery':
        return <Wheat className={iconClass} aria-hidden="true" />;
      case 'Protein':
        return <Fish className={iconClass} aria-hidden="true" />;
      case 'Pantry & Canned':
        return <Package className={iconClass} aria-hidden="true" />;
      case 'Beverages':
        return <CupSoda className={iconClass} aria-hidden="true" />;
    }
  };

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 border border-black/5 ${boxSize} ${style.bg} ${style.fg}`}
    >
      {renderIcon()}
    </span>
  );
}
