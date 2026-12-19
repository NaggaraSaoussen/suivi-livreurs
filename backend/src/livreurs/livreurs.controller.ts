import { Controller, Get } from '@nestjs/common';
import { LivreursService } from './livreurs.service';

@Controller('livreurs')
export class LivreursController {
  constructor(private readonly livreursService: LivreursService) {}

  @Get()
  findAll() {
    return this.livreursService.findAll();
  }
}