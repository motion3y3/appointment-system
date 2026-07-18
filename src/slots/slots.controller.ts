import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiQuery } from '@nestjs/swagger';
import { GetAvailableSlotsDto } from './dto/get-available-slots.dto';
import { SlotsService } from './slots.service';

@Controller('slots')
export class SlotsController {
    constructor(private readonly slotsService: SlotsService) { }

    @Get('available')
    @ApiQuery({
        name: 'date',
        example: '2026-07-20',
        required: true,
    })
    @ApiOkResponse({ description: 'Returns available slots for the specified date' })
    getAvailableSlots(@Query() query: GetAvailableSlotsDto) {
        return this.slotsService.getAvailableSlots(query.date);
    }
}
