import { BadRequestException, Injectable } from '@nestjs/common';
import { RequestStatus } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { CreateAppointmentRequestDto } from './create-request.dto';

const DAY_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class AppointmentRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateAppointmentRequestDto) {
    // Allow today (in any timezone) up to one year ahead.
    const now = Date.now();
    const when = data.preferredDate.getTime();
    if (when < now - DAY_MS || when > now + 366 * DAY_MS) {
      throw new BadRequestException(
        'Please choose a preferred date between today and one year from now',
      );
    }

    if (data.doctorId) {
      const doctor = await this.prisma.doctor.findUnique({
        where: { id: data.doctorId },
        select: { id: true },
      });
      if (!doctor)
        throw new BadRequestException('The selected doctor was not found');
    }

    const request = await this.prisma.appointmentRequest.create({ data });
    // Only confirm receipt; never echo stored data back to the public.
    return { id: request.id, status: request.status };
  }

  findAll() {
    return this.prisma.appointmentRequest.findMany({
      include: {
        doctor: { select: { id: true, name: true, specialty: true } },
      },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    });
  }

  updateStatus(id: number, status: RequestStatus) {
    return this.prisma.appointmentRequest.update({
      where: { id },
      data: { status },
      include: {
        doctor: { select: { id: true, name: true, specialty: true } },
      },
    });
  }

  remove(id: number) {
    return this.prisma.appointmentRequest.delete({ where: { id } });
  }
}
