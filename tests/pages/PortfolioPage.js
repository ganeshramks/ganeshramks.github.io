// @ts-check
/**
 * Page Object Model for the portfolio home page (index.html).
 *
 * Encapsulates navigation, smooth-scrolling helpers, modal open/close
 * helpers, and key locators so specs stay readable and resilient.
 */
class PortfolioPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Key locators
    this.backToTopButton = page.locator('#back-to-top');
    this.projectCards = page.locator('.card');
    this.entrochefCard = page.locator('#entrochef');
    this.entrochefModal = page.locator('#entrochef-modal');
    this.entrochefModalClose = this.entrochefModal.locator('button.close');
  }

  /** Navigate to the home page and wait until it has fully loaded. */
  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('load');
  }

  /** Smoothly scroll to the very bottom of the page. */
  async smoothScrollToBottom() {
    await this.page.evaluate(() => {
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    });
  }

  /** Smoothly scroll back to the top of the page. */
  async smoothScrollToTop() {
    await this.page.evaluate(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /** Smoothly scroll down by a given number of pixels. */
  async smoothScrollBy(pixels) {
    await this.page.evaluate((y) => {
      window.scrollBy({ top: y, behavior: 'smooth' });
    }, pixels);
  }

  /** Open the Entrochef project modal by clicking its card. */
  async openEntrochefModal() {
    await this.entrochefCard.click();
    await this.entrochefModal.waitFor({ state: 'visible' });
  }

  /** Close the Entrochef project modal via its header close button. */
  async closeEntrochefModal() {
    await this.entrochefModalClose.click();
    await this.entrochefModal.waitFor({ state: 'hidden' });
  }

  /** Click the floating back-to-top button. */
  async clickBackToTop() {
    await this.backToTopButton.click();
  }

  /** Current vertical scroll position in pixels. */
  async getScrollY() {
    return this.page.evaluate(() => window.scrollY);
  }
}

module.exports = { PortfolioPage };
