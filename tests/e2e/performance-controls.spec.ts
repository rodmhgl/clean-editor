import { expect, test } from '@playwright/test';

test('Ramping sends CC 52 and Expression sends CC 100', async ({ page }) => {
  await page.goto('/');
  const performance = page.getByRole('region', { name: 'Performance' });
  const log = page.getByRole('region', { name: 'Virtual Pedal' }).getByRole('log');

  await performance.getByRole('button', { name: /Ramping/ }).click();
  await expect(log.getByRole('listitem').last()).toHaveText('CC 52 = 127 → Ramping');

  await performance.getByRole('slider', { name: 'Expression' }).fill('90');
  await expect(log.getByRole('listitem').last()).toHaveText('CC 100 = 90 → Expression');
  await expect(performance.getByText('90', { exact: true })).toBeVisible();
});
