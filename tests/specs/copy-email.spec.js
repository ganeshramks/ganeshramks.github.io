// @ts-check
const { test, expect } = require('@playwright/test');
const { PortfolioPage } = require('../pages/PortfolioPage');

test.describe('Copy Email button', () => {
  test('copies the email address to the clipboard and briefly shows a Copied! badge', async ({ page, context }) => {
    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(`${msg.text()} [${msg.location().url}]`);
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    const portfolio = new PortfolioPage(page);
    await portfolio.goto();

    // Bring the Contact section into view.
    await portfolio.scrollToContact();
    await page.waitForTimeout(800); // pause for video clarity

    // Button visible, badge hidden initially.
    await expect(portfolio.copyEmailButton).toBeVisible();
    await expect(portfolio.copyEmailBadge).toBeHidden();

    // Click: email lands on the clipboard and the badge appears.
    await portfolio.clickCopyEmail();
    await expect(portfolio.copyEmailBadge).toBeVisible();
    await expect(portfolio.copyEmailBadge).toHaveText('Copied!');
    expect(await portfolio.getClipboardText()).toBe('www.ganeshram@gmail.com');
    await page.waitForTimeout(800); // pause for video clarity

    // The badge fades away again shortly afterwards.
    await expect(portfolio.copyEmailBadge).toBeHidden({ timeout: 5000 });

    expect(consoleErrors, `Console errors:\n${consoleErrors.join('\n')}`).toEqual([]);
    expect(pageErrors, `Uncaught page errors:\n${pageErrors.join('\n')}`).toEqual([]);
  });
});
