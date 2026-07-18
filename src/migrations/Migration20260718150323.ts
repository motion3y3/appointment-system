import { Migration } from '@mikro-orm/migrations';

export class Migration20260718150323 extends Migration {

  override up(): void | Promise<void> {
    this.addSql(`create table "configuration" ("id" serial primary key, "slot_duration" int not null, "max_slots_per_appointment" int not null, "start_time" varchar(255) not null default '09:00', "end_time" varchar(255) not null default '18:00', "working_days" text[] not null);`);
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "configuration" cascade;`);
  }

}
