import { Injectable } from '@nestjs/common';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { EntityRepository } from '@mikro-orm/postgresql';
import { InjectRepository } from '@mikro-orm/nestjs';
import { Appointment } from './entities/appointment.entity';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentRepository: EntityRepository<Appointment>,
  ) { }

  async create(createAppointmentDto: CreateAppointmentDto) {
    const appointment = this.appointmentRepository.create({ ...createAppointmentDto, createdAt: new Date(), cancelled: false });
    this.appointmentRepository.getEntityManager().persist(appointment);
    await this.appointmentRepository.getEntityManager().flush();
    return appointment;
  }

  async findAll() {
    return await this.appointmentRepository.findAll();
  }

  async findOne(id: number) {
    return await this.appointmentRepository.findOne({ id });
  }

  async update(id: number, updateAppointmentDto: UpdateAppointmentDto) {
    const appointment = await this.appointmentRepository.findOne({ id });
    if (!appointment) {
      throw new Error('Appointment not found');
    }
    Object.assign(appointment, updateAppointmentDto);
    this.appointmentRepository.getEntityManager().persist(appointment);
    await this.appointmentRepository.getEntityManager().flush();
    return appointment;
  }

  async cancel(id: number) {
    const appointment = await this.appointmentRepository.findOne({ id });
    if (!appointment) {
      throw new Error('Appointment not found');
    }
    appointment.cancelled = true;
    this.appointmentRepository.getEntityManager().persist(appointment);

    await this.appointmentRepository.getEntityManager().flush();
  }
}
