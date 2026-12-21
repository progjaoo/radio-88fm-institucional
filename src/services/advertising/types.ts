import { z } from "zod";

const imageVariantSchema = z.strictObject({
  imageUrl: z.url(),
  altText: z.string().trim().min(2).max(220),
  backgroundColor: z.string().regex(/^#[\da-f]{6}$/i),
});
const publicCommon = {
  id: z.uuid(),
  order: z.number().int().min(1).max(100),
  displayDurationMs: z.number().int().min(2000).max(30000).optional(),
  transitionDurationMs: z.number().int().min(0).max(1000).optional(),
  startsAt: z.iso.datetime({ offset: true }),
  endsAt: z.iso.datetime({ offset: true }).nullable(),
};
const paletteToken = z.enum(["radio-blue", "radio-yellow", "neutral-dark", "neutral-light"]);
const accessibleForegrounds: Record<z.infer<typeof paletteToken>, readonly z.infer<typeof paletteToken>[]> = {
  "radio-blue": ["neutral-light"],
  "radio-yellow": ["neutral-dark"],
  "neutral-dark": ["neutral-light", "radio-yellow"],
  "neutral-light": ["neutral-dark", "radio-blue"],
};
function validateTextContrast(
  item: { contentType: string; backgroundToken?: string; foregroundToken?: string },
  context: z.RefinementCtx,
) {
  if (item.contentType !== "text" || !item.backgroundToken || !item.foregroundToken) return;
  const allowed = accessibleForegrounds[item.backgroundToken as keyof typeof accessibleForegrounds] ?? [];
  if (!allowed.includes(item.foregroundToken as (typeof allowed)[number])) {
    context.addIssue({ code: "custom", path: ["foregroundToken"], message: "Combination has insufficient text contrast." });
  }
}

export const headerAdvertisementItemSchema = z.discriminatedUnion("contentType", [
  z.strictObject({ ...publicCommon, contentType: z.literal("image"), desktop: imageVariantSchema, mobile: imageVariantSchema }),
  z.strictObject({
    ...publicCommon,
    contentType: z.literal("text"),
    desktopText: z.string().trim().min(1).max(120),
    mobileText: z.string().trim().min(1).max(60).nullable(),
    backgroundToken: paletteToken,
    foregroundToken: paletteToken,
    fontToken: z.enum(["body", "display"]),
  }),
]).superRefine(validateTextContrast);

export const headerAdvertisementDeliverySchema = z.strictObject({
  revision: z.string().min(1).max(128),
  serverNow: z.iso.datetime({ offset: true }),
  nextRevalidateAt: z.iso.datetime({ offset: true }),
  items: z.array(headerAdvertisementItemSchema).max(100),
});

export type HeaderAdvertisement = z.infer<typeof headerAdvertisementItemSchema>;
export type HeaderAdvertisementDelivery = z.infer<typeof headerAdvertisementDeliverySchema>;
