import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository } from '@mikro-orm/postgresql';
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigurationService } from 'src/configuration/configuration.service';
import { Configuration } from 'src/configuration/entities/configuration.entity';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { Appointment } from './entities/appointment.entity';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentRepository: EntityRepository<Appointment>,
    private readonly configurationService: ConfigurationService
  ) { }

  async create(createAppointmentDto: CreateAppointmentDto) {
    const configuration = await this.configurationService.findOne();

    // 1. validate weekday
    const selectedDate = new Date(createAppointmentDto.date);
    const dayName = selectedDate.toLocaleDateString('en-US', { weekday: "long" })
    if (!configuration.workingDays.includes(dayName)) {
      throw new BadRequestException('Appointments can only be booked on weekdays (Monday to Friday)');
    }

    // 2. validate time
    if (!this.isValidTime(createAppointmentDto.time, configuration)) {
      throw new BadRequestException(
        `Invalid appointment time. Appointments must be in ${configuration.slotDuration}-minutes slots between 09:00 and 18:00.`,
      );
    }

    // 3. validate number of slots
    if (createAppointmentDto.numberOfSlots > configuration.maxSlotsPerAppointment) {
      throw new BadRequestException(`An appointment can have a maximum of ${configuration.maxSlotsPerAppointment} slots`,);
    }

    // 4.make sure entire appointment stays within operating hours
    const requestedStartMinutes = this.timeToMinutes(createAppointmentDto.time);
    const requestedEndMinutes = requestedStartMinutes + createAppointmentDto.numberOfSlots * configuration.slotDuration;
    const operationalEndMinutes = this.timeToMinutes(configuration.endTime);

    if (requestedEndMinutes > operationalEndMinutes) {
      throw new BadRequestException('The appointment exceeds the configured operational hours',);
    }

    // 5. generate all requested slots
    const requestedSlots = this.generateRequestedSlots(createAppointmentDto.time, createAppointmentDto.numberOfSlots, configuration.slotDuration,);

    // 6. get active appointments
    const appointments = await this.appointmentRepository.find({ date: createAppointmentDto.date, cancelled: false });

    // 7. check for conflicts
    const bookedSlots = new Set<string>();

    for (const appointment of appointments) {
      const appointmentSlots = this.generateRequestedSlots(appointment.time, appointment.numberOfSlots, configuration.slotDuration,);

      appointmentSlots.forEach(slot => bookedSlots.add(slot));
    }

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
    // 1. find existing appointment
    const appointment = await this.appointmentRepository.findOne({ id });
    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    // 2. should not update cancelled appointments, 
    if (appointment.cancelled) {
      throw new BadRequestException('Cannot update a cancelled appointment');
    }

    // 3. get configuration
    const configuration = await this.configurationService.findOne();

    // 4. merge existing values with updated values
    const newDate = updateAppointmentDto.date ?? appointment.date;
    const newTime = updateAppointmentDto.time ?? appointment.time;
    const newNumberOfSlots = updateAppointmentDto.numberOfSlots ?? appointment.numberOfSlots;

    // 5. validate weekday
    const selectedDate = new Date(newDate);
    const dayName = selectedDate.toLocaleDateString('en-US', { weekday: "long" })
    if (!configuration.workingDays.includes(dayName)) {
      throw new BadRequestException('Appointments can only be booked on weekdays (Monday to Friday)');
    }

    // 6. validate time
    if (!this.isValidTime(newTime, configuration)) {
      throw new BadRequestException(
        `Invalid appointment time. Appointments must be in ${configuration.slotDuration}-minutes slots between 09:00 and 18:00.`,
      );
    }

    // 7. validate number of slots
    if (newNumberOfSlots > configuration.maxSlotsPerAppointment) {
      throw new BadRequestException(`An appointment can have a maximum of ${configuration.maxSlotsPerAppointment} slots`,);
    }

    // 8. make sure entire apoointment stays within operating hours 
    const requestedStartMinutes = this.timeToMinutes(newTime);
    const requestedEndMinutes = requestedStartMinutes + newNumberOfSlots * configuration.slotDuration;
    const operationalEndMinutes = this.timeToMinutes(configuration.endTime);

    if (requestedEndMinutes > operationalEndMinutes) {
      throw new BadRequestException('The appointment exceeds the configured operational hours',);
    }

    // 9. generate all requested slots
    const requestedSlots = this.generateRequestedSlots(newTime, newNumberOfSlots, configuration.slotDuration)

    // 10. get all active appointments on the new date
    const appointments = await this.appointmentRepository.find({ date: newDate, cancelled: false });

    // 11. collect booked slots
    const bookedSlots = new Set<string>();
    for (const existingAppointment of appointments) {
      if (existingAppointment.id === id) {
        continue; // skip the current appointment being updated
      }
      const appointmentSlots = this.generateRequestedSlots(existingAppointment.time, existingAppointment.numberOfSlots, configuration.slotDuration);
      appointmentSlots.forEach(slot => bookedSlots.add(slot));
    }
    // 12. check conflicts
    const hasConflict = requestedSlots.some((slot) => bookedSlots.has(slot),);

    if (hasConflict) {
      throw new ConflictException(
        'One or more requested appointment slots are already booked.',
      );
    }

    // 13. apply update
    Object.assign(appointment, updateAppointmentDto);
    this.appointmentRepository.getEntityManager().persist(appointment);
    await this.appointmentRepository.getEntityManager().flush();
    return appointment;
  }

  async cancel(id: number) {
    // 1. find appointment
    const appointment = await this.appointmentRepository.findOne({ id });
    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    // 2. check if already cancelled
    if (appointment.cancelled) {
      throw new BadRequestException('Appointment is already cancelled');
    }

    // 3. mark as cancelled
    appointment.cancelled = true;

    // 4. save changes
    this.appointmentRepository.getEntityManager().persist(appointment);

    await this.appointmentRepository.getEntityManager().flush();

    return appointment;
  }

  private isValidTime(time: string, configuration: Configuration): boolean {
    const requestedMinutes = this.timeToMinutes(time);
    const startMinutes = this.timeToMinutes(configuration.startTime);
    const endMinutes = this.timeToMinutes(configuration.endTime);

    return requestedMinutes >= startMinutes && requestedMinutes < endMinutes && (requestedMinutes - startMinutes) % configuration.slotDuration === 0
  }

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes
  }

  generateRequestedSlots(startTime: string, numberOfSlots: number, slotDuration: number) {
    const slots: string[] = [];

    let currentMinutes =
      this.timeToMinutes(startTime);

    for (
      let i = 0;
      i < numberOfSlots;
      i++
    ) {
      slots.push(
        this.minutesToTime(
          currentMinutes,
        ),
      );

      currentMinutes +=
        slotDuration;
    }

    return slots;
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
