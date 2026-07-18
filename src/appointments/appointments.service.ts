import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { EntityRepository } from '@mikro-orm/postgresql';
import { InjectRepository } from '@mikro-orm/nestjs';
import { Appointment } from './entities/appointment.entity';
import {
  ConflictException,
} from '@nestjs/common';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentRepository: EntityRepository<Appointment>,
  ) { }

  async create(createAppointmentDto: CreateAppointmentDto) {
    // 1. validate weekday
    if (!this.isWeekday(createAppointmentDto.date)) {
      throw new BadRequestException('Appointments can only be booked on weekdays (Monday to Friday)');
    }
    // 2. validate time
    if (!this.isValidTime(createAppointmentDto.time)) {
      throw new BadRequestException(
        'Invalid appointment time. Appointments must be in 30-minutes slots between 09:00 and 18:00.',
      );
    }

    // 3. generate requested slots
    const requestedSlots = this.generateRequestedSlots(createAppointmentDto.time, createAppointmentDto.numberOfSlots);

    // 4. check that all requested slots are with operating hours
    for (const slot of requestedSlots) {
      if (!this.isValidTime(slot)) {
        throw new BadRequestException(
          'The requested appointment duration exceeds operating hours.',
        );
      }
    }

    // 5. get active appointments
    const appointments = await this.appointmentRepository.find({ date: createAppointmentDto.date, cancelled: false });

    // 6. build list of booked slots
    const bookedSlots = new Set<string>();

    for (const appointment of appointments) {
      const appointmentSlots = this.generateRequestedSlots(appointment.time, appointment.numberOfSlots);

      appointmentSlots.forEach(slot => bookedSlots.add(slot));
    }

    // 7. check conflicts
    const hasConflict = requestedSlots.some(slot => bookedSlots.has(slot));
    if (hasConflict) {
      throw new ConflictException('The requested appointment slots are already booked');
    }

    // 8. create appointment

    const appointment = this.appointmentRepository.create({ ...createAppointmentDto, createdAt: new Date(), cancelled: false });
    this.appointmentRepository.getEntityManager().persist(appointment);
    await this.appointmentRepository.getEntityManager().flush();
    return appointment;
  }

  async findAll() {
    return await this.appointmentRepository.findAll();
  }

  async findAppointmentsByDate(date: string): Promise<Appointment[]> {
    return await this.appointmentRepository.find({ date, cancelled: false });
  }

  async findOne(id: number) {
    return await this.appointmentRepository.findOne({ id });
  }

  async update(id: number, updateAppointmentDto: UpdateAppointmentDto) {
    const appointment = await this.appointmentRepository.findOne({ id });
    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }
    // should not update cancelled appointments, 
    // otherwise just changing details of cancelled appointments which will be confusing
    if (appointment.cancelled) {
      throw new BadRequestException('Cannot update a cancelled appointment');
    }
    const newDate = updateAppointmentDto.date ?? appointment.date;
    const newTime = updateAppointmentDto.time ?? appointment.time;
    const newNumberOfSlots = updateAppointmentDto.numberOfSlots ?? appointment.numberOfSlots;

    // validate weekday
    if (!this.isWeekday(newDate)) {
      throw new BadRequestException('Appointments can only be booked on weekdays (Monday to Friday)');
    }

    // validate time
    const requestedSlots = this.generateRequestedSlots(newTime, newNumberOfSlots);
    for (const slot of requestedSlots) {
      if (!this.isValidTime(slot)) {
        throw new BadRequestException(
          'The requested appointment duration exceeds operating hours.',
        );
      }
    }

    // get all active appointments on the new date
    const appointments = await this.appointmentRepository.find({ date: newDate, cancelled: false }) ?? [];

    // collect booked slots
    const bookedSlots = new Set<string>();
    for (const existingAppointment of appointments) {
      if (existingAppointment.id === id) {
        continue; // skip the current appointment being updated
      }
      const appointmentSlots = this.generateRequestedSlots(existingAppointment.time, existingAppointment.numberOfSlots);
      appointmentSlots.forEach(slot => bookedSlots.add(slot));
    }
    // Check conflicts
    const hasConflict = requestedSlots.some((slot) => bookedSlots.has(slot),);

    if (hasConflict) {
      throw new ConflictException(
        'One or more requested appointment slots are already booked.',
      );
    }

    Object.assign(appointment, updateAppointmentDto);
    this.appointmentRepository.getEntityManager().persist(appointment);
    await this.appointmentRepository.getEntityManager().flush();
    return appointment;
  }

  async cancel(id: number) {
    const appointment = await this.appointmentRepository.findOne({ id });
    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    if (appointment.cancelled) {
      throw new BadRequestException('Appointment is already cancelled');
    }
    appointment.cancelled = true;
    this.appointmentRepository.getEntityManager().persist(appointment);

    await this.appointmentRepository.getEntityManager().flush();

    return appointment;
  }

  isWeekday(date: string): boolean {
    const selectedDate = new Date(date);
    const day = selectedDate.getDay();
    return day !== 0 && day !== 6;
  }

  isValidTime(time: string): boolean {
    const [hour, minute] = time.split(':').map(Number);
    if (hour < 9 || hour > 17) {
      return false;
    }
    if (minute !== 0 && minute !== 30) {
      return false;
    }
    return true;
  }

  generateRequestedSlots(startTime: string, numberOfSlots: number) {
    const [hour, minute] = startTime.split(':').map(Number);

    const startMinutes = hour * 60 + minute;

    return Array.from(
      { length: numberOfSlots },
      (_, index) => {
        const totalMinutes = startMinutes + index * 30;
        const newHour = Math.floor(totalMinutes / 60);
        const newMinute = totalMinutes % 60;

        return `${String(newHour).padStart(2, '0')}:${String(
          newMinute,
        ).padStart(2, '0')}`;
      }
    )
  }
}
