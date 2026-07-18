import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { ApiBody, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiTags, ApiParam } from '@nestjs/swagger';

@ApiTags('Appointments')
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new appointment' })
  @ApiBody({ type: CreateAppointmentDto })
  @ApiCreatedResponse({ description: 'The appointment has been successfully created.', type: CreateAppointmentDto })
  create(@Body() createAppointmentDto: CreateAppointmentDto) {
    return this.appointmentsService.create(createAppointmentDto);
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all appointments' })
  @ApiOkResponse({ description: 'Returns a list of all appointments.', type: [CreateAppointmentDto] })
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
  findOne(@Param('id') id: string) {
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
  update(@Param('id') id: string, @Body() updateAppointmentDto: UpdateAppointmentDto) {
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
  cancel(@Param('id') id: string) {
    return this.appointmentsService.cancel(+id);
  }
}
