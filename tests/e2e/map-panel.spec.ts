import { expect, test } from '@playwright/test';

// The temporary panel generated from the MIDI map: every Clean param can be set and the Virtual Pedal decodes it.

test('dragging Sensitivity changes the Virtual Pedal decoded Sensitivity and log', async ({ page }) => {
  await page.goto('/');
  const knob = page.getByRole('region', { name: 'Editor' }).getByRole('slider', { name: 'Sensitivity' });
  const pedal = page.getByRole('region', { name: 'Virtual Pedal' });
  const log = pedal.getByRole('log');

  await expect(pedal.getByLabel('Sensitivity')).toHaveText('77');
  await expect(log.getByRole('listitem')).toHaveCount(0);

  const box = (await knob.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 60, { steps: 6 });
  await page.mouse.up();

  const sent = await knob.getAttribute('aria-valuenow');
  expect(Number(sent)).toBeGreaterThan(77);
  await expect(pedal.getByLabel('Sensitivity')).toHaveText(sent!);
  await expect(log.getByRole('listitem').last()).toHaveText(`CC 15 = ${sent} → Sensitivity`);
});

test('toggles, Hidden Options and footswitches are decoded by name', async ({ page }) => {
  await page.goto('/');
  const editor = page.getByRole('region', { name: 'Editor' });
  const hidden = editor.getByRole('region', { name: 'Hidden Options' });
  const pedal = page.getByRole('region', { name: 'Virtual Pedal' });
  const last = pedal.getByRole('log').getByRole('listitem').last();

  await editor.getByRole('group', { name: 'Mode' }).getByRole('radio', { name: 'Shifty' }).check();
  await expect(last).toHaveText('CC 22 = 1 → Mode → Shifty');
  await expect(pedal.getByLabel('Mode')).toHaveText('Shifty');

  await hidden.getByRole('group', { name: 'Shifty Response' }).getByRole('radio', { name: 'Envelope' }).check();
  await expect(last).toHaveText('CC 32 = 3 → Shifty Response → Envelope');
  await hidden.getByRole('group', { name: 'Envelope Type' }).getByRole('radio', { name: 'Combo' }).check();
  await expect(last).toHaveText('CC 31 = 2 → Envelope Type → Combo');
  await hidden.getByRole('group', { name: 'Spread Routing' }).getByRole('radio', { name: 'Volume' }).check();
  await expect(last).toHaveText('CC 33 = 3 → Spread Routing → Volume');

  await editor.getByRole('button', { name: 'Bypass' }).click();
  await expect(last).toHaveText('CC 102 = 0 → Bypass → Off');
  await expect(pedal.getByLabel('Bypass LED')).toHaveText('Off');
  await editor.getByRole('button', { name: 'Swell', exact: true }).click();
  await expect(last).toHaveText('CC 103 = 127 → Swell → On');
  await expect(pedal.getByLabel('Swell LED')).toHaveText('On');
});

test('EQ double-click resets to its noon detent', async ({ page }) => {
  await page.goto('/');
  const eq = page.getByRole('region', { name: 'Editor' }).getByRole('slider', { name: 'EQ', exact: true });
  const last = page.getByRole('region', { name: 'Virtual Pedal' }).getByRole('log').getByRole('listitem').last();

  for (let i = 0; i < 5; i++) await eq.press('ArrowDown');
  await expect(eq).toHaveAttribute('aria-valuenow', '59');
  await eq.dblclick();
  await expect(eq).toHaveAttribute('aria-valuenow', '64');
  await expect(last).toHaveText('CC 18 = 64 → EQ');
});

test('Performance Controls send live: Dynamics Max while held, Ramping and Expression', async ({ page }) => {
  await page.goto('/');
  const performance = page.getByRole('region', { name: 'Performance' });
  const last = page.getByRole('region', { name: 'Virtual Pedal' }).getByRole('log').getByRole('listitem').last();

  const dynamicsMax = performance.getByRole('button', { name: 'Dynamics Max' });
  const box = (await dynamicsMax.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect(last).toHaveText('CC 106 = 127 → Dynamics Max → On');
  await page.mouse.up();
  await expect(last).toHaveText('CC 106 = 0 → Dynamics Max → Off');

  await performance.getByRole('button', { name: /Ramping/ }).click();
  await expect(last).toHaveText('CC 52 = 127 → Ramping → On');

  await performance.getByRole('slider', { name: 'Expression' }).fill('90');
  await expect(last).toHaveText('CC 100 = 90 → Expression');
  await expect(performance.getByText('90', { exact: true })).toBeVisible();
});
