import type { Transaction } from '../../types';
import { monthlyTotals, spendingByCategory } from '../../utils/report';
import { Panel } from '../common/Panel';
import { BarChart } from './BarChart';

const INCOME = { name: 'Income', color: 'bg-chart-income' };
const EXPENSE = { name: 'Expense', color: 'bg-chart-expense' };

export function Report({ transactions }: { transactions: Transaction[] }) {
  return (
    <Panel title="Report">
      <div className="grid gap-x-10 gap-y-8 p-4 sm:p-5 md:grid-cols-[3fr_2fr]">
        <BarChart
          title="Last 6 months"
          series={[INCOME, EXPENSE]}
          groups={monthlyTotals(transactions).map((m) => ({ label: m.label, name: m.name, values: [m.income, m.expense] }))}
        />
        <BarChart
          title="Total spending by category"
          series={[EXPENSE]}
          groups={spendingByCategory(transactions).map((c) => ({ label: c.category, name: c.category, values: [c.total] }))}
          showValues
        />
      </div>
    </Panel>
  );
}
