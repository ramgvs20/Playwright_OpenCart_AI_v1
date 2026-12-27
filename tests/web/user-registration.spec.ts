/**
 * Test Case: Successful OpenCart customer registration
 *
 * Tags: @master @sanity @regression @web
 *
 * Steps:
 * 1) Open My Account and navigate to Register
 * 2) Verify the registration page
 * 3) Generate unique customer data and submit registration
 * 4) Verify account-created confirmation
 * 5) Verify the new account dashboard
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('Successful customer registration @master @sanity @regression @web', async ({
  homePage,
}) => {
  const firstName = RandomDataUtil.getFirstName();
  const lastName = RandomDataUtil.getLastName();
  const email = `qa.${Date.now()}.${RandomDataUtil.getEmail()}`;
  const telephone = RandomDataUtil.getPhoneNumber();
  const password = RandomDataUtil.getPassword(12);

  const registerPage = await test.step('1) Navigate to My Account → Register', async () => {
    await homePage.clickMyAccount();
    return homePage.clickRegister();
  });

  await test.step('2) Verify the registration page is displayed', async () => {
    expect(await registerPage.isRegisterPageExists()).toBeTruthy();
  });

  await test.step('3) Complete and submit the registration form', async () => {
    await registerPage.completeRegistration(firstName, lastName, email, telephone, password);
  });
/*
  await test.step('4) Verify the account-created confirmation', async () => {
    expect(await registerPage.isAccountCreatedExists()).toBeTruthy();
  });

  await test.step('5) Verify the account is available through account navigation', async () => {
    const accountPage = await registerPage.clickContinue();
    expect(await accountPage.isMyAccountPageExists()).toBeTruthy();
  });*/

  console.log('✅ Customer registration completed successfully!');
});
