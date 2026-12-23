# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\user-registration.spec.ts >> Successful customer registration @master @sanity @regression @web
- Location: tests\web\user-registration.spec.ts:18:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Target page, context or browser has been closed
Call log:
  - waiting for locator('#top-links a[title="My Account"], #top-links .dropdown-toggle').first()

```

# Test source

```ts
  1  | import { Page, Locator } from '@playwright/test';
  2  | import { RegisterPage } from './RegisterPage';
  3  | 
  4  | export class HomePage {
  5  |   private readonly page: Page;
  6  | 
  7  |   // Locators
  8  |   private readonly myAccountMenu: Locator;
  9  |   private readonly registerLink: Locator;
  10 | 
  11 |   constructor(page: Page) {
  12 |     this.page = page;
  13 | 
  14 |     // Initialize locators with CSS selectors
  15 |     this.myAccountMenu = page.locator('#top-links a[title="My Account"], #top-links .dropdown-toggle');
  16 |     this.registerLink = page.getByRole('link', { name: 'Register', exact: true });
  17 |   }
  18 | 
  19 |   /**
  20 |    * Opens the My Account menu
  21 |    */
  22 |   async clickMyAccount(): Promise<void> {
> 23 |     await this.myAccountMenu.first().click();
     |                                      ^ Error: locator.click: Target page, context or browser has been closed
  24 |   }
  25 | 
  26 |   /**
  27 |    * Opens the customer registration page
  28 |    * @returns Promise<RegisterPage>
  29 |    */
  30 |   async clickRegister(): Promise<RegisterPage> {
  31 |     await this.registerLink.first().click();
  32 |     return new RegisterPage(this.page);
  33 |   }
  34 | }
  35 | 
```