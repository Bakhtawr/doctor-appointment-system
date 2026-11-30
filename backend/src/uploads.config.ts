import { BadRequestException } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { randomBytes } from 'crypto';
import { diskStorage } from 'multer';
import { extname, join } from 'path';

/**
 * Where uploaded files are stored.
 * - Locally: <backend>/uploads (run the server from the backend folder).
 * - On Vercel the project folder is read-only, so files go to /tmp, which is
 *   temporary: uploads disappear when the server restarts. Fine for a demo;
 *   use cloud storage (e.g. Vercel Blob or S3) to keep them permanently.
 * - UPLOADS_DIR overrides both, e.g. a persistent disk on Render.
 */
export const UPLOADS_ROOT =
  process.env.UPLOADS_DIR ||
  (process.env.VERCEL ? '/tmp/uploads' : join(process.cwd(), 'uploads'));

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const IMAGE_TYPES: Record<string, string[]> = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
};
const DOCUMENT_TYPES: Record<string, string[]> = {
  ...IMAGE_TYPES,
  'application/pdf': ['.pdf'],
};

function uploadOptions(
  folder: string,
  allowed: Record<string, string[]>,
): MulterOptions {
  return {
    storage: diskStorage({
      destination: join(UPLOADS_ROOT, folder),
      filename: (_req, file, callback) => {
        // Unguessable name; the extension comes from the checked type list, not from the client.
        const ext = extname(file.originalname).toLowerCase();
        callback(
          null,
          `${file.fieldname}-${randomBytes(16).toString('hex')}${ext}`,
        );
      },
    }),
    limits: { fileSize: MAX_FILE_SIZE },
    fileFilter: (_req, file, callback) => {
      const ext = extname(file.originalname).toLowerCase();
      if (allowed[file.mimetype]?.includes(ext)) {
        callback(null, true);
      } else {
        callback(
          new BadRequestException(
            `${file.fieldname}: only ${Object.values(allowed).flat().join(', ')} files up to 5 MB are allowed.`,
          ),
          false,
        );
      }
    },
  };
}

export const doctorImageUpload = uploadOptions('doctors', IMAGE_TYPES);
export const patientFileUpload = uploadOptions('patients', DOCUMENT_TYPES);
