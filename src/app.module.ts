import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AppointmentsModule } from './appointments/appointments.module';
import { ConfigurationModule } from './configuration/configuration.module';
import { MikroOrmModule } from 'node_modules/@mikro-orm/nestjs/mikro-orm.module';
import { SlotsModule } from './slots/slots.module';
import config from './mikro-orm.config';

@Module({
  imports: [MikroOrmModule.forRoot(config), AppointmentsModule, ConfigurationModule, SlotsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
