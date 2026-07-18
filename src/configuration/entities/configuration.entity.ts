import { Entity, PrimaryKey, Property } from '@mikro-orm/decorators/legacy';

@Entity()
export class Configuration {
    @PrimaryKey({ type: 'number' })
    id: number;

    @Property({ type: 'number' })
    slotDuration: number;

    @Property({ type: 'number' })
    maxSlotsPerAppointment: number;

    @Property()
    startTime: string = '09:00';

    @Property()
    endTime: string = '18:00';

    @Property()
    workingDays: string[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
}
