import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { CleanupUploadsInterceptor } from './cleanup-uploads.interceptor';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DoctorsModule } from './doctors/doctors.module';
import { UsersModule } from './users/users.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { PatientsModule } from './patients/patients.module';
import { FilesModule } from './files/files.module';
import { AppointmentRequestsModule } from './appointment-requests/appointment-requests.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { ReadOnlyGuard } from './auth/read-only.guard';
import { PrismaModule } from './prisma.module';
import { PrismaExceptionFilter } from './prisma-exception.filter';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    DoctorsModule,
    UsersModule,
    AppointmentsModule,
    PatientsModule,
    AdminModule,
    AuthModule,
    FilesModule,
    AppointmentRequestsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Every route requires a valid JWT unless it is marked @Public().
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    // Demo accounts can look at everything but cannot change anything.
    { provide: APP_GUARD, useClass: ReadOnlyGuard },
    // Turns database errors (duplicate, not found, still in use) into clear 4xx responses.
    { provide: APP_FILTER, useClass: PrismaExceptionFilter },
    // Deletes files uploaded with a request that ends in an error.
    { provide: APP_INTERCEPTOR, useClass: CleanupUploadsInterceptor },
  ],
})
export class AppModule {}
