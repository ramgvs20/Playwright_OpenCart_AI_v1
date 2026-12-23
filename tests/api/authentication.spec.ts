import { expect, test } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';

dotenv.config({ override: true });

test.describe('FakeStore Authentication API Tests', () => {
  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  const VALID_USERNAME = process.env.USERNAME;
  const VALID_PASSWORD = process.env.PASSWORD;

  test('POST - Login with valid credentials @master @sanity @api', async ({ request }) => {
    expect(VALID_USERNAME, 'USERNAME must be configured for FakeStore login').toBeTruthy();
    expect(VALID_PASSWORD, 'PASSWORD must be configured for FakeStore login').toBeTruthy();

    const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      data: { username: VALID_USERNAME, password: VALID_PASSWORD },
    });

    expect(response.status(), 'valid login should return status 201').toBe(201);
    const body = await response.json();
    expect(typeof body.token, 'login response should contain a token string').toBe('string');
    expect(body.token.length, 'login token should not be empty').toBeGreaterThan(0);
  });

  test('POST - Login with invalid credentials @master @regression @api', async ({ request }) => {
    const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      data: { username: 'invalid-user', password: 'invalid-password' },
    });

    expect(response.status(), 'invalid login should return status 401').toBe(401);
    const errorMessage = await response.text();
    expect(errorMessage, 'login failure should explain why authentication failed').toBe(
      'username or password is incorrect',
    );
  });
});
