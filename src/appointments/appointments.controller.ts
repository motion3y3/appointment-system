import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiBody, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { Appointment } from './entities/appointment.entity';

@ApiTags('Appointments')
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new appointment' })
  @ApiBody({ type: CreateAppointmentDto })
  @ApiCreatedResponse({ description: 'The appointment has been successfully created.', type: Appointment })
  create(@Body() createAppointmentDto: CreateAppointmentDto) {
    return this.appointmentsService.create(createAppointmentDto);
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all appointments' })
  @ApiOkResponse({ description: 'Returns a list of all appointments.', type: [Appointment] })
  findAll() {
    return this.appointmentsService.findAll();
  }

  @Get('date/:date')
  @ApiParam({
    name: 'date',
    example: '2026-07-20',
    description: 'Date in YYYY-MM-DD format',
  })
  @ApiOperation({ summary: 'Retrieve appointments for a specific date' })
  @ApiOkResponse({ description: 'Returns a list of appointments for the specified date.', type: [CreateAppointmentDto] })
  findAppointmentsByDate(@Param('date') date: string) {
    return this.appointmentsService.findAppointmentsByDate(date);
  }

  @Get(':id')
  @ApiParam({
    name: 'id',
    example: 123,
    description: 'Appointment ID',
  })
  @ApiOperation({ summary: 'Retrieve a specific appointment by ID' })
  @ApiOkResponse({ description: 'Returns the appointment with the specified ID.', type: CreateAppointmentDto })
  findOne(@Param('id', ParseIntPipe, ParseIntPipe) id: number) {
    return this.appointmentsService.findOne(+id);
  }

  @Patch(':id')
  @ApiParam({
    name: 'id',
    example: 123,
    description: 'Appointment ID',
  })
  @ApiOperation({ summary: 'Update an existing appointment' })
  @ApiBody({ type: UpdateAppointmentDto })
  @ApiOkResponse({ description: 'The appointment has been successfully updated.', type: UpdateAppointmentDto })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateAppointmentDto: UpdateAppointmentDto) {
    return this.appointmentsService.update(+id, updateAppointmentDto);
  }

  @Patch(':id/cancel')
  @ApiParam({
    name: 'id',
    example: 123,
    description: 'Appointment ID',
  })
  @ApiOperation({ summary: 'Cancel an existing appointment' })
  @ApiOkResponse({ description: 'The appointment has been successfully cancelled.' })
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.appointmentsService.cancel(+id);
  }
}
