import type { Category } from '../../types';

const COLORS = { Food: 'bg-magenta', Travel: 'bg-indigo', Bills: 'bg-crimson', Other: 'bg-teal' };

export function CategoryTag({ category }: { category: Category }) {
  return (
    <span className={`inline-block min-w-16 rounded-full px-3 py-1 text-center text-xs font-medium text-white ${COLORS[category]}`}>
      {category}
    </span>
  );
}
