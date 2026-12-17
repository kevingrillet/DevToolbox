import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
async function scanSeriousA11yViolations(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  return results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
}

test('Keep Awake', async ({ page }) => {
  await page.context().grantPermissions(['screen-wake-lock']);
  await page.goto('/#/keep-awake');
  await page.getByRole('button', { name: 'Démarrer' }).click();
  await expect(page.getByText('Maintien en éveil actif')).toBeVisible();
  expect(await scanSeriousA11yViolations(page)).toEqual([]);
  await page.getByRole('button', { name: 'Arrêter' }).click();
  await expect(page.getByText('Prêt à démarrer')).toBeVisible();
});
