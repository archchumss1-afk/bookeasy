import { z } from 'zod';
import { TIME_REGEX } from '../config/constants.js';

const timeRange = z
  .object({
    dayOfWeek: z.number().int().min(0).max(6),
    startTime: z.string().regex(TIME_REGEX, 'Use 24h format HH:mm'),
    endTime: z.string().regex(TIME_REGEX, 'Use 24h format HH:mm'),
  })
  .refine((r) => r.endTime > r.startTime, {
    message: 'endTime must be after startTime',
    path: ['endTime'],
  });

// The whole weekly schedule is sent at once and replaces the old one
export const availabilitySchema = z
  .object({ schedule: z.array(timeRange).max(28) })
  .superRefine((data, ctx) => {
    const byDay = {};
    data.schedule.forEach((range, index) => {
      (byDay[range.dayOfWeek] ??= []).push({ ...range, index });
    });
    for (const ranges of Object.values(byDay)) {
      ranges.sort((a, b) => a.startTime.localeCompare(b.startTime));
      for (let i = 1; i < ranges.length; i++) {
        if (ranges[i].startTime < ranges[i - 1].endTime) {
          ctx.addIssue({
            code: 'custom',
            message: 'Time ranges on the same day must not overlap',
            path: ['schedule', ranges[i].index],
          });
        }
      }
    }
  });
