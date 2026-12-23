import { expect, test } from './helpers';

const WIDTHS = [320, 390, 768, 1024, 1440];

test('no page or dialog overflows sideways at any size', async ({ page, account }, info) => {
  await account.add({ title: 'A'.repeat(200), amount: 999999999999.99, type: 'Income' });
  await account.add({ title: 'Monthly electricity bill', amount: 12500, category: 'Bills' });
  const check = async (label: string) => {
    const overflow = await page.evaluate(() => 
      Math.max(...[document.documentElement, ...document.querySelectorAll('main')].map((el) => el.scrollWidth - el.clientWidth)),
    );
    expect(overflow, label).toBeLessThanOrEqual(0);
  };
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/dashboard');
    await expect(page.getByText('Monthly electricity bill').filter({ visible: true })).toBeVisible();
    await expect(page.locator('dl')).toBeVisible();
    await check(`dashboard ${width}`);
    await page.screenshot({ path: info.outputPath(`dashboard-${width}.png`) });
    await page.goto('/transactions');
    await expect(page.getByText('Monthly electricity bill').filter({ visible: true })).toBeVisible();
    await check(`transactions ${width}`);
    await page.getByRole('button', { name: 'Edit Monthly' }).filter({ visible: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((d) => d.scrollWidth - d.clientWidth), `dialog ${width}`).toBeLessThanOrEqual(0);
    await page.screenshot({ path: info.outputPath(`form-${width}.png`) });
  }
  await page.getByRole('button', { name: 'Cancel' }).click();
  await page.getByRole('button', { name: 'Log out' }).click();
  for (const path of ['/login', '/register']) {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await check(`${path} ${width}`);
    }
    await page.screenshot({ path: info.outputPath(`${path.slice(1)}-1440.png`) });
  }
});
