import { Module } from '@nestjs/common';
import { MikroOrmModule } from 'node_modules/@mikro-orm/nestjs/mikro-orm.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AppointmentsModule } from './appointments/appointments.module';
import { ConfigurationModule } from './configuration/configuration.module';
import config from './mikro-orm.config';
import { SlotsModule } from './slots/slots.module';

@Module({
  imports: [MikroOrmModule.forRoot(config), AppointmentsModule, ConfigurationModule, SlotsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
