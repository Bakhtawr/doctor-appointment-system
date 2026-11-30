import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  ParseIntPipe,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { DoctorsService } from './doctors.service';
import { CreateDoctorDto } from './create-doctor.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { doctorImageUpload } from '../uploads.config';
import { validateBody, validatePartialBody } from '../validation';
import { Public } from '../auth/public.decorator';

@Controller('doctors')
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  // The doctor directory is public so the website's "Doctors" page can show it.
  @Public()
  @Get()
  findAll() {
    return this.doctorsService.findAll();
  }

  @Post()
  @UseInterceptors(FileInterceptor('image', doctorImageUpload))
  create(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body(validateBody) data: CreateDoctorDto,
  ) {
    return this.doctorsService.create(data, file?.filename);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(validatePartialBody) data: CreateDoctorDto,
  ) {
    return this.doctorsService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.doctorsService.remove(id);
  }
}
