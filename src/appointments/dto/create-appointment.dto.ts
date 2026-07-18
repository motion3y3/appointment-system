import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsString, Matches } from 'class-validator';

export class CreateAppointmentDto {
    @ApiProperty({ description: 'Name of the customer making the appointment', example: 'John Doe' })
    @IsString()
    @IsNotEmpty()
    customerName: string;


    @ApiProperty({ description: 'Date of the appointment', example: '2023-10-10' })
    @IsDateString()
    date: string;

    @ApiProperty({ description: 'Time of the appointment', example: '10:00' })
    @IsString()
    @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
        message: 'time must be in HH:mm format',
    })
    time: string;
}


