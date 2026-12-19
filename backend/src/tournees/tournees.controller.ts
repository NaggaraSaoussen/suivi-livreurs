import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CreateTourneeDto } from './dto/create-tournee.dto';
import { FiltreTourneesDto } from './dto/filtre-tournees.dto';
import { TourneesService } from './tournees.service';

@Controller('tournees')
export class TourneesController {
  constructor(private readonly tourneesService: TourneesService) {}

  @Get()
  findAll(@Query() filtre: FiltreTourneesDto) {
    return this.tourneesService.findAll(filtre);
  }

  @Post()
  create(@Body() dto: CreateTourneeDto) {
    return this.tourneesService.create(dto);
  }
}