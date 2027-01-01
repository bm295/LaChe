import { NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { RestaurantService } from '../src/application/restaurant.service.ts';
import { MenuRepository } from '../src/application/ports/menu.repository.ts';

describe('RestaurantService menu repository boundary', () => {
  it('delegates menu lookup to the repository port', async () => {
    const expected = { id: 'tea', name: 'Tea', price: 2 };
    const menuRepository: MenuRepository = {
      findById: vi.fn().mockResolvedValue(expected),
    };
    const service = new RestaurantService(menuRepository);

    await expect(service.getMenuItem('tea')).resolves.toEqual(expected);
    expect(menuRepository.findById).toHaveBeenCalledWith('tea');
  });

  it('maps a missing repository result to NotFoundException', async () => {
    const menuRepository: MenuRepository = {
      findById: vi.fn().mockResolvedValue(undefined),
    };
    const service = new RestaurantService(menuRepository);

    await expect(service.getMenuItem('missing')).rejects.toBeInstanceOf(NotFoundException);
  });
});
