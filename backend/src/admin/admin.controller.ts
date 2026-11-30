import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { CreateDoctorDto } from '../doctors/create-doctor.dto';
import { validateBody } from '../validation';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users')
  findAllUsers() {
    return this.adminService.findAllUsers();
  }

  @Post('doctor')
  createDoctor(@Body(validateBody) data: CreateDoctorDto) {
    return this.adminService.createDoctor(data);
  }

  @Delete('doctor/:id')
  deleteDoctor(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.deleteDoctor(id);
  }

  @Get('appointments')
  findAllAppointments() {
    return this.adminService.findAllAppointments();
  }
}
