# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\user-registration.spec.ts >> Successful customer registration @master @sanity @regression @web
- Location: tests\web\user-registration.spec.ts:18:1

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost/opencart/upload/
Call log:
  - navigating to "http://localhost/opencart/upload/", waiting until "load"

```

# Test source

```ts
  1  | import { test as base } from '@playwright/test';
  2  | import dotenv from 'dotenv';
  3  | import { HomePage } from '../pages/HomePage';
  4  | import { RegisterPage } from '../pages/RegisterPage';
  5  | import { AccountPage } from '../pages/AccountPage';
  6  | 
  7  | dotenv.config();
  8  | 
  9  | const APP_URL = process.env.WEB_APP_URL || 'http://localhost/opencart/upload/';
  10 | 
  11 | type PageFixtures = {
  12 |   homePage: HomePage;
  13 |   registerPage: RegisterPage;
  14 |   accountPage: AccountPage;
  15 | };
  16 | 
  17 | export const test = base.extend<PageFixtures>({
  18 |   homePage: async ({ page }, use) => {
> 19 |     await page.goto(APP_URL);
     |                ^ Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost/opencart/upload/
  20 |     await use(new HomePage(page));
  21 |   },
  22 |   registerPage: async ({ page }, use) => {
  23 |     await use(new RegisterPage(page));
  24 |   },
  25 |   accountPage: async ({ page }, use) => {
  26 |     await use(new AccountPage(page));
  27 |   },
  28 | });
  29 | 
  30 | test.afterEach(async ({ page, context }) => {
  31 |   if (!page.isClosed()) {
  32 |     await page.close();
  33 |   }
  34 |   if (context.browser()) {
  35 |     await context.close();
  36 |   }
  37 | });
  38 | 
  39 | export { expect } from '@playwright/test';
  40 | 
```