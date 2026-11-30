import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma.service';
import { CreateUserDto } from './create-user.dto';

export const BCRYPT_ROUNDS = 12;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany();
  }

  // A duplicate email becomes a 409 response via PrismaExceptionFilter.
  async create(data: CreateUserDto) {
    const password = await bcrypt.hash(data.password, BCRYPT_ROUNDS);
    return this.prisma.user.create({ data: { ...data, password } });
  }
}
