import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateDoctorDto } from '../doctors/create-doctor.dto';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async findAllUsers() {
    return this.prisma.user.findMany();
  }

  async createDoctor(data: CreateDoctorDto) {
    return this.prisma.doctor.create({ data });
  }

  async deleteDoctor(id: number) {
    return this.prisma.doctor.delete({ where: { id } });
  }

  async findAllAppointments() {
    return this.prisma.appointment.findMany({
      include: { patient: true, doctor: true },
    });
  }
}
