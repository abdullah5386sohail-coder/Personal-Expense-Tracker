import type { Page } from '@playwright/test';
import { expect, item, test } from './helpers';

const expectSummary = async (page: Page, income: string, expense: string, balance: string) => {
  await expect(page.locator('dl dd:first-of-type')).toHaveText([income, expense, balance]);
};
const go = (page: Page, name: string) => page.getByRole('navigation').getByRole('link', { name }).click();

test('totals follow every change', async ({ page, account }) => {
  await page.goto('/dashboard');
  await expectSummary(page, 'Rs. 0', 'Rs. 0', 'Rs. 0');
  await expect(page.getByText('No transactions yet')).toBeVisible();

  await account.add({ title: 'Salary', type: 'Income', amount: 5000 });
  await account.add({ title: 'Rent', type: 'Expense', amount: 6200.5, category: 'Bills' });
  await page.reload();
  await expectSummary(page, 'Rs. 5,000', 'Rs. 6,200.50', '-Rs. 1,200.50');

  await go(page, 'Transactions');
  await item(page, 'Rent').getByRole('button', { name: 'Edit Rent' }).click();
  await page.getByLabel('Amount').fill('2000');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(item(page, 'Rent')).toContainText('-Rs. 2,000');
  await go(page, 'Dashboard');
  await expectSummary(page, 'Rs. 5,000', 'Rs. 2,000', 'Rs. 3,000');

  await go(page, 'Transactions');
  await item(page, 'Rent').getByRole('button', { name: 'Delete Rent' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(item(page, 'Rent')).toHaveCount(0);
  await go(page, 'Dashboard');
  await expectSummary(page, 'Rs. 5,000', 'Rs. 0', 'Rs. 5,000');
});

test('adding from the dashboard updates totals and the overview', async ({ page, account }) => {
  void account;
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Add income' }).click();
  const form = page.getByRole('dialog');
  await expect(form.getByLabel('Income')).toBeChecked();
  await form.getByLabel('Title').fill('Bonus');
  await form.getByLabel('Amount').fill('800');
  await form.getByLabel('Category').selectOption('Other');
  await form.getByRole('button', { name: 'Add transaction' }).click();
  await expect(page.getByRole('status')).toHaveText('"Bonus" was added.');
  await expect(item(page, 'Bonus')).toBeVisible();
  await expectSummary(page, 'Rs. 800', 'Rs. 0', 'Rs. 800');
});

test('charts and monthly summary show this month and spending by category', async ({ page, account }) => {
  const now = new Date();
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  await account.add({ type: 'Income', amount: 9000, category: 'Other', date });
  await account.add({ amount: 0.1, date });
  await account.add({ amount: 0.2, date });
  await account.add({ amount: 700, category: 'Bills', date: '2020-01-01' });
  await page.goto('/dashboard');
  const month = now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  await expect(page.getByRole('img', { name: `${month}: Income Rs. 9,000, Expense Rs. 0.30` })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Bills: Expense Rs. 700' })).toBeVisible();
  await expect(page.getByRole('row').filter({ hasText: month })).toHaveText(/Rs. 9,000Rs. 0.30Rs. 8,999.70$/);
  await expect(page.getByRole('img', { name: 'Travel: Expense Rs. 0' })).toBeVisible();
  await page.getByRole('img', { name: 'Bills: Expense Rs. 700' }).hover();
  await expect(page.getByText('Rs. 700', { exact: true }).filter({ visible: true }).first()).toBeVisible();
});

test('overview shows the five newest and filters by category', async ({ page, account }) => {
  for (let day = 1; day <= 6; day++) await account.add({ title: `Day ${day}`, date: `2026-12-0${day}` });
  await account.add({ title: 'Flight', category: 'Travel', date: '2026-01-01' });
  await page.goto('/dashboard');
  await expect(item(page, 'Day')).toHaveCount(5);
  await expect(item(page, 'Day 1')).toHaveCount(0);
  await page.getByRole('button', { name: 'Travel' }).click();
  await expect(item(page, 'Flight')).toBeVisible();
  await expect(item(page, 'Day')).toHaveCount(0);
  await page.getByRole('link', { name: 'View all' }).click();
  await expect(item(page, 'Day')).toHaveCount(6);
});

test('a failed summary shows an error with retry, not wrong numbers', async ({ page, account }) => {
  await account.add();
  await page.route('**/api/dashboard/summary', (route) => route.fulfill({ status: 500, body: 'oops' }));
  await page.goto('/dashboard');
  await expect(page.getByRole('alert')).toContainText('Something went wrong');
  await expect(page.locator('dl')).toHaveCount(0);
  await expect(item(page, 'Groceries')).toBeVisible();
  await page.unroute('**/api/dashboard/summary');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expectSummary(page, 'Rs. 0', 'Rs. 1,500', '-Rs. 1,500');
});
