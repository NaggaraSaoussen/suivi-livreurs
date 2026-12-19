import { Module } from '@nestjs/common';
import { TourneesController } from './tournees.controller';
import { TourneesService } from './tournees.service';

@Module({
  controllers: [TourneesController],
  providers: [TourneesService],
})
export class TourneesModule {}