# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\user-registration.spec.ts >> Successful customer registration @master @sanity @regression @web
- Location: tests\web\user-registration.spec.ts:17:1

# Error details

```
Error: expect(received).toBeTruthy()

Received: false
```

# Test source

```ts
  1  | /**
  2  |  * Test Case: Successful OpenCart customer registration
  3  |  *
  4  |  * Tags: @master @sanity @regression @web
  5  |  *
  6  |  * Steps:
  7  |  * 1) Open My Account and navigate to Register
  8  |  * 2) Verify the registration page
  9  |  * 3) Generate unique customer data and submit registration
  10 |  * 4) Verify account-created confirmation
  11 |  * 5) Verify the new account dashboard
  12 |  */
  13 | 
  14 | import { test, expect } from '../../fixtures/pageFixtures';
  15 | import { RandomDataUtil } from '../../utils/dataGenerator';
  16 | 
  17 | test('Successful customer registration @master @sanity @regression @web', async ({
  18 |   homePage,
  19 | }) => {
  20 |   const firstName = RandomDataUtil.getFirstName();
  21 |   const lastName = RandomDataUtil.getLastName();
  22 |   const email = `qa.${Date.now()}.${RandomDataUtil.getEmail()}`;
  23 |   const telephone = RandomDataUtil.getPhoneNumber();
  24 |   const password = RandomDataUtil.getPassword(12);
  25 | 
  26 |   const registerPage = await test.step('1) Navigate to My Account → Register', async () => {
  27 |     await homePage.clickMyAccount();
  28 |     return homePage.clickRegister();
  29 |   });
  30 | 
  31 |   await test.step('2) Verify the registration page is displayed', async () => {
> 32 |     expect(await registerPage.isRegisterPageExists()).toBeTruthy();
     |                                                       ^ Error: expect(received).toBeTruthy()
  33 |   });
  34 | 
  35 |   await test.step('3) Complete and submit the registration form', async () => {
  36 |     await registerPage.completeRegistration(firstName, lastName, email, telephone, password);
  37 |   });
  38 | 
  39 |   await test.step('4) Verify the account-created confirmation', async () => {
  40 |     expect(await registerPage.isAccountCreatedExists()).toBeTruthy();
  41 |   });
  42 | 
  43 |   await test.step('5) Verify the account is available through account navigation', async () => {
  44 |     const accountPage = await registerPage.clickContinue();
  45 |     expect(await accountPage.isMyAccountPageExists()).toBeTruthy();
  46 |   });
  47 | 
  48 |   console.log('✅ Customer registration completed successfully!');
  49 | });
  50 | 
```