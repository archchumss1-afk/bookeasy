import { z } from 'zod';
import { BUSINESS_TYPES } from '../config/constants.js';

export const nonEmpty = (obj) => Object.keys(obj).length > 0;

export const createBusinessSchema = z.object({
  name: z.string().trim().min(2).max(100),
  type: z.enum(BUSINESS_TYPES),
  description: z.string().trim().max(1000).optional(),
  address: z.string().trim().min(5).max(200),
  city: z.string().trim().min(2).max(60),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,20}$/, 'Enter a valid phone number')
    .optional(),
});

export const updateBusinessSchema = createBusinessSchema
  .partial()
  .refine(nonEmpty, 'Provide at least one field to update');

export const listBusinessesQuery = z.object({
  search: z.string().trim().max(60).optional(),
  type: z.enum(BUSINESS_TYPES).optional(),
  city: z.string().trim().max(60).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
