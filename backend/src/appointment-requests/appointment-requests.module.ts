import { Module } from '@nestjs/common';
import { AppointmentRequestsController } from './appointment-requests.controller';
import { AppointmentRequestsService } from './appointment-requests.service';
import { BookingRateLimiter, BookingRateLimitGuard } from './rate-limit.guard';

@Module({
  controllers: [AppointmentRequestsController],
  providers: [
    AppointmentRequestsService,
    BookingRateLimiter,
    BookingRateLimitGuard,
  ],
})
export class AppointmentRequestsModule {}
