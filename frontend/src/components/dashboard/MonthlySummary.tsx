import type { Transaction } from '../../types';
import { formatPKR } from '../../utils/format';
import { monthlyTotals } from '../../utils/report';
import { Panel } from '../common/Panel';

const CELL = 'px-3 py-3 whitespace-nowrap tabular-nums sm:px-5';

/** Income, expenses and balance of each of the last six months, newest first. */
export function MonthlySummary({ transactions }: { transactions: Transaction[] }) {
  return (
    <Panel title="Monthly Summary">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-line text-muted">
            <tr>
              <th scope="col" className={`${CELL} text-left font-medium`}>Month</th>
              <th scope="col" className={`${CELL} text-right font-medium`}>Income</th>
              <th scope="col" className={`${CELL} text-right font-medium`}>Expenses</th>
              <th scope="col" className={`${CELL} text-right font-medium`}>Balance</th>
            </tr>
          </thead>
          <tbody>
            {monthlyTotals(transactions)
              .reverse()
              .map(({ name, label, income, expense, balance }) => (
                <tr key={name} className="even:bg-white/[0.03]">
                  <th scope="row" className={`${CELL} text-left font-medium`}>
                    <span className="sm:hidden">{label}</span>
                    <span className="max-sm:hidden">{name}</span>
                  </th>
                  <td className={`${CELL} text-right text-income`}>{formatPKR(income)}</td>
                  <td className={`${CELL} text-right text-expense`}>{formatPKR(expense)}</td>
                  <td className={`${CELL} text-right font-medium`}>{formatPKR(balance)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
