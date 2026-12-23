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
          className="min-h-10 rounded-full border border-line bg-white px-2.5 text-sm font-semibold text-muted sm:px-4 transition-colors hover:text-ink aria-pressed:border-navy-900 aria-pressed:bg-navy-900 aria-pressed:text-white"
        >
          {category ?? 'All Categories'}
        </button>
      ))}
    </div>
  );
}
