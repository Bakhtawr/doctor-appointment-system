import { ValidationPipe } from '@nestjs/common';
import { Transform } from 'class-transformer';

/**
 * Validates a request body against its DTO class, drops fields the DTO does not declare,
 * and applies the DTO's conversions (text -> number/date/boolean).
 */
export const validateBody = new ValidationPipe({
  whitelist: true,
  transform: true,
  stopAtFirstError: true,
});

/** Same, for updates: fields that are not sent are left alone instead of being required. */
export const validatePartialBody = new ValidationPipe({
  whitelist: true,
  transform: true,
  skipMissingProperties: true,
  stopAtFirstError: true,
});

const isBlank = (v: unknown) =>
  v === undefined || v === null || (typeof v === 'string' && v.trim() === '');

/** HTML forms send "" for empty inputs; treat that as "not provided" and trim text. */
export const EmptyToUndefined = () =>
  Transform(({ value }) =>
    isBlank(value)
      ? undefined
      : typeof value === 'string'
        ? value.trim()
        : value,
  );

export const ToNumber = () =>
  Transform(({ value }) => (isBlank(value) ? undefined : Number(value)));

export const ToDate = () =>
  Transform(({ value }) =>
    isBlank(value)
      ? undefined
      : value instanceof Date
        ? value
        : new Date(value),
  );

/** Checkboxes arrive as "on" / "true" from forms, or true from JSON. */
export const ToBoolean = () =>
  Transform(({ value }) =>
    isBlank(value)
      ? undefined
      : value === true || value === 'true' || value === 'on',
  );
