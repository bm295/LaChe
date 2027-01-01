import { Module } from '@nestjs/common';
import { RestaurantController } from '../adapters/http/restaurant.controller.ts';
import { InMemoryMenuRepository } from '../adapters/persistence/in-memory-menu.repository.ts';
import { RestaurantService } from '../application/restaurant.service.ts';
import { MENU_REPOSITORY } from '../application/ports/menu.repository.ts';

@Module({
  controllers: [RestaurantController],
  providers: [
    RestaurantService,
    InMemoryMenuRepository,
    { provide: MENU_REPOSITORY, useExisting: InMemoryMenuRepository },
  ],
})
export class AppModule {}
