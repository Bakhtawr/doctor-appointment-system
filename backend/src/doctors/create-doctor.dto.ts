import {
  IsString,
  IsOptional,
  IsNotEmpty,
  IsInt,
  Min,
  Max,
  IsDate,
  MaxLength,
} from 'class-validator';
import { EmptyToUndefined, ToDate, ToNumber } from '../validation';

/** Text fields of the doctor form. The image comes from the uploaded file, never from the body. */
export class CreateDoctorDto {
  @EmptyToUndefined()
  @MaxLength(200)
  @IsString()
  @IsNotEmpty({ message: (args) => `${args.property} is required` })
  name: string;

  @EmptyToUndefined()
  @MaxLength(200)
  @IsString()
  @IsNotEmpty({ message: (args) => `${args.property} is required` })
  specialty: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(5000)
  @IsString()
  bio?: string;

  @ToDate()
  @IsOptional()
  @IsDate({ message: 'dateJoined must be a valid date' })
  dateJoined?: Date;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(500)
  @IsString()
  education?: string;

  @ToNumber()
  @IsOptional()
  @Min(0)
  @Max(80)
  @IsInt({ message: 'experience must be a whole number of years' })
  experience?: number;
}
