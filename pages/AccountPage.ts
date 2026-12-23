import { Locator, Page } from '@playwright/test';

export class AccountPage {
  private readonly page: Page;

  // Locators
  private readonly heading: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.heading = page.locator('#content').getByRole('heading', {
      name: 'My Account',
      exact: true,
    });
  }

  /**
   * Checks whether the account dashboard is displayed
   * @returns Promise<boolean>
   */
  async isMyAccountPageExists(): Promise<boolean> {
    try {
      return await this.heading.isVisible();
    } catch (error) {
      console.log(`Error checking My Account page: ${error}`);
      return false;
    }
  }
}
