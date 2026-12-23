import { List, Minus, Plus } from 'lucide-react';
import { Link } from 'react-router';
import type { TransactionType } from '../../types';
import { Panel } from '../common/Panel';

const TILE =
  'flex min-h-14 items-center gap-2 rounded-lg bg-raised px-2 sm:gap-3 sm:px-3 text-left text-sm font-medium transition-colors hover:bg-field';
const CIRCLE = 'grid size-9 shrink-0 place-items-center rounded-full text-white';

export function QuickAccess({ onAdd }: { onAdd: (type: TransactionType) => void }) {
  return (
    <Panel title="Quick Access">
      <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 sm:p-5">
        <button type="button" className={TILE} onClick={() => onAdd('Income')}>
          <span className={`${CIRCLE} bg-teal`}>
            <Plus aria-hidden className="size-5" />
          </span>
          Add income
        </button>
        <button type="button" className={TILE} onClick={() => onAdd('Expense')}>
          <span className={`${CIRCLE} bg-magenta`}>
            <Minus aria-hidden className="size-5" />
          </span>
          Add expense
        </button>
        <Link to="/transactions" className={`${TILE} max-sm:col-span-2`}>
          <span className={`${CIRCLE} bg-indigo`}>
            <List aria-hidden className="size-5" />
          </span>
          All transactions
        </Link>
      </div>
    </Panel>
  );
}
