import {
  IsBoolean,
  IsDate,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { EmptyToUndefined, ToBoolean, ToDate, ToNumber } from '../validation';

/**
 * Text fields of the patient form. Uploaded files (profilePhoto, cnicCopy, insuranceCard,
 * medicalReports, prescription, labReports) are set by the controller from the uploads,
 * never taken from the body, so a request cannot point a record at someone else's file.
 */
export class CreatePatientDto {
  @EmptyToUndefined()
  @MaxLength(200)
  @IsString()
  @IsNotEmpty({ message: (args) => `${args.property} is required` })
  fullName: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  fatherOrHusband?: string;

  @ToDate()
  @IsOptional()
  @IsDate({ message: 'dateOfBirth must be a valid date' })
  dateOfBirth?: Date;

  @ToNumber()
  @IsOptional()
  @Min(0)
  @Max(150)
  @IsInt({ message: 'age must be a whole number' })
  age?: number;

  @EmptyToUndefined()
  @MaxLength(200)
  @IsString()
  @IsNotEmpty({ message: (args) => `${args.property} is required` })
  gender: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  cnic?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  bloodGroup?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  maritalStatus?: string;

  @EmptyToUndefined()
  @MaxLength(200)
  @IsString()
  @IsNotEmpty({ message: (args) => `${args.property} is required` })
  mobileNumber: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  alternateNumber?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsEmail()
  email?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(5000)
  @IsString()
  address?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  city?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  state?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  country?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  emergencyContact?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  emergencyContactNo?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  emergencyRelation?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(5000)
  @IsString()
  chiefComplaint?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(5000)
  @IsString()
  currentSymptoms?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(5000)
  @IsString()
  medicalHistory?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(5000)
  @IsString()
  previousSurgeries?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(5000)
  @IsString()
  currentMedications?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(5000)
  @IsString()
  allergies?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(5000)
  @IsString()
  chronicConditions?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(5000)
  @IsString()
  familyHistory?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  insuranceProvider?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  policyNumber?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  insuranceType?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(5000)
  @IsString()
  billingAddress?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  paymentMethod?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  department?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  visitType?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  referralSource?: string;

  @EmptyToUndefined()
  @IsOptional()
  @MaxLength(200)
  @IsString()
  guardianSignature?: string;

  @ToDate()
  @IsOptional()
  @IsDate({ message: 'symptomsSince must be a valid date' })
  symptomsSince?: Date;

  @ToDate()
  @IsOptional()
  @IsDate({ message: 'appointmentDate must be a valid date' })
  appointmentDate?: Date;

  @ToDate()
  @IsOptional()
  @IsDate({ message: 'consentDate must be a valid date' })
  consentDate?: Date;

  @ToBoolean()
  @IsOptional()
  @IsBoolean()
  consent?: boolean;

  @ToBoolean()
  @IsOptional()
  @IsBoolean()
  privacyAgreement?: boolean;
}
