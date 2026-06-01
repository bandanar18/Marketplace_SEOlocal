import { Module } from '@nestjs/common';
import { AgencyDashboardController } from './agency-dashboard.controller';
import { AgencyDashboardService } from './agency-dashboard.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AgencyDashboardController],
  providers: [AgencyDashboardService],
})
export class AgencyDashboardModule {}
