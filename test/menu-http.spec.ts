import 'reflect-metadata';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from '../src/infrastructure/app.module.ts';

describe('menu API', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter(), { logger: false });
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => { await app?.close(); });

  it('returns an existing menu item', async () => {
    const response = await app.inject({ method: 'GET', url: '/menu/house-coffee' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      id: 'house-coffee',
      name: 'House Coffee',
      price: 4.5,
    });
  });

  it('returns 404 for an unknown menu item', async () => {
    const response = await app.inject({ method: 'GET', url: '/menu/unknown' });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
      message: 'Menu item unknown was not found.',
    });
  });
});
