import { z } from 'zod';
import { notifyListenerIdentity } from './listener-identity';
const slugSchema=z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const promotionSchema=z.object({slug:slugSchema,title:z.string(),version:z.number().int().positive(),regulation:z.string(),externalRequirements:z.string(),winnerCount:z.number().int().min(1).max(100).optional(),alternateCount:z.number().int().min(0).max(100).optional(),enrollmentEnabled:z.boolean(),externalVerification:z.literal('manual_by_marketing')});
export const receiptSchema=z.object({receipt:z.string().uuid(),registrationNumber:z.string().regex(/^[1-9][0-9]*$/),ruleVersion:z.number().int().positive(),acceptedAt:z.string(),created:z.boolean()});
const paginationSchema = z.object({ page: z.number().int().positive(), pageSize: z.number().int().min(1).max(50), total: z.number().int().nonnegative(), totalPages: z.number().int().nonnegative() });
const date = z.string().datetime({ offset: true });
const catalogSchema = z.object({ enabled: z.boolean(), items: z.array(z.object({
  slug: slugSchema, title: z.string(), ruleVersion: z.number().int().positive(), winnerCount: z.number().int().positive(),
  alternateCount: z.number().int().nonnegative(), startsAt: date, endsAt: date.nullable(), enrollmentEnabled: z.boolean(),
})), pagination: paginationSchema });
export const ownEntriesSchema = z.object({ data: z.array(z.object({
  receipt: z.string().uuid(), registrationNumber: z.string().regex(/^[1-9][0-9]*$/), ruleVersion: z.number().int().positive(), acceptedAt: date,
  status: z.enum(["entered", "eligible", "withdrawn", "disqualified"]),
  campaign: z.object({ slug: slugSchema, title: z.string(), status: z.string(), startsAt: date, endsAt: date.nullable() }),
  result: z.object({
    status: z.enum(["provisional", "verification", "ready", "delivered", "replaced", "expired", "impeded"]),
    selectionKind: z.enum(["winner", "alternate"]), position: z.number().int().positive(),
    prize: z.object({ title: z.string(), pickupLocation: z.string(), pickupAddress: z.string(), pickupInstructions: z.string(), pickupDeadline: date, allowThirdParty: z.boolean() }).nullable(),
    delivery: z.object({ recipientKind: z.enum(["self", "third_party"]), deliveredAt: date }).nullable(),
  }).nullable(),
})), pagination: paginationSchema });
export type Promotion=z.infer<typeof promotionSchema>;
export type PromotionReceipt=z.infer<typeof receiptSchema>;
export type PromotionCatalog = z.infer<typeof catalogSchema>;
export type OwnPromotionEntries = z.infer<typeof ownEntriesSchema>;
export type OwnPromotionEntry = OwnPromotionEntries["data"][number];
export class PromotionRequestError extends Error {
  constructor(public readonly status: number) {
    super(status === 401 ? "Entre novamente para consultar suas inscrições."
      : status === 429 ? "Muitas tentativas. Aguarde um pouco e tente novamente."
      : status === 404 ? "Esta promoção não está disponível. Consulte as promoções atuais."
      : status === 409 ? "A situação da promoção mudou. Atualize a página e confira o regulamento."
      : "Não foi possível consultar as promoções. Verifique a conexão e tente novamente.");
  }
}
async function readPage(path: "promotions" | "promotion-entries", page: number, pageSize: number, signal?: AbortSignal) {
  if (!Number.isSafeInteger(page) || page < 1 || page > 1000000 || !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 50) throw new Error("Página inválida.");
  const query = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  const response = await fetch(`/api/listener-account/${path}?${query}`, { credentials: "same-origin", cache: "no-store", signal, headers: { Accept: "application/json", "X-Listener-Client": "web" } });
  if (!response.ok) { if (path === 'promotion-entries' && response.status === 401) notifyListenerIdentity('expired'); throw new PromotionRequestError(response.status); }
  return response.json();
}
async function request(slug:string,method:'GET'|'POST',version?:number,csrf?:string,signal?:AbortSignal) {
  const path=slugSchema.parse(slug);
  const response=await fetch(`/api/listener-account/promotions/${path}${method==='POST'?'/entries':''}`,{
    method,credentials:'same-origin',cache:'no-store',signal,
    headers:{'Content-Type':'application/json','X-Listener-Client':'web',...(csrf?{'X-CSRF-Token':csrf}:{})},
    ...(method==='POST'?{body:JSON.stringify({ruleVersion:version,accepted:true})}:{}),
  });
  if(!response.ok) { if (response.status === 401) notifyListenerIdentity('expired'); throw new PromotionRequestError(response.status); }
  return response.json();
}
export const promotionApi={
  async catalog(page=1,signal?:AbortSignal){return catalogSchema.parse(await readPage("promotions",page,12,signal));},
  async entries(page=1,signal?:AbortSignal){return ownEntriesSchema.parse(await readPage("promotion-entries",page,10,signal));},
  async get(slug:string,signal?:AbortSignal){return promotionSchema.parse(await request(slug,'GET',undefined,undefined,signal));},
  async enroll(slug:string,version:number,csrf:string){return receiptSchema.parse(await request(slug,'POST',version,csrf));},
};
