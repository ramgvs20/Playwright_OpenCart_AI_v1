import { expect, test } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import path from 'path';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';

dotenv.config();

test.describe('FakeStore Users API Tests', () => {
  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  const USER_ID = Number(process.env.USER_ID ?? 1);
  const LIMIT = Number(process.env.LIMIT ?? 3);

  test('GET - All users @master @sanity @api', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);
    expect(response.status(), 'all users request should succeed').toBe(200);
    const users = await response.json();
    expect(Array.isArray(users), 'users response should be an array').toBeTruthy();
    expect(users.length, 'users response should not be empty').toBeGreaterThan(0);
  });

  test('GET - User by ID @master @sanity @api', async ({ request }) => {
    const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), 'user lookup should succeed').toBe(200);
    const user = await response.json();
    expect(user.id, 'returned user id should match the requested id').toBe(USER_ID);
  });

  test('GET - Users with limit @master @regression @api', async ({ request }) => {
    const route = Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(LIMIT));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), 'limited users request should succeed').toBe(200);
    const users = await response.json();
    expect(Array.isArray(users), 'limited users response should be an array').toBeTruthy();
    expect(users.length, 'response count should match requested limit').toBe(LIMIT);
  });

  for (const order of ['asc', 'desc'] as const) {
    test(`GET - Users sorted ${order} @master @regression @api`, async ({ request }) => {
      const route = Routes.GET_USERS_SORTED.replace('{order}', order);
      const response = await request.get(`${BASE_URL}${route}`);
      expect(response.status(), `user ${order} sort request should succeed`).toBe(200);
      const users = await response.json();
      const ids = users.map((user: { id: number }) => user.id);
      const sortedIds = [...ids].sort((a: number, b: number) => (order === 'asc' ? a - b : b - a));
      expect(ids, `user ids should be in ${order}ending order`).toEqual(sortedIds);
    });
  }

  test('POST - Create user @master @regression @api', async ({ request }) => {
    const payload = {
      email: 'api-test-user@example.com',
      username: 'api-test-user',
      password: 'deterministic-test-password',
      name: { firstname: 'API', lastname: 'Tester' },
      address: {
        city: 'Test City',
        street: 'Test Street',
        number: 10,
        zipcode: '12345',
        geolocation: { lat: '0', long: '0' },
      },
      phone: '555-0100',
    };
    const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });
    expect(response.status(), 'user creation should return status 201').toBe(201);
    const created = await response.json();
    expect(created.id, 'created user should have a numeric id').toEqual(expect.any(Number));
  });

  test('PUT - Update user @master @regression @api', async ({ request }) => {
    const route = Routes.UPDATE_USER.replace('{id}', String(USER_ID));
    const payload = {
      email: 'updated-api-test-user@example.com',
      username: 'updated-api-test-user',
      password: 'updated-deterministic-password',
      name: { firstname: 'Updated', lastname: 'Tester' },
      address: {
        city: 'Updated City',
        street: 'Updated Street',
        number: 11,
        zipcode: '54321',
        geolocation: { lat: '1', long: '1' },
      },
      phone: '555-0101',
    };
    const response = await request.put(`${BASE_URL}${route}`, { data: payload });
    expect(response.status(), 'user update should return status 200').toBe(200);
    const updated = await response.json();
    expect(updated.email).toBe(payload.email);
    expect(updated.username).toBe(payload.username);
    expect(updated.name).toEqual(payload.name);
  });

  test('DELETE - User @master @regression @api', async ({ request }) => {
    const route = Routes.DELETE_USER.replace('{id}', String(USER_ID));
    const response = await request.delete(`${BASE_URL}${route}`);
    expect(response.status(), 'user deletion should return status 200').toBe(200);
    const deleted = await response.json();
    expect(deleted.id, 'delete response should identify the deleted user').toBe(USER_ID);
  });

  test('GET - User response schema @master @regression @api', async ({ request }) => {
    const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), 'user schema request should succeed').toBe(200);
    const schema = DataProvider.readJson(path.join(process.cwd(), 'api', 'schemas', 'user_api_schema.json'));
    const ajv = new Ajv();
    const validate = ajv.compile(schema);
    const isValid = validate(await response.json());
    expect(isValid, ajv.errorsText(validate.errors)).toBeTruthy();
  });

  test('WORKFLOW - Create, update, and delete user @master @regression @api', async ({ request }) => {
    const createPayload = {
      email: 'workflow-api-user@example.com',
      username: 'workflow-api-user',
      password: 'workflow-test-password',
      name: { firstname: 'Workflow', lastname: 'Tester' },
      address: {
        city: 'Workflow City',
        street: 'Workflow Street',
        number: 12,
        zipcode: '12346',
        geolocation: { lat: '2', long: '2' },
      },
      phone: '555-0102',
    };
    const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: createPayload });
    expect(createResponse.status(), 'workflow user creation should return status 201').toBe(201);
    const created = await createResponse.json();
    expect(created.id, 'workflow create response should contain a numeric user id').toEqual(expect.any(Number));

    const updatePayload = {
      ...createPayload,
      username: 'updated-workflow-api-user',
      email: 'updated-workflow-api-user@example.com',
    };
    const updateRoute = Routes.UPDATE_USER.replace('{id}', String(created.id));
    const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });
    expect(updateResponse.status(), 'workflow user update should return status 200').toBe(200);
    const updated = await updateResponse.json();
    expect(updated.username).toBe(updatePayload.username);
    expect(updated.email).toBe(updatePayload.email);

    const deleteRoute = Routes.DELETE_USER.replace('{id}', String(created.id));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
    expect(deleteResponse.status(), 'workflow user deletion should return status 200').toBe(200);
  });
});
