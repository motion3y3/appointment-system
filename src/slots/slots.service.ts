import { Injectable } from '@nestjs/common';
import { start } from 'repl';
import { AppointmentsService } from 'src/appointments/appointments.service';

@Injectable()
export class SlotsService {
    private readonly startHour = 9; // 9 AM
    private readonly endHour = 18; // 6 PM
    private readonly slotDuration = 30; // 30 minutes

    constructor(
        private readonly appointmentsService: AppointmentsService,
    ) { }

    generateSlots() {
        const slots: { startTime: string; endTime: string; }[] = [];
        const startMinute = this.startHour * 60;
        const endMinute = this.endHour * 60;

        for (let currentMinutes = startMinute; currentMinutes < endMinute; currentMinutes += this.slotDuration) {
            const startHour = Math.floor(currentMinutes / 60);
            const startMinute = currentMinutes % 60;

            const nextMinutes = currentMinutes + this.slotDuration;
            const endHour = Math.floor(nextMinutes / 60);
            const endMinute = nextMinutes % 60;

            slots.push({
                startTime: `${startHour.toString().padStart(2, '0')}:${startMinute.toString().padStart(2, '0')}`,
                endTime: `${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`
            })
        }
        return slots;
    }

    isWeekday(date: Date): boolean {
        const day = date.getDay();
        return day !== 0 && day !== 6;
    }

    async getAvailableSlots(date: string) {
        const selectedDate = new Date(date);
        if (!this.isWeekday(selectedDate)) {
            return [];
        }

        const slots = this.generateSlots();

        // get all appointments for the given date
        const appointments = await this.appointmentsService.findAppointmentsByDate(date);

        const bookedSlots = new Set<string>();

        for (const appointment of appointments) {
            const appointmentSlots = this.appointmentsService.generateRequestedSlots(appointment.time, appointment.numberOfSlots);
            appointmentSlots.forEach(slot => bookedSlots.add(slot));
        }
        // mark slots as available or booked based on appointments
        return slots.map((slot) => {
            const isBooked = bookedSlots.has(slot.startTime);

            return {
                date,
                time: slot.startTime,
                availableSlots: isBooked ? 0 : 1,
            }
        })
    }


}
