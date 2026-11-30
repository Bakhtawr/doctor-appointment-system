import { Module } from '@nestjs/common';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { ConfigService } from '@nestjs/config';

type ExpiresIn = NonNullable<
  NonNullable<JwtModuleOptions['signOptions']>['expiresIn']
>;

/**
 * JWT_EXPIRES_IN may be a duration like "1h" / "7d", or a number of seconds like "3600".
 * A plain digit string must become a number: jsonwebtoken reads "3600" as 3.6 seconds.
 */
function parseExpiresIn(value: string | undefined): ExpiresIn {
  const v = (value ?? '').trim();
  if (!v) return '1h';
  return (/^\d+$/.test(v) ? Number(v) : v) as ExpiresIn;
}

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService): JwtModuleOptions => {
        const secret = config.get<string>('JWT_SECRET');
        if (!secret) throw new Error('JWT_SECRET is not set in backend/.env');
        return {
          secret,
          signOptions: {
            expiresIn: parseExpiresIn(config.get<string>('JWT_EXPIRES_IN')),
          },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
})
export class AuthModule {}
