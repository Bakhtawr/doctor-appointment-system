import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma.service';

// Compared against when the email is unknown, so a wrong email takes as long as a wrong password.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', 12);

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService,
  ) {}

  async validateAdmin(email: string, password: string) {
    const user = await this.prisma.user.findFirst({
      where: { email: { equals: email.trim(), mode: 'insensitive' } },
      omit: { password: false },
    });

    const isMatch = await bcrypt.compare(
      password,
      user?.password ?? DUMMY_HASH,
    );
    // Staff (ADMIN) and read-only demo accounts (DEMO) can sign in to the dashboard.
    if (!user || !isMatch || (user.role !== 'ADMIN' && user.role !== 'DEMO')) {
      // Same message for every failure so the response does not reveal which emails exist.
      throw new UnauthorizedException('Invalid email or password');
    }
    return { id: user.id, email: user.email, role: user.role };
  }

  async login(user: { id: number; email: string; role: string }) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
