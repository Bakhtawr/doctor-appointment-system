import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';
import { UPLOADS_ROOT } from './uploads.config';

/**
 * Websites allowed to call this API from the browser.
 * FRONTEND_URL can hold one address or several separated by commas, e.g.
 *   FRONTEND_URL=https://doctor-appointment-system.vercel.app
 * The local frontend (http://localhost:3000) is always allowed.
 */
function allowedOrigins(): string[] {
  const fromEnv = (process.env.FRONTEND_URL ?? '')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  return [...new Set(['http://localhost:3000', ...fromEnv])];
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Only doctor profile pictures are public. Patient files are served by FilesController,
  // which requires a login.
  app.useStaticAssets(join(UPLOADS_ROOT, 'doctors'), {
    prefix: '/uploads/doctors/',
  });

  app.enableCors({
    origin: allowedOrigins(),
    credentials: true,
  });

  // Hosting services (Render, Railway, Vercel…) choose the port and pass it in PORT.
  const port = Number(process.env.PORT) || 4000;
  await app.listen(port);
  console.log(`Backend running on port ${port}`);
}
void bootstrap();
