import { z } from 'zod';
import { nonEmpty } from './business.validators.js';

export const createServiceSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).optional(),
  durationMinutes: z.number().int().min(5).max(480),
  price: z.number().min(0).max(1000000),
});

export const updateServiceSchema = createServiceSchema
  .partial()
  .extend({ isActive: z.boolean().optional() })
  .refine(nonEmpty, 'Provide at least one field to update');
