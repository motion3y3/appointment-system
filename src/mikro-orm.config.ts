import { defineConfig } from '@mikro-orm/postgresql';
import { Appointment } from './appointments/entities/appointment.entity';
import { Configuration } from './configuration/entities/configuration.entity';
import { Migrator } from '@mikro-orm/migrations';

export default defineConfig({
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: '7326',
    dbName: 'appointment_db',

    entities: [
        Appointment,
        Configuration,
    ],

    extensions: [
        Migrator,
    ],
});