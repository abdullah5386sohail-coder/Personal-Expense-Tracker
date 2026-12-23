import { expect, item, test } from './helpers';

test('adds a transaction', async ({ page, account }) => {
  void account;
  await page.goto('/transactions');
  await expect(page.getByText('No transactions yet')).toBeVisible();
  await page.getByRole('button', { name: 'Add transaction' }).click();
  const form = page.getByRole('dialog', { name: 'Add transaction' });
  await form.getByLabel('Income').check();
  await form.getByLabel('Title').fill('Salary');
  await form.getByLabel('Amount').fill('1,50,000.50');
  await form.getByLabel('Category').selectOption('Other');
  await form.getByLabel('Date').fill('2026-12-01');
  await form.getByRole('button', { name: 'Add transaction' }).click();
  await expect(form).toBeHidden();
  await expect(page.getByRole('status')).toHaveText('"Salary" was added.');
  const row = item(page, 'Salary');
  for (const text of ['+Rs. 150,000.50', 'Other', '1 Dec 2026', 'Income']) await expect(row).toContainText(text);
  await page.reload();
  await expect(item(page, 'Salary')).toBeVisible();
});

test('shows validation messages and sends nothing invalid', async ({ page, account }) => {
  void account;
  let posts = 0;
  page.on('request', (r) => (posts += r.method() === 'POST' ? 1 : 0));
  await page.goto('/transactions');
  await page.getByRole('button', { name: 'Add transaction' }).click();
  const form = page.getByRole('dialog');
  const submit = form.getByRole('button', { name: 'Add transaction' });
  await form.getByLabel('Title').fill('   ');
  await form.getByLabel('Date').fill('');
  await submit.click();
  for (const message of [
    'Enter a title.',
    'Enter an amount.',
    'Select a category.',
    'Enter a valid date.',
    'Select Income or Expense.',
  ]) {
    await expect(form.getByText(message)).toBeVisible();
  }
  for (const [value, message] of [
    ['0', 'Amount must be greater than 0.'],
    ['-5', 'Enter a positive number'],
    ['abc', 'Enter a positive number'],
    ['1.234', 'Enter a positive number'],
    ['1,5', 'Enter a positive number'],
    ['9999999999999', 'This amount is too large.'],
  ] as const) {
    await form.getByLabel('Amount').fill(value);
    await submit.click();
    await expect(form.getByText(message)).toBeVisible();
  }
  expect(posts).toBe(0);
  await page.keyboard.press('Escape');
  await expect(form).toBeHidden();
});

test('edits a transaction in a pre-filled form', async ({ page, account }) => {
  await account.add({ title: 'Bus', amount: 99.5, category: 'Travel' });
  await page.goto('/transactions');
  await item(page, 'Bus').getByRole('button', { name: 'Edit Bus' }).click();
  const form = page.getByRole('dialog', { name: 'Edit transaction' });
  await expect(form.getByLabel('Title')).toHaveValue('Bus');
  await expect(form.getByLabel('Amount')).toHaveValue('99.5');
  await expect(form.getByLabel('Category')).toHaveValue('Travel');
  await expect(form.getByLabel('Date')).toHaveValue('2026-12-20');
  await expect(form.getByLabel('Expense')).toBeChecked();

  await form.getByLabel('Title').fill('');
  await form.getByRole('button', { name: 'Save changes' }).click();
  await expect(form.getByText('Enter a title.')).toBeVisible();

  await form.getByLabel('Title').fill('Train');
  await form.getByLabel('Amount').fill('250');
  await form.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('status')).toHaveText('"Train" was updated.');
  await expect(item(page, 'Train')).toContainText('-Rs. 250');
  await expect(item(page, 'Bus')).toHaveCount(0);
});

test('deletes only after confirmation', async ({ page, account }) => {
  await account.add();
  let deletes = 0;
  page.on('request', (r) => (deletes += r.method() === 'DELETE' ? 1 : 0));
  await page.goto('/transactions');
  const remove = item(page, 'Groceries').getByRole('button', { name: 'Delete Groceries' });
  await remove.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
  await expect(item(page, 'Groceries')).toBeVisible();
  await expect(remove).toBeFocused();
  expect(deletes).toBe(0);

  await remove.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('status')).toHaveText('"Groceries" was deleted.');
  await expect(page.getByText('No transactions yet')).toBeVisible();
  expect(deletes).toBe(1);
});

