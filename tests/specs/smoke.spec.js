// @ts-check
const { test, expect } = require('@playwright/test');
const { PortfolioPage } = require('../pages/PortfolioPage');

test.describe('Smoke', () => {
  test('home page loads cleanly and the Entrochef project modal opens and closes', async ({ page }) => {
    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(`${msg.text()} [${msg.location().url}]`);
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    const portfolio = new PortfolioPage(page);
    await portfolio.goto();

    await expect(page).toHaveTitle(/Ganesh Ram/);
    await expect(portfolio.entrochefCard).toBeVisible();

    // Open the project modal.
    await portfolio.openEntrochefModal();
    await expect(portfolio.entrochefModal).toBeVisible();

    // Close the project modal.
    await portfolio.closeEntrochefModal();
    await expect(portfolio.entrochefModal).toBeHidden();

    expect(consoleErrors, `Console errors on load:\n${consoleErrors.join('\n')}`).toEqual([]);
    expect(pageErrors, `Uncaught page errors on load:\n${pageErrors.join('\n')}`).toEqual([]);
  });
});
