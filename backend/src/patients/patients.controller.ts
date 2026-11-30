import {
  BadRequestException,
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  NotFoundException,
  ParseIntPipe,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { PatientsService } from './patients.service';
import { CreatePatientDto } from './create-patient.dto';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { patientFileUpload } from '../uploads.config';
import { validateBody, validatePartialBody } from '../validation';

type PatientUploads = {
  profilePhoto?: Express.Multer.File[];
  cnicCopy?: Express.Multer.File[];
  insuranceCard?: Express.Multer.File[];
  medicalReports?: Express.Multer.File[];
  prescription?: Express.Multer.File[];
  labReports?: Express.Multer.File[];
};

/** Optional patient fields that may be emptied when editing. */
const CLEARABLE_FIELDS = [
  'fatherOrHusband',
  'dateOfBirth',
  'age',
  'cnic',
  'bloodGroup',
  'maritalStatus',
  'alternateNumber',
  'email',
  'address',
  'city',
  'state',
  'country',
  'emergencyContact',
  'emergencyContactNo',
  'emergencyRelation',
  'chiefComplaint',
  'currentSymptoms',
  'symptomsSince',
  'medicalHistory',
  'previousSurgeries',
  'currentMedications',
  'allergies',
  'chronicConditions',
  'familyHistory',
  'insuranceProvider',
  'policyNumber',
  'insuranceType',
  'billingAddress',
  'paymentMethod',
  'appointmentDate',
  'department',
  'visitType',
  'referralSource',
  'consentDate',
  'guardianSignature',
] as const;

const fileUrl = (f: Express.Multer.File) => `/uploads/patients/${f.filename}`;

@Controller('patients')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Get()
  findAll() {
    return this.patientsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const patient = await this.patientsService.findOne(id);
    if (!patient) throw new NotFoundException('Patient not found.');
    return patient;
  }

  @Post()
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'profilePhoto', maxCount: 1 },
        { name: 'cnicCopy', maxCount: 1 },
        { name: 'insuranceCard', maxCount: 1 },
        { name: 'medicalReports', maxCount: 10 },
        { name: 'prescription', maxCount: 10 },
        { name: 'labReports', maxCount: 10 },
      ],
      patientFileUpload,
    ),
  )
  create(
    @Body(validateBody) data: CreatePatientDto,
    @UploadedFiles() files: PatientUploads = {},
  ) {
    if (!data.consent || !data.privacyAgreement) {
      throw new BadRequestException(
        'Patient consent and privacy agreement are required.',
      );
    }

    return this.patientsService.create({
      ...data,
      consentDate: data.consentDate ?? new Date(),
      profilePhoto: files.profilePhoto?.[0]
        ? fileUrl(files.profilePhoto[0])
        : null,
      cnicCopy: files.cnicCopy?.[0] ? fileUrl(files.cnicCopy[0]) : null,
      insuranceCard: files.insuranceCard?.[0]
        ? fileUrl(files.insuranceCard[0])
        : null,
      medicalReports: files.medicalReports?.map(fileUrl) ?? [],
      prescription: files.prescription?.map(fileUrl) ?? [],
      labReports: files.labReports?.map(fileUrl) ?? [],
    });
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(validatePartialBody) data: CreatePatientDto,
    @Body() raw: Record<string, unknown>,
  ) {
    // Validation turns empty values into "not sent". To let staff clear an optional
    // field, an explicit null or "" for that field is saved as empty (null).
    const cleared = Object.fromEntries(
      CLEARABLE_FIELDS.filter((k) => raw?.[k] === null || raw?.[k] === '').map(
        (k) => [k, null],
      ),
    );
    return this.patientsService.update(id, { ...data, ...cleared });
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.patientsService.remove(id);
  }
}
