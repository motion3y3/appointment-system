import { Migration } from '@mikro-orm/migrations';

export class Migration20260718092619 extends Migration {

  override up(): void | Promise<void> {
    this.addSql(`alter table "appointment" add "number_of_slots" int not null default 1;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "appointment" drop column "number_of_slots";`);
  }

}
