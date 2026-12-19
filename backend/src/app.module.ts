import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DashboardModule } from './dashboard/dashboard.module';
import { DatabaseModule } from './database/database.module';
import { LivreursModule } from './livreurs/livreurs.module';
import { TourneesModule } from './tournees/tournees.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    LivreursModule,
    TourneesModule,
    DashboardModule,
  ],
})
export class AppModule {}