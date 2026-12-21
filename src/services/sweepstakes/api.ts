import { z } from 'zod';
import { publicRequestCredentials } from '../preview-public-request';
export const sweepstakeSlugSchema = z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const publicPathSchema = z.string().regex(/^\/sorteio-[a-z0-9]+(?:-[a-z0-9]+)*$/).max(109);
const mediaUrl = z.string().url().refine(value => ['https:', 'http:'].includes(new URL(value).protocol));
const variant = z.object({ url: mediaUrl, width: z.number().int().positive(), height: z.number().int().positive() });
const media = z.object({ id: z.string().uuid(), url: mediaUrl, width: z.number().int().positive(), height: z.number().int().positive(), variants: z.array(variant), altText: z.string(), focalX: z.number().min(0).max(1), focalY: z.number().min(0).max(1) });
const date = z.string().datetime({ offset: true });
export const entriesStateSchema = z.enum(['upcoming', 'open', 'paused', 'closed']);
const summary = z.object({ slug: sweepstakeSlugSchema, title: z.string(), summary: z.string(), publicPath: publicPathSchema, cover: media.nullable(), startsAt: date.nullable(), endsAt: date.nullable(), entriesState: entriesStateSchema, enrollmentEnabled: z.boolean(), winnerCount: z.number().int().positive(), alternateCount: z.number().int().nonnegative(), ruleVersion: z.number().int().positive() });
export const sweepstakeDetailSchema = summary.extend({ winners: z.array(z.object({ name: z.string().trim().min(1).max(220), registrationNumber: z.string().regex(/^[0-9]+$/).max(30) })).max(100).default([]), description: z.string(), prizeDescription: z.string(), gallery: z.array(media).max(6), regulation: z.string(), externalRequirements: z.string(), privacyNoticeUrl: z.string(), termsUrl: z.string().nullable(), enrollmentSlug: sweepstakeSlugSchema, redirectTo: publicPathSchema.nullable() });
export const sweepstakeCatalogSchema = z.object({ enabled: z.boolean(), items: z.array(summary), pagination: z.object({ page: z.number().int().positive(), pageSize: z.number().int().min(1).max(50), total: z.number().int().nonnegative(), totalPages: z.number().int().nonnegative() }) });
export type SweepstakeDetail = z.infer<typeof sweepstakeDetailSchema>;
export type SweepstakeCatalog = z.infer<typeof sweepstakeCatalogSchema>;
export type SweepstakeState = z.infer<typeof entriesStateSchema>;
export type SweepstakeMedia = z.infer<typeof media>;
export const sweepstakeLabels: Record<SweepstakeState, string> = { upcoming: 'Em breve', open: 'Inscrições abertas', paused: 'Inscrições pausadas', closed: 'Inscrições encerradas' };
export class SweepstakeRequestError extends Error { constructor(public status: number) { super('Não foi possível consultar os sorteios.'); } }
async function get(path: string, signal?: AbortSignal) {
  const response = await fetch('/api/listener-account/sweepstakes' + path, { signal, credentials: publicRequestCredentials(), cache: 'no-store', headers: { Accept: 'application/json', 'X-Listener-Client': 'web' } });
  if (!response.ok) throw new SweepstakeRequestError(response.status);
  return response.json();
}
export const sweepstakesApi = {
  async catalog(page = 1, state?: SweepstakeState, signal?: AbortSignal) {
    if (!Number.isSafeInteger(page) || page < 1 || page > 1000000) throw new Error('Página inválida');
    const query = new URLSearchParams({ page: String(page), pageSize: '12' });
    if (state) query.set('state', entriesStateSchema.parse(state));
    return sweepstakeCatalogSchema.parse(await get('?' + query, signal));
  },
  async detail(slug: string, signal?: AbortSignal) { return sweepstakeDetailSchema.parse(await get('/' + sweepstakeSlugSchema.parse(slug), signal)); },
};
