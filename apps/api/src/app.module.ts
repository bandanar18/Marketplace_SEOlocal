import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AgenciesModule } from './modules/agencies/agencies.module';
import { CatalogModule } from './modules/catalog/catalog.module';
import { OrdersModule } from './modules/orders/orders.module';
import { HomeModule } from './modules/home/home.module';
import { AuthModule } from './modules/auth/auth.module';
import { AdminModule } from './modules/admin/admin.module';
import { AgencyDashboardModule } from './modules/agency-dashboard/agency-dashboard.module';
import { ClientBusinessesModule } from './modules/client-businesses/client-businesses.module';

@Module({
  imports: [
    PrismaModule,
    AgenciesModule,
    CatalogModule,
    OrdersModule,
    HomeModule,
    AuthModule,
    AdminModule,
    AgencyDashboardModule,
    ClientBusinessesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
