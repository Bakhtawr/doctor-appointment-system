import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Role } from '@prisma/client';
import { EmptyToUndefined } from '../validation';

export class CreateUserDto {
  @EmptyToUndefined()
  @MaxLength(200)
  @IsString()
  @IsNotEmpty({ message: (args) => `${args.property} is required` })
  name: string;

  @EmptyToUndefined()
  @IsEmail()
  email: string;

  @MinLength(10, { message: 'password must be at least 10 characters' })
  @MaxLength(72, { message: 'password must be at most 72 characters' })
  @IsString()
  password: string;

  @IsEnum(Role)
  role: Role;
}
