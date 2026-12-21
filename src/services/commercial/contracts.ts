import { z } from 'zod';

export const inquirySchema = z.object({
  schemaVersion: z.literal(1),
  contact: z.object({
    name: z.string().trim().min(2).max(120),
    email: z.email().max(254).transform(value => value.toLowerCase()),
    company: z.string().trim().min(2).max(180),
    city: z.string().trim().min(2).max(120),
    phone: z.string().trim().max(24).nullable(),
    role: z.enum(['advertiser', 'agency', 'exploring']).nullable(),
  }).strict(),
  campaign: z.object({
    programId: z.uuid().nullable(),
    format: z.enum(['radio_spot', 'program_sponsorship', 'digital', 'studio_tv', 'custom']).nullable(),
    desiredPeriod: z.string().trim().max(180).nullable(),
    message: z.string().trim().max(2000).nullable(),
  }).strict(),
  preferences: z.object({ commercialUpdatesRequested: z.boolean() }).strict(),
  privacyVersion: z.literal('commercial-v1'),
}).strict();
export type CommercialInquiry = z.infer<typeof inquirySchema>;
export const receiptSchema = z.object({ receipt: z.string().min(8).max(100), status: z.literal('received') });

export function commercialDestination(configured: string | undefined): string {
  if (!configured?.trim()) return '/anuncie';
  try {
    const url = new URL(configured);
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') return '/anuncie';
    return url.origin;
  } catch { return '/anuncie'; }
}

export const commercialEntryUrl = commercialDestination(import.meta.env.VITE_COMMERCIAL_SITE_ORIGIN);
export const commercialCaptureEnabled = import.meta.env.VITE_COMMERCIAL_CAPTURE_ENABLED === 'true';

export async function submitCommercialInquiry(input: CommercialInquiry, idempotencyKey: string, signal: AbortSignal) {
  const body = inquirySchema.parse(input);
  const response = await fetch('/api/commercial/inquiries', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
    body: JSON.stringify(body), signal, credentials: 'omit',
  });
  if (!response.ok) throw new Error(response.status === 429 ? 'Muitas tentativas. Aguarde um pouco e tente novamente.' : 'Não foi possível registrar sua proposta. Seus dados continuam no formulário.');
  return receiptSchema.parse(await response.json());
}
