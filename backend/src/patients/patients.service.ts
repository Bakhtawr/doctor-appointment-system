import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { CreatePatientDto } from './create-patient.dto';

// Duplicate CNIC / mobile / email / policy number errors are turned into 409 responses by PrismaExceptionFilter.
@Injectable()
export class PatientsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.patient.findMany({ orderBy: { id: 'desc' } });
  }

  async findOne(id: number) {
    return this.prisma.patient.findUnique({ where: { id } });
  }

  async create(data: Prisma.PatientCreateInput) {
    return this.prisma.patient.create({ data });
  }

  /** Only text fields can be changed here; uploaded files are not replaced by this route. */
  async update(id: number, data: Partial<CreatePatientDto>) {
    return this.prisma.patient.update({ where: { id }, data });
  }

  async remove(id: number) {
    return this.prisma.patient.delete({ where: { id } });
  }
}
