import { Module } from '@nestjs/common';
import { ClientBusinessesController } from './client-businesses.controller';
import { ClientBusinessesService } from './client-businesses.service';

@Module({
  controllers: [ClientBusinessesController],
  providers: [ClientBusinessesService],
})
export class ClientBusinessesModule {}
