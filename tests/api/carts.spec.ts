import { expect, test } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import path from 'path';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';

dotenv.config();

test.describe('FakeStore Carts API Tests', () => {
  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  const CART_ID = Number(process.env.CART_ID ?? 1);
  const USER_ID = Number(process.env.USER_ID ?? 1);
  const LIMIT = Number(process.env.LIMIT ?? 3);
  const START_DATE = process.env.START_DATE;
  const END_DATE = process.env.END_DATE;

  test('GET - All carts @master @sanity @api', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CARTS}`);
    expect(response.status(), 'all carts request should succeed').toBe(200);
    const carts = await response.json();
    expect(Array.isArray(carts), 'carts response should be an array').toBeTruthy();
    expect(carts.length, 'carts response should not be empty').toBeGreaterThan(0);
  });

  test('GET - Cart by ID @master @sanity @api', async ({ request }) => {
    const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), 'cart lookup should succeed').toBe(200);
    const cart = await response.json();
    expect(cart.id, 'returned cart id should match the requested id').toBe(CART_ID);
  });

  test('GET - Carts by date range @master @regression @api', async ({ request }) => {
    expect(START_DATE, 'START_DATE must be configured for the date-range request').toBeTruthy();
    expect(END_DATE, 'END_DATE must be configured for the date-range request').toBeTruthy();

    const route = Routes.GET_CARTS_BY_DATE_RANGE
      .replace('{startdate}', encodeURIComponent(START_DATE!))
      .replace('{enddate}', encodeURIComponent(END_DATE!));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), 'date-range carts request should succeed').toBe(200);

    const carts = await response.json();
    expect(Array.isArray(carts), 'date-range response should be an array').toBeTruthy();
    const start = Date.parse(START_DATE!);
    const end = Date.parse(END_DATE!);
    for (const cart of carts) {
      const cartDate = Date.parse(cart.date);
      expect(Number.isNaN(cartDate), 'each cart should have a valid date').toBeFalsy();
      expect(cartDate, 'cart date should not precede the requested start date').toBeGreaterThanOrEqual(start);
      expect(cartDate, 'cart date should not exceed the requested end date').toBeLessThanOrEqual(end);
    }
  });

  test('GET - Carts by user @master @regression @api', async ({ request }) => {
    const route = Routes.GET_USER_CART.replace('{userId}', String(USER_ID));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), 'user carts request should succeed').toBe(200);
    const carts = await response.json();
    expect(Array.isArray(carts), 'user carts response should be an array').toBeTruthy();
    for (const cart of carts) {
      expect(cart.userId, 'each returned cart should belong to the requested user').toBe(USER_ID);
    }
  });

  test('GET - Carts with limit @master @regression @api', async ({ request }) => {
    const route = Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), 'limited carts request should succeed').toBe(200);
    const carts = await response.json();
    expect(Array.isArray(carts), 'limited carts response should be an array').toBeTruthy();
    expect(carts.length, 'response count should match requested limit').toBe(LIMIT);
  });

  for (const order of ['asc', 'desc'] as const) {
    test(`GET - Carts sorted ${order} @master @regression @api`, async ({ request }) => {
      const route = Routes.GET_CARTS_SORTED.replace('{order}', order);
      const response = await request.get(`${BASE_URL}${route}`);
      expect(response.status(), `cart ${order} sort request should succeed`).toBe(200);
      const carts = await response.json();
      const ids = carts.map((cart: { id: number }) => cart.id);
      const sortedIds = [...ids].sort((a: number, b: number) => (order === 'asc' ? a - b : b - a));
      expect(ids, `cart ids should be in ${order}ending order`).toEqual(sortedIds);
    });
  }

  test('POST - Create cart @master @regression @api', async ({ request }) => {
    const payload = {
      userId: USER_ID,
      date: '2020-03-02',
      products: [{ productId: 1, quantity: 2 }],
    };
    const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: payload });
    expect(response.status(), 'cart creation should return status 201').toBe(201);
    const created = await response.json();
    expect(created.id, 'created cart should have a numeric id').toEqual(expect.any(Number));
    expect(created.userId).toBe(payload.userId);
    expect(created.products).toEqual(payload.products);
  });

  test('PUT - Update cart @master @regression @api', async ({ request }) => {
    const route = Routes.UPDATE_CART.replace('{id}', String(CART_ID));
    const payload = {
      userId: USER_ID,
      date: '2020-03-03',
      products: [{ productId: 1, quantity: 3 }],
    };
    const response = await request.put(`${BASE_URL}${route}`, { data: payload });
    expect(response.status(), 'cart update should return status 200').toBe(200);
    const updated = await response.json();
    expect(updated.id, 'updated cart id should match the requested id').toBe(CART_ID);
    expect(updated.userId).toBe(payload.userId);
    expect(updated.products).toEqual(payload.products);
  });

  test('DELETE - Cart @master @regression @api', async ({ request }) => {
    const route = Routes.DELETE_CART.replace('{id}', String(CART_ID));
    const response = await request.delete(`${BASE_URL}${route}`);
    expect(response.status(), 'cart deletion should return status 200').toBe(200);
    const deleted = await response.json();
    expect(deleted.id, 'delete response should identify the deleted cart').toBe(CART_ID);
  });

  test('GET - Cart response schema @master @regression @api', async ({ request }) => {
    const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), 'cart schema request should succeed').toBe(200);
    const schema = DataProvider.readJson(path.join(process.cwd(), 'api', 'schemas', 'cart_api_schema.json'));
    const ajv = new Ajv();
    const validate = ajv.compile(schema);
    const isValid = validate(await response.json());
    expect(isValid, ajv.errorsText(validate.errors)).toBeTruthy();
  });

  test('WORKFLOW - Create, update, and delete cart @master @regression @api', async ({ request }) => {
    const createPayload = {
      userId: USER_ID,
      date: '2020-03-02',
      products: [{ productId: 1, quantity: 2 }],
    };
    const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: createPayload });
    expect(createResponse.status(), 'workflow cart creation should return status 201').toBe(201);
    const created = await createResponse.json();
    expect(created.id, 'workflow create response should contain a numeric cart id').toEqual(expect.any(Number));
    expect(created.userId).toBe(createPayload.userId);
    expect(created.products).toEqual(createPayload.products);

    const updatePayload = {
      ...createPayload,
      date: '2020-03-03',
      products: createPayload.products.map((product) => ({
        ...product,
        quantity: product.quantity + 1,
      })),
    };
    const updateRoute = Routes.UPDATE_CART.replace('{id}', String(created.id));
    const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });
    expect(updateResponse.status(), 'workflow cart update should return status 200').toBe(200);
    const updated = await updateResponse.json();
    expect(updated.id).toBe(created.id);
    expect(updated.userId).toBe(updatePayload.userId);
    expect(updated.products).toEqual(updatePayload.products);

    const deleteRoute = Routes.DELETE_CART.replace('{id}', String(created.id));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
    expect(deleteResponse.status(), 'workflow cart deletion should return status 200').toBe(200);
  });
});
