import { test, expect } from '@playwright/test';

test.describe('Testing Playground', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('page loads with correct header', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Testing Playground');
  });

  test('header badge shows stage 5 complete', async ({ page }) => {
    await expect(page.locator('header').getByText('Stage 1 + 2 + 3 + 4 + 5 complete')).toBeVisible();
  });

  test('default greeting when no name entered', async ({ page }) => {
    const demo = page.getByTestId('demo-stage-3');
    await demo.getByRole('button').click();
    await expect(demo.getByTestId('demo-result')).toHaveText('Hello! Welcome to the app.');
  });

  test('named greeting when name is entered', async ({ page }) => {
    const demo = page.getByTestId('demo-stage-3');
    await demo.getByPlaceholder('Enter a name (or leave empty)').fill('Lawrence');
    await demo.getByRole('button').click();
    await expect(demo.getByTestId('demo-result')).toHaveText('Hello, Lawrence! Welcome to the app.');
  });

  test('enter key submits the form', async ({ page }) => {
    const demo = page.getByTestId('demo-stage-3');
    await demo.getByPlaceholder('Enter a name (or leave empty)').fill('Lawrence');
    await demo.getByPlaceholder('Enter a name (or leave empty)').press('Enter');
    await expect(demo.getByTestId('demo-result')).toHaveText('Hello, Lawrence! Welcome to the app.');
  });
});
