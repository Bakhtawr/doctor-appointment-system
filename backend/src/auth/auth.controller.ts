import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { Public } from './public.decorator';
import { validateBody } from '../validation';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  async login(@Body(validateBody) loginDto: LoginDto) {
    const user = await this.authService.validateAdmin(
      loginDto.email,
      loginDto.password,
    );
    return this.authService.login(user);
  }
}
