import { Locator, Page } from '@playwright/test';
import { AccountPage } from './AccountPage';

export class RegisterPage {
  private readonly page: Page;

  // Locators
  private readonly heading: Locator;
  private readonly firstName: Locator;
  private readonly lastName: Locator;
  private readonly email: Locator;
  private readonly telephone: Locator;
  private readonly password: Locator;
  private readonly passwordConfirm: Locator;
  private readonly privacyPolicy: Locator;
  private readonly continueButton: Locator;
  private readonly accountCreatedHeading: Locator;
  private readonly successContinueLink: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.heading = page.getByRole('heading', { name: 'Register Account', exact: true });
    this.firstName = page.getByPlaceholder('First Name', { exact: true });
    this.lastName = page.getByPlaceholder('Last Name', { exact: true });
    this.email = page.getByPlaceholder('E-Mail', { exact: true });
    this.telephone = page.getByPlaceholder('Telephone', { exact: true });
    this.password = page.getByPlaceholder('Password', { exact: true });
    this.passwordConfirm = page.getByPlaceholder('Password Confirm', { exact: true });
    this.privacyPolicy = page.getByRole('checkbox');
    this.continueButton = page.getByRole('button', { name: 'Continue', exact: true });
    this.accountCreatedHeading = page.getByRole('heading', {
      name: 'Your Account Has Been Created!',
      exact: true,
    });
    this.successContinueLink = page.getByRole('link', { name: 'Continue', exact: true });
  }

  /**
   * Checks whether the registration page is displayed
   * @returns Promise<boolean>
   */
  async isRegisterPageExists(): Promise<boolean> {
    try {
      return await this.heading.isVisible();
    } catch (error) {
      console.log(`Error checking registration page: ${error}`);
      return false;
    }
  }

  /**
   * Completes and submits customer registration
   * @param firstName - Customer first name
   * @param lastName - Customer last name
   * @param email - Unique customer email
   * @param telephone - Customer telephone
   * @param password - Customer password
   * @returns Promise<void>
   */
  async completeRegistration(
    firstName: string,
    lastName: string,
    email: string,
    telephone: string,
    password: string,
  ): Promise<void> {
    await this.firstName.fill(firstName);
    await this.lastName.fill(lastName);
    await this.email.fill(email);
    await this.telephone.fill(telephone);
    await this.password.fill(password);
    await this.passwordConfirm.fill(password);
    await this.privacyPolicy.check();
    await this.continueButton.click();
  }

  /**
   * Checks whether the account-created confirmation is displayed
   * @returns Promise<boolean>
   */
  async isAccountCreatedExists(): Promise<boolean> {
    try {
      return await this.accountCreatedHeading.isVisible();
    } catch (error) {
      console.log(`Error checking account-created confirmation: ${error}`);
      return false;
    }
  }

  /**
   * Continues to the customer's account dashboard
   * @returns Promise<AccountPage>
   */
  async clickContinue(): Promise<AccountPage> {
    await this.successContinueLink.click();
    return new AccountPage(this.page);
  }
}
