import { Plane, ReceiptText, Shapes, Utensils } from 'lucide-react';
import type { Category } from '../../types';

const STYLES = {
  Food: { Icon: Utensils, color: 'bg-amber-100 text-amber-800' },
  Travel: { Icon: Plane, color: 'bg-sky-100 text-navy-700' },
  Bills: { Icon: ReceiptText, color: 'bg-violet-100 text-violet-800' },
  Other: { Icon: Shapes, color: 'bg-slate-200/70 text-slate-700' },
};

/** Decorative: the category name is always shown as text as well. */
export function CategoryIcon({ category }: { category: Category }) {
  const { Icon, color } = STYLES[category];
  return (
    <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-xl ${color}`}>
      <Icon className="size-5" />
    </span>
  );
}
