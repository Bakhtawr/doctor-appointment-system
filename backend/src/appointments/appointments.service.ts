import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import {
  AppointmentStatus,
  CreateAppointmentDto,
  UpdateAppointmentDto,
} from './create-appointment.dto';

/** Each visit blocks a 30-minute slot in the doctor's diary. */
const SLOT_MS = 30 * 60 * 1000;

const include = {
  patient: { select: { id: true, fullName: true, mobileNumber: true } },
  doctor: { select: { id: true, name: true, specialty: true } },
} as const;

@Injectable()
export class AppointmentsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.appointment.findMany({
      include,
      orderBy: { date: 'asc' },
    });
  }

  /** Throws if the doctor already has an active visit within 30 minutes of `date`. */
  private async assertSlotFree(
    doctorId: number,
    date: Date,
    ignoreId?: number,
  ) {
    const clash = await this.prisma.appointment.findFirst({
      where: {
        doctorId,
        status: { not: 'CANCELLED' },
        id: ignoreId ? { not: ignoreId } : undefined,
        date: {
          gt: new Date(date.getTime() - SLOT_MS),
          lt: new Date(date.getTime() + SLOT_MS),
        },
      },
      select: { id: true },
    });
    if (clash) {
      throw new ConflictException(
        'This doctor already has an appointment within 30 minutes of that time. Please pick another time.',
      );
    }
  }

  async create(data: CreateAppointmentDto) {
    const [doctor, patient] = await Promise.all([
      this.prisma.doctor.findUnique({
        where: { id: data.doctorId },
        select: { id: true },
      }),
      this.prisma.patient.findUnique({
        where: { id: data.patientId },
        select: { id: true },
      }),
    ]);
    if (!doctor) throw new NotFoundException('Doctor not found.');
    if (!patient) throw new NotFoundException('Patient not found.');

    const status: AppointmentStatus = data.status ?? 'PENDING';
    if (status !== 'CANCELLED')
      await this.assertSlotFree(data.doctorId, data.date);

    return this.prisma.appointment.create({
      data: {
        date: data.date,
        patientId: data.patientId,
        doctorId: data.doctorId,
        status,
      },
      include,
    });
  }

  /** Confirm, cancel or reschedule an appointment. */
  async update(id: number, data: UpdateAppointmentDto) {
    const current = await this.prisma.appointment.findUnique({ where: { id } });
    if (!current) throw new NotFoundException('Appointment not found.');

    const next = {
      date: data.date ?? current.date,
      doctorId: data.doctorId ?? current.doctorId,
      status: data.status ?? current.status,
    };

    if (data.doctorId) {
      const doctor = await this.prisma.doctor.findUnique({
        where: { id: data.doctorId },
        select: { id: true },
      });
      if (!doctor) throw new NotFoundException('Doctor not found.');
    }

    const becomesActive =
      next.status !== 'CANCELLED' &&
      (current.status === 'CANCELLED' ||
        next.date.getTime() !== current.date.getTime() ||
        next.doctorId !== current.doctorId);
    if (becomesActive) await this.assertSlotFree(next.doctorId, next.date, id);

    return this.prisma.appointment.update({
      where: { id },
      data: next,
      include,
    });
  }

  remove(id: number) {
    return this.prisma.appointment.delete({ where: { id } });
  }
}
