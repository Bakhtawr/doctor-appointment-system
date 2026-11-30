import {
  IsDate,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { EmptyToUndefined, ToDate, ToNumber } from '../validation';

/** What a visitor sends from the public "Book appointment" form. */
export class CreateAppointmentRequestDto {
  @EmptyToUndefined()
  @MaxLength(100)
  @IsString()
  @IsNotEmpty({ message: 'Please enter your full name' })
  fullName: string;

  @EmptyToUndefined()
  @Matches(/^\+?[0-9\s\-()]{7,20}$/, {
    message: 'Please enter a valid phone number',
  })
  @IsNotEmpty({ message: 'Please enter your phone number' })
  phone: string;

  @EmptyToUndefined()
  @MaxLength(100)
  @IsString()
  @IsNotEmpty({ message: 'Please choose a department' })
  department: string;

  @ToNumber()
  @IsOptional()
  @Min(1)
  @IsInt()
  doctorId?: number;

  @ToDate()
  @IsDate({ message: 'Please choose a valid preferred date' })
  preferredDate: Date;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(1000)
  @IsString()
  notes?: string;
}
