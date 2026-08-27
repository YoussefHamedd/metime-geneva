import { Controller, Get, Param, Query } from '@nestjs/common';
import { CatalogService } from './catalog.service';

@Controller()
export class CatalogController {
  constructor(private catalog: CatalogService) {}

  @Get('categories')
  categories() {
    return this.catalog.categories();
  }

  @Get('services')
  services(@Query('category') category?: string) {
    return this.catalog.services(category);
  }

  @Get('services/:id')
  service(@Param('id') id: string) {
    return this.catalog.service(id);
  }

  @Get('team')
  team() {
    return this.catalog.team();
  }
}
