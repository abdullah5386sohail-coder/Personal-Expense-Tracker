import { expect, newEmail, PASSWORD, test } from './helpers';

test('private pages require login, then return to the requested page', async ({ page, account }) => {
  await page.goto('/transactions');
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL('/login');
  for (const path of ['/dashboard', '/transactions', '/']) {
    await page.goto(path);
    await expect(page).toHaveURL('/login');
  }

  await page.goto('/transactions');
  await page.getByLabel('Email').fill(account.email);
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('alert')).toHaveText('Incorrect email or password');

  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL('/transactions');
  await expect(page.getByText(account.email)).toBeVisible();
  await page.reload();
  await expect(page.getByText(account.email)).toBeVisible();
});

test('registers a new user, and refuses the same email twice', async ({ page }) => {
  const email = newEmail();
  const fill = async () => {
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
    await page.getByLabel('Confirm password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Register' }).click();
  };
  await page.goto('/login');
  await page.getByRole('link', { name: 'Create an account' }).click();
  await fill();
  await expect(page).toHaveURL('/dashboard');
  await expect(page.getByText(email)).toBeVisible();

  await page.getByRole('button', { name: 'Log out' }).click();
  await page.getByRole('link', { name: 'Create an account' }).click();
  await fill();
  await expect(page.getByRole('alert')).toContainText('already exists');
  await page.getByRole('link', { name: 'Log in' }).click();
  await expect(page).toHaveURL('/login');
});

test('asks for email confirmation when Supabase requires it', async ({ page }) => {
  await page.route('**/api/auth/register', (route) =>
    route.fulfill({
      status: 201,
      json: { success: true, message: '', data: { user: null, session: null, emailConfirmationRequired: true } },
    }),
  );
  await page.goto('/register');
  await page.getByLabel('Email').fill('new@example.com');
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByLabel('Confirm password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Register' }).click();
  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();
});

test('validates both forms without calling the API', async ({ page }) => {
  let calls = 0;
  page.on('request', (r) => (calls += r.url().includes('/api/') ? 1 : 0));

  await page.goto('/login');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByText('Enter your email address.')).toBeVisible();
  await expect(page.getByText('Enter your password.')).toBeVisible();

  await page.goto('/register');
  await page.getByLabel('Email').fill('nope');
  await page.getByLabel('Password', { exact: true }).fill('short');
  await page.getByLabel('Confirm password').fill('different');
  await page.getByRole('button', { name: 'Register' }).click();
  await expect(page.getByText('Enter a valid email address.')).toBeVisible();
  await expect(page.getByText('Use at least 8 characters.')).toBeVisible();
  await expect(page.getByText('The passwords do not match.')).toBeVisible();
  expect(calls).toBe(0);
});

test('returns to login when the server no longer accepts the session', async ({ page, account, request }) => {
  await page.goto('/dashboard');
  await expect(page.getByText('Total Income')).toBeVisible();
  await request.post('http://localhost:4010/api/auth/logout', { headers: { Authorization: `Bearer ${account.token}` } });
  await page.getByRole('link', { name: 'Transactions', exact: true }).click();
  await expect(page).toHaveURL('/login');
});

test('logs out on this device even if the server is unreachable', async ({ page, account }) => {
  await page.goto('/dashboard');
  await expect(page.getByText(account.email)).toBeVisible();
  await page.route(/localhost:401[01]/, (route) => route.abort());
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL('/login');
  await page.reload();
  await expect(page).toHaveURL('/login');
});
