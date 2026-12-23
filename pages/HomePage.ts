import { Locator, Page } from '@playwright/test';
import { RegisterPage } from './RegisterPage';

export class HomePage {
  private readonly page: Page;

  // Locators
  private readonly myAccountMenu: Locator;
  private readonly registerLink: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.myAccountMenu = page.getByRole('link', { name: /My Account/ }).first();
    this.registerLink = page.getByRole('link', { name: 'Register', exact: true });
  }

  /**
   * Opens the My Account menu
   * @returns Promise<void>
   */
  async clickMyAccount(): Promise<void> {
    await this.myAccountMenu.click();
  }

  /**
   * Opens the customer registration page
   * @returns Promise<RegisterPage>
   */
  async clickRegister(): Promise<RegisterPage> {
    await this.registerLink.click();
    return new RegisterPage(this.page);
  }
}
