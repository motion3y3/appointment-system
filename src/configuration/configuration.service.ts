import { EntityManager } from '@mikro-orm/postgresql';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateConfigurationDto } from './dto/create-configuration.dto';
import { UpdateConfigurationDto } from './dto/update-configuration.dto';
import { Configuration } from './entities/configuration.entity';

@Injectable()
export class ConfigurationService {
  constructor(private readonly em: EntityManager) { }
  async create(createConfigurationDto: CreateConfigurationDto) {
    const existingConfiguration = await this.em.find(Configuration, {});

    // only 1 configuration is allowed
    if (existingConfiguration.length > 0) {
      throw new BadRequestException('Configuration already exists. Only one configuration is allowed.');
    }

    // validate business rules
    this.validateConfiguration(createConfigurationDto);

    const configuration = this.em.create(Configuration, createConfigurationDto);
    this.em.persist(configuration);
    await this.em.flush();
    return configuration;
  }

  async findOne() {
    const configuration = await this.em.find(Configuration, {});
    if (configuration.length === 0) {
      throw new NotFoundException(`Configuration not found`);
    }
    return configuration[0];
  }

  async update(updateConfigurationDto: UpdateConfigurationDto) {
    const configurations = await this.em.find(Configuration, {});
    if (configurations.length === 0) {
      throw new NotFoundException(`Configuration not found`);
    }

    const configuration = configurations[0];

    // validate business rules
    const newConfiguration = {
      slotDuration: updateConfigurationDto.slotDuration ?? configuration.slotDuration,
      maxSlotsPerAppointment: updateConfigurationDto.maxSlotsPerAppointment ?? configuration.maxSlotsPerAppointment,
      startTime: updateConfigurationDto.startTime ?? configuration.startTime,
      endTime: updateConfigurationDto.endTime ?? configuration.endTime,
      workingDays: updateConfigurationDto.workingDays ?? configuration.workingDays,
    };

    this.validateConfiguration(newConfiguration);

    Object.assign(configuration, updateConfigurationDto);
    this.em.persist(configuration);
    await this.em.flush();
    return configuration;
  }

  validateConfiguration(configuration: {
    slotDuration: number;
    maxSlotsPerAppointment: number;
    startTime: string;
    endTime: string;
    workingDays: string[];
  },) {
    // validate slot duration
    if (configuration?.slotDuration < 5 || configuration.slotDuration > 60) {
      throw new BadRequestException('Slot duration must be between 5 and 60 minutes');
    }

    // validate max slots
    if (configuration?.maxSlotsPerAppointment < 1 || configuration?.maxSlotsPerAppointment > 5) {
      throw new BadRequestException('Max slots per appointment must be between 1 and 5');
    }

    // validate operating hours
    const startMinutes = this.timeToMinutes(configuration.startTime);
    const endMinutes = this.timeToMinutes(configuration.endTime);

    if (startMinutes > endMinutes - 5) {
      throw new BadRequestException('Start time must be at least 5 minutesbefore end time');
    }

    // validate working days
    const validDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const invalidDays = configuration.workingDays.filter(day => !validDays.includes(day));
    if (invalidDays.length > 0) {
      throw new BadRequestException(`Invalid working days: ${invalidDays.join(', ')}`);
    }

    // ensure at least one working day
    if (configuration.workingDays.length === 0) {
      throw new BadRequestException('At least one working day must be specified');
    }
  }


  isWorkingDay(newDate: string, configuration: Configuration) {
    const selectedDate = new Date(newDate);
    const dayName = selectedDate.toLocaleDateString('en-US', { weekday: "long" })

    return configuration.workingDays.includes(dayName);
  }

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }
}
