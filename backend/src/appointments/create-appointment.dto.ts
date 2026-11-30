import { IsDate, IsIn, IsInt, IsOptional, Min } from 'class-validator';
import { ToDate, ToNumber } from '../validation';

export const APPOINTMENT_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'CANCELLED',
] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export class CreateAppointmentDto {
  @ToDate()
  @IsDate({ message: 'date must be a valid date and time' })
  date: Date;

  @ToNumber()
  @Min(1)
  @IsInt({ message: 'patientId must be a number' })
  patientId: number;

  @ToNumber()
  @Min(1)
  @IsInt({ message: 'doctorId must be a number' })
  doctorId: number;

  @IsOptional()
  @IsIn(APPOINTMENT_STATUSES, {
    message: `status must be one of ${APPOINTMENT_STATUSES.join(', ')}`,
  })
  status?: AppointmentStatus;
}

/** Fields staff can change on an existing appointment; anything not sent stays as it is. */
export class UpdateAppointmentDto {
  @ToDate()
  @IsOptional()
  @IsDate({ message: 'date must be a valid date and time' })
  date?: Date;

  @ToNumber()
  @IsOptional()
  @Min(1)
  @IsInt({ message: 'doctorId must be a number' })
  doctorId?: number;

  @IsOptional()
  @IsIn(APPOINTMENT_STATUSES, {
    message: `status must be one of ${APPOINTMENT_STATUSES.join(', ')}`,
  })
  status?: AppointmentStatus;
}
