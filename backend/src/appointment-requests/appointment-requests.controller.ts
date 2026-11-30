import {
  Body,
  Controller,
  Delete,
  Get,
  Ip,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { RequestStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';
import { Public } from '../auth/public.decorator';
import { validateBody } from '../validation';
import { AppointmentRequestsService } from './appointment-requests.service';
import { CreateAppointmentRequestDto } from './create-request.dto';
import { BookingRateLimiter, BookingRateLimitGuard } from './rate-limit.guard';

class UpdateRequestStatusDto {
  @IsEnum(RequestStatus)
  status: RequestStatus;
}

@Controller('appointment-requests')
export class AppointmentRequestsController {
  constructor(
    private readonly service: AppointmentRequestsService,
    private readonly limiter: BookingRateLimiter,
  ) {}

  /** The public booking form. No login needed; limited per visitor. */
  @Public()
  @UseGuards(BookingRateLimitGuard)
  @Post()
  async create(
    @Body(validateBody) data: CreateAppointmentRequestDto,
    @Ip() ip: string,
  ) {
    const saved = await this.service.create(data);
    this.limiter.record(ip ?? 'unknown');
    return saved;
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Patch(':id')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body(validateBody) body: UpdateRequestStatusDto,
  ) {
    return this.service.updateStatus(id, body.status);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
