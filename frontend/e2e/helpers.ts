import { test as base, expect, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';

export const API = 'http://localhost:4010';
export const PASSWORD = 'correct-horse-battery';
export const newEmail = () => `${randomUUID()}@example.com`;

const groceries = { title: 'Groceries', amount: 1500, category: 'Food', date: '2026-12-20', type: 'Expense' };

interface Account {
  email: string;
  token: string;
  /** Adds a transaction through the API. */
  add: (overrides?: Partial<typeof groceries>) => Promise<void>;
}

/**
 * `account` is a new user already logged in on `page`. It signs up at the Supabase stand-in
 * directly, because the backend limits register/login attempts per IP.
 * Every test also fails on an uncaught page error or an unexpected console error.
 */
export const test = base.extend<{ account: Account; consoleErrors: string[] }>({
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        // The browser itself logs failed requests; tests cause those on purpose.
        if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) errors.push(message.text());
      });
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
  account: async ({ page, request }, use) => {
    const email = newEmail();
    const response = await request.post('http://localhost:4011/auth/v1/signup', { data: { email, password: PASSWORD } });
    const session = await response.json();
    await page.addInitScript((value) => {
      if (!sessionStorage.getItem('seeded')) localStorage.setItem('gutech-auth', value);
      sessionStorage.setItem('seeded', '1'); // so that logging out is not undone by a reload
    }, JSON.stringify(session));
    await use({
      email,
      token: session.access_token,
      add: async (overrides) => {
        const res = await request.post(`${API}/api/transactions`, {
          data: { ...groceries, ...overrides },
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        expect(res.status()).toBe(201);
      },
    });
  },
});

/** The visible row (desktop) or card (mobile) with this title. */
export const item = (page: Page, title: string) =>
  page.locator('tbody tr, main li').filter({ hasText: title, visible: true });

export { expect };
