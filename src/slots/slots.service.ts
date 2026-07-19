import { BadRequestException, Injectable } from '@nestjs/common';
import { AppointmentsService } from 'src/appointments/appointments.service';
import { ConfigurationService } from 'src/configuration/configuration.service';

@Injectable()
export class SlotsService {
    constructor(
        private readonly appointmentsService: AppointmentsService,
        private readonly configurationService: ConfigurationService,
    ) { }

    generateSlots(startTime: string, endTime: string, slotDuration: number) {
        const slots: { startTime: string }[] = [];
        const startMinute =
            this.timeToMinutes(startTime);

        const endMinute =
            this.timeToMinutes(endTime);

        for (let currentMinutes = startMinute; currentMinutes + slotDuration <= endMinute; currentMinutes += slotDuration) {
            slots.push({
                startTime:
                    this.minutesToTime(currentMinutes),
            });
        }
        return slots;
    }

    async getAvailableSlots(date: string) {
        // 1. get configuration
        const configuration = await this.configurationService.findOne();

        // 2. validate weekday
        const selectedDate = new Date(date);
        const dayName = selectedDate.toLocaleDateString('en-US', { weekday: 'long' })
        if (!configuration.workingDays.includes(dayName)) {
            throw new BadRequestException('Appointments can only be booked on weekdays (Monday to Friday)',);
        }

        // 3. generate available slots
        const slots = this.generateSlots(configuration.startTime, configuration.endTime, configuration.slotDuration,);

        // 4. get active appointments for the given date
        const appointments = await this.appointmentsService.findAppointmentsByDate(date);

        // 5. collect booked slots
        const bookedSlots = new Set<string>();

        for (const appointment of appointments) {
            const appointmentSlots = this.appointmentsService.generateRequestedSlots(appointment.time, appointment.numberOfSlots, configuration.slotDuration);
            appointmentSlots.forEach(slot => bookedSlots.add(slot));
        }

        // 6. mark slots as available or booked based on appointments
        return slots.map((slot) => {
            const isBooked = bookedSlots.has(slot.startTime);

            return {
                date,
                time: slot.startTime,
                availableSlots: isBooked ? 0 : 1,
            }
        })
    }

    private timeToMinutes(time: string): number {
        const [hours, minutes] = time.split(':').map(Number)
        return hours * 60 + minutes;
    }

    private minutesToTime(
        minutes: number,
    ): string {
        const hours =
            Math.floor(minutes / 60);

        const remainingMinutes =
            minutes % 60;

        return `${hours
            .toString()
            .padStart(2, '0')}:${remainingMinutes
                .toString()
                .padStart(2, '0')}`;
    }
}
