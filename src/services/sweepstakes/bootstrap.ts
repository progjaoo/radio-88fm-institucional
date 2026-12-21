import { z } from 'zod';
import { sweepstakeCatalogSchema, sweepstakeDetailSchema } from './api';
export const SWEEPSTAKES_BOOTSTRAP_ID = 'radio88-sweepstakes';
export const sweepstakesBootstrapSchema = z.object({ catalog: sweepstakeCatalogSchema.optional(), pages: z.record(z.string(), sweepstakeDetailSchema).optional() });
export type InitialSweepstakes = z.infer<typeof sweepstakesBootstrapSchema>;
export function serializeSweepstakesBootstrap(value: InitialSweepstakes): string {
  return JSON.stringify(sweepstakesBootstrapSchema.parse(value)).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}
export function readSweepstakesBootstrap(value?: string | null): InitialSweepstakes {
  if (!value || value.length > 2_000_000) return {};
  try { return sweepstakesBootstrapSchema.parse(JSON.parse(value)); } catch { return {}; }
}
