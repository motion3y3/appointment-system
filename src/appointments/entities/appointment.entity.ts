import { Entity, PrimaryKey, Property } from '@mikro-orm/decorators/legacy';

@Entity()
export class Appointment {
    @PrimaryKey({ type: 'number' })
    id!: number;

    @Property({ type: 'string' })
    customerName!: string;

    @Property({ type: 'string' })
    date!: string;

    @Property({ type: 'string' })
    time!: string;

    @Property()
    createdAt: Date = new Date();

    @Property()
    cancelled: boolean = false;

    @Property()
    numberOfSlots: number = 1;
}
