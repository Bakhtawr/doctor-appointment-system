import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';
import { UPLOADS_ROOT } from './uploads.config';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Only doctor profile pictures are public. Patient files are served by FilesController,
  // which requires a login. Uploads are saved to <backend>/uploads, so run the server from backend/.
  app.useStaticAssets(join(UPLOADS_ROOT, 'doctors'), {
    prefix: '/uploads/doctors/',
  });

  app.enableCors({
    origin: 'http://localhost:3000',
    credentials: true,
  });

  await app.listen(4000);
  console.log(`Backend running on http://localhost:4000`);
}
bootstrap();
