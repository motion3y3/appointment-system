export class Configuration {
    slotDuration: number;
    maxSlotsPerDay: number;
    startTime: string;
    endTime: string;
    workingDays: string[];
    daysOff: string[];
    unavailableHours: { start: string; end: string }[];
}
