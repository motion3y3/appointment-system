import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, IsNotEmpty, IsString, Matches, Max, Min } from 'class-validator';

export class CreateAppointmentDto {
    @ApiProperty({ description: 'Name of the customer making the appointment', example: 'John Doe' })
    @IsString()
    @IsNotEmpty()
    customerName: string;


    @ApiProperty({ description: 'Date of the appointment', example: '2026-07-18' })
    @IsDateString()
    date: string;

    @ApiProperty({ description: 'Time of the appointment', example: '10:00' })
    @IsString()
    @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
        message: 'time must be in HH:mm format',
    })
    time: string;

    @ApiProperty({ description: 'Number of available slots for the appointment', example: 1, minimum: 1, maximum: 5 })
    @IsInt()
    @Min(1)
    @Max(5)
    numberOfSlots: number;
}


