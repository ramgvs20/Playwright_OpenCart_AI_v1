import { expect, test } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import path from 'path';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';

dotenv.config();

test.describe('FakeStore Products API Tests', () => {
  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  const PRODUCT_ID = Number(process.env.PRODUCT_ID ?? 1);
  const LIMIT = Number(process.env.LIMIT ?? 3);

  test('GET - All products @master @sanity @api', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`);
    expect(response.status(), 'all products request should succeed').toBe(200);

    const products = await response.json();
    expect(Array.isArray(products), 'products response should be an array').toBeTruthy();
    expect(products.length, 'products response should not be empty').toBeGreaterThan(0);
    for (const product of products) {
      expect(product.id, 'each product should have a numeric id').toEqual(expect.any(Number));
      expect(product.title, 'each product should have a title').toEqual(expect.any(String));
      expect(product.price, 'each product should have a numeric price').toEqual(expect.any(Number));
      expect(product.category, 'each product should have a category').toEqual(expect.any(String));
      expect(product.image, 'each product should have an image URL').toEqual(expect.any(String));
    }
  });

  test('GET - Product by ID @master @sanity @api', async ({ request }) => {
    const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), 'product lookup should succeed').toBe(200);

    const product = await response.json();
    expect(product.id, 'returned product id should match the requested id').toBe(PRODUCT_ID);
    expect(product.title).toEqual(expect.any(String));
    expect(product.price).toEqual(expect.any(Number));
    expect(product.category).toEqual(expect.any(String));
    expect(product.image).toEqual(expect.any(String));
  });

  test('GET - Products with limit @master @regression @api', async ({ request }) => {
    const route = Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), 'limited products request should succeed').toBe(200);

    const products = await response.json();
    expect(Array.isArray(products), 'limited products response should be an array').toBeTruthy();
    expect(products.length, 'response count should match requested limit').toBe(LIMIT);
  });

  for (const order of ['asc', 'desc'] as const) {
    test(`GET - Products sorted ${order} @master @regression @api`, async ({ request }) => {
      const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', order);
      const response = await request.get(`${BASE_URL}${route}`);
      expect(response.status(), `product ${order} sort request should succeed`).toBe(200);

      const products = await response.json();
      const ids = products.map((product: { id: number }) => product.id);
      const sortedIds = [...ids].sort((a: number, b: number) => (order === 'asc' ? a - b : b - a));
      expect(ids, `product ids should be in ${order}ending order`).toEqual(sortedIds);
    });
  }

  test('GET - All product categories @master @sanity @api', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`);
    expect(response.status(), 'product categories request should succeed').toBe(200);

    const categories = await response.json();
    expect(Array.isArray(categories), 'categories response should be an array').toBeTruthy();
    expect(categories.length, 'categories response should not be empty').toBeGreaterThan(0);
  });

  test('GET - Products by category @master @regression @api', async ({ request }) => {
    const category = 'electronics';
    const route = Routes.GET_PRODUCTS_BY_CATEGORY.replace('{category}', category);
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), 'category products request should succeed').toBe(200);

    const products = await response.json();
    expect(Array.isArray(products), 'category products response should be an array').toBeTruthy();
    expect(products.length, 'category should return at least one product').toBeGreaterThan(0);
    for (const product of products) {
      expect(product.category, 'every product should belong to the requested category').toBe(category);
    }
  });

  test('POST - Create product @master @regression @api', async ({ request }) => {
    const payload = {
      title: 'API test product',
      price: 19.99,
      description: 'Deterministic product test data',
      image: 'https://example.com/api-test-product.png',
      category: 'electronics',
    };
    const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: payload });
    expect(response.status(), 'product creation should return status 201').toBe(201);

    const created = await response.json();
    expect(created.id, 'created product should have a numeric id').toEqual(expect.any(Number));
    expect(created.title).toBe(payload.title);
    expect(created.price).toBe(payload.price);
    expect(created.description).toBe(payload.description);
    expect(created.category).toBe(payload.category);
    expect(created.image).toBe(payload.image);
  });

  test('PUT - Update product @master @regression @api', async ({ request }) => {
    const route = Routes.UPDATE_PRODUCT.replace('{id}', String(PRODUCT_ID));
    const payload = {
      title: 'Updated API test product',
      price: 29.99,
      description: 'Updated deterministic product test data',
      image: 'https://example.com/updated-api-test-product.png',
      category: 'electronics',
    };
    const response = await request.put(`${BASE_URL}${route}`, { data: payload });
    expect(response.status(), 'product update should return status 200').toBe(200);

    const updated = await response.json();
    expect(updated.id, 'updated product id should match the requested id').toBe(PRODUCT_ID);
    expect(updated.title).toBe(payload.title);
    expect(updated.price).toBe(payload.price);
    expect(updated.description).toBe(payload.description);
    expect(updated.category).toBe(payload.category);
    expect(updated.image).toBe(payload.image);
  });

  test('DELETE - Product @master @regression @api', async ({ request }) => {
    const route = Routes.DELETE_PRODUCT.replace('{id}', String(PRODUCT_ID));
    const response = await request.delete(`${BASE_URL}${route}`);
    expect(response.status(), 'product deletion should return status 200').toBe(200);

    const deleted = await response.json();
    expect(deleted.id, 'delete response should identify the deleted product').toBe(PRODUCT_ID);
  });

  test('GET - Product response schema @master @regression @api', async ({ request }) => {
    const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
    const response = await request.get(`${BASE_URL}${route}`);
    expect(response.status(), 'product schema request should succeed').toBe(200);

    const schema = DataProvider.readJson(path.join(process.cwd(), 'api', 'schemas', 'product_api_schema.json'));
    const ajv = new Ajv();
    const validate = ajv.compile(schema);
    const isValid = validate(await response.json());
    expect(isValid, ajv.errorsText(validate.errors)).toBeTruthy();
  });

  test('WORKFLOW - Create, update, and delete product @master @regression @api', async ({ request }) => {
    const createPayload = {
      title: 'Workflow API product',
      price: 14.99,
      description: 'Deterministic product workflow data',
      image: 'https://example.com/workflow-api-product.png',
      category: 'electronics',
    };
    const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: createPayload });
    expect(createResponse.status(), 'workflow product creation should return status 201').toBe(201);

    const created = await createResponse.json();
    expect(created.id, 'workflow create response should contain a numeric product id').toEqual(expect.any(Number));

    const updatePayload = {
      ...createPayload,
      title: 'Updated workflow API product',
      price: 24.99,
    };
    const updateRoute = Routes.UPDATE_PRODUCT.replace('{id}', String(created.id));
    const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });
    expect(updateResponse.status(), 'workflow product update should return status 200').toBe(200);

    const updated = await updateResponse.json();
    expect(updated.id).toBe(created.id);
    expect(updated.title).toBe(updatePayload.title);
    expect(updated.price).toBe(updatePayload.price);

    const deleteRoute = Routes.DELETE_PRODUCT.replace('{id}', String(created.id));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
    expect(deleteResponse.status(), 'workflow product deletion should return status 200').toBe(200);
  });
});
