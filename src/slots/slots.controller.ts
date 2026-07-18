import { Controller, Get, Query } from '@nestjs/common';
import { SlotsService } from './slots.service';
import { GetAvailableSlotsDto } from './dto/get-available-slots.dto';

import { ApiBody, ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiTags, ApiParam, ApiQuery } from '@nestjs/swagger';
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
