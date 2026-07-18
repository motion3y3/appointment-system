import { Module } from '@nestjs/common';
import { AppointmentsModule } from 'src/appointments/appointments.module';
import { ConfigurationModule } from 'src/configuration/configuration.module';
import { SlotsController } from './slots.controller';
import { SlotsService } from './slots.service';

@Module({
  imports: [AppointmentsModule, ConfigurationModule],
  providers: [SlotsService],
  controllers: [SlotsController]
})
export class SlotsModule { }
