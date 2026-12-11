// @ts-check
const { test, expect } = require('@playwright/test');
const { PortfolioPage } = require('../pages/PortfolioPage');

test.describe('Back to top button', () => {
  test('is hidden at top, appears after scrolling down, and smooth-scrolls back to top on click', async ({ page }) => {
    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(`${msg.text()} [${msg.location().url}]`);
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    const portfolio = new PortfolioPage(page);
    await portfolio.goto();

    // Hidden while the page is at the top.
    await expect(portfolio.backToTopButton).toBeHidden();

    // Smooth-scroll to the bottom; the button should fade in.
    await portfolio.smoothScrollToBottom();
    await page.waitForTimeout(1000); // pause for video clarity
    await expect(portfolio.backToTopButton).toBeVisible();
    await page.waitForTimeout(800); // pause for video clarity

    // Click it; the page should smooth-scroll back to the top.
    await portfolio.clickBackToTop();
    await page.waitForTimeout(1000); // pause for video clarity

    // Back at the top and the button hides again.
    expect(await portfolio.getScrollY()).toBeLessThan(5);
    await expect(portfolio.backToTopButton).toBeHidden();
    await page.waitForTimeout(800); // pause for video clarity

    expect(consoleErrors, `Console errors:\n${consoleErrors.join('\n')}`).toEqual([]);
    expect(pageErrors, `Uncaught page errors:\n${pageErrors.join('\n')}`).toEqual([]);
  });
});