test('filters by category through the API', async ({ page, account }) => {
  for (const category of ['Food', 'Travel', 'Bills']) await account.add({ category, title: `My ${category}` });
  await page.goto('/transactions');
  await expect(item(page, 'My ')).toHaveCount(3);
  for (const category of ['Food', 'Travel', 'Bills']) {
    await page.getByRole('button', { name: category, exact: true }).click();
    await expect(item(page, 'My ')).toHaveCount(1);
    await expect(item(page, `My ${category}`)).toBeVisible();
  }
  await page.getByRole('button', { name: 'Other', exact: true }).click();
  await expect(page.getByText('No Other transactions')).toBeVisible();
  await page.getByRole('button', { name: 'All Categories' }).click();
  await expect(item(page, 'My ')).toHaveCount(3);
});

test('searches by title, within the chosen category', async ({ page, account }) => {
  for (const [title, category] of [['Bus to Lahore', 'Travel'], ['Bus pass', 'Bills'], ['Lunch', 'Food']]) {
    await account.add({ title, category });
  }
  await page.goto('/transactions');
  await page.getByLabel('Search by title').fill(' BUS ');
  await expect(item(page, 'Bus')).toHaveCount(2);
  await expect(item(page, 'Lunch')).toHaveCount(0);
  await page.getByRole('button', { name: 'Travel', exact: true }).click();
  await expect(item(page, 'Bus')).toHaveCount(1);
  await page.getByLabel('Search by title').fill('pizza');
  await expect(page.getByText('Nothing matches "pizza"')).toBeVisible();
});

test('shows only the user own transactions', async ({ page, account, request }) => {
  void account;
  const res = await request.post('http://localhost:4011/auth/v1/signup', {
    data: { email: `other-${Date.now()}-${Math.random()}@example.com`, password: 'x' },
  });
  const created = await request.post('http://localhost:4010/api/transactions', {
    headers: { Authorization: `Bearer ${(await res.json()).access_token}` },
    data: { title: 'Private', amount: 1, category: 'Food', date: '2026-01-01', type: 'Expense' },
  });
  expect(created.status()).toBe(201);
  await page.goto('/transactions');
  await expect(page.getByText('No transactions yet')).toBeVisible();
});

test('shows loading, a friendly error, and recovers on retry', async ({ page, account }) => {
  await account.add();
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/api/transactions?*', async (route) => {
    await held;
    await route.abort();
  });
  await page.goto('/transactions');
  await expect(page.getByText('Loading...')).toBeVisible();
  release();
  await expect(page.getByRole('alert')).toContainText("We couldn't reach the server.");
  await page.unroute('**/api/transactions?*');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(item(page, 'Groceries')).toBeVisible();
});

test('keeps the dialog and its values when saving or deleting fails', async ({ page, account }) => {
  await account.add();
  await page.goto('/transactions');
  await page.route('**/api/transactions/*', (route) =>
    route.fulfill({ status: 500, json: { success: false, message: 'Something went wrong. Please try again.', errors: [] } }),
  );
  const dialog = page.getByRole('dialog');
  await item(page, 'Groceries').getByRole('button', { name: 'Edit Groceries' }).click();
  await dialog.getByLabel('Title').fill('Changed');
  await dialog.getByRole('button', { name: 'Save changes' }).click();
  await expect(dialog.getByRole('alert')).toContainText('Something went wrong');
  await expect(dialog.getByLabel('Title')).toHaveValue('Changed');
  await dialog.getByRole('button', { name: 'Cancel' }).click();

  await item(page, 'Groceries').getByRole('button', { name: 'Delete Groceries' }).click();
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(dialog.getByRole('alert')).toContainText('Something went wrong');
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(item(page, 'Groceries')).toBeVisible();
});
