import { CATEGORIES, type Category } from '../../types';

interface CategoryFilterProps {
  value: Category | null;
  onChange: (category: Category | null) => void;
}

export function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  return (
    <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-1.5 sm:gap-2">
      {[null, ...CATEGORIES].map((category) => (
        <button
          key={category ?? 'all'}
          type="button"
          aria-pressed={value === category}
          onClick={() => onChange(category)}
          className="min-h-10 rounded-lg bg-raised px-2 text-[0.8125rem] font-medium text-ink transition-colors hover:bg-field aria-pressed:bg-accent aria-pressed:text-on-accent sm:px-4 sm:text-sm"
        >
          {category ?? 'All Categories'}
        </button>
      ))}
    </div>
  );
}
