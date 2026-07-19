import { ApiProperty } from '@nestjs/swagger';
import {
    IsArray,
    IsInt,
    IsString,
    Matches,
    Max,
    Min,
} from 'class-validator';
export class CreateConfigurationDto {
    @ApiProperty({
        description: 'Duration of each appointment slot in minutes',
        example: 30,
        minimum: 5,
        maximum: 60,
    })
    @IsInt()
    @Min(5)
    @Max(60)
    slotDuration: number;

    @ApiProperty({
        description: 'Maximum number of slots per appointment',
        example: 3,
        minimum: 1,
        maximum: 5,
    })
    @IsInt()
    @Min(1)
    @Max(5)
    maxSlotsPerAppointment: number;

    @ApiProperty({
        description: 'Start of operational hours',
        example: '09:00',
    })
    @IsString()
    @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'startTime must be in HH:mm format' })
    startTime: string;

    @ApiProperty({
        description: 'End of operational hours',
        example: '18:00',
    })
    @IsString()
    @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'endTime must be in HH:mm format' })
    endTime: string;

    @ApiProperty({
        description: 'Days available for appointments',
        example: [
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
        ],
    })
    @IsArray()
    @IsString({ each: true })
    workingDays: string[];
}
