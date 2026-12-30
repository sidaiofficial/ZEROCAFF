import { z } from 'zod';

export const productFormSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug is required')
    .max(96)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and hyphens only'),
  sku: z.string().trim().min(2, 'SKU is required').max(48),
  barcode: z.string().trim().max(48).optional().default(''),
  category: z.string().trim().min(2).max(80).default('Caffeine-Free Coffee'),
  name: z.string().trim().min(2, 'Product name is required').max(160),
  nameHi: z.string().trim().max(160).optional().default(''),
  description: z.string().trim().max(2000).optional().default(''),
  netWeightG: z.coerce.number().int().min(1, 'Weight must be > 0 g').max(50000),
  priceInr: z.coerce.number().min(0, 'Price must be 0 or higher').max(1000000),
  compareAtInr: z.coerce.number().min(0).max(1000000).nullable().optional(),
  stock: z.coerce.number().int().min(0).max(1000000),
  lowStockThreshold: z.coerce.number().int().min(1).max(10000).default(15),
  status: z.enum(['active', 'draft', 'out_of_stock']),
  ingredients: z.string().trim().max(1000).optional().default(''),
  caffeineMg: z.coerce.number().min(0).max(1000).default(0),
  hsCode: z.string().trim().max(24).default('21013000'),
  countryOfOrigin: z.string().trim().length(2, 'Use 2-letter ISO code').default('IN'),
  batchNumber: z.string().trim().max(64).optional().default(''),
  manufacturingDate: z.string().optional().default(''),
  expiryDate: z.string().optional().default(''),
  seoTitle: z.string().trim().max(120).optional().default(''),
  seoDescription: z.string().trim().max(240).optional().default(''),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const couponFormSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, 'Code must be at least 3 characters')
    .max(32)
    .regex(/^[A-Z0-9_-]+$/i, 'Use letters, numbers, dashes, or underscores'),
  type: z.enum(['percentage', 'fixed_inr', 'free_shipping']),
  value: z.coerce.number().min(0, 'Value must be 0 or higher').max(100000),
  minOrderInr: z.coerce.number().min(0).max(1000000).default(0),
  maxUses: z.coerce.number().int().min(1).nullable().optional(),
  markets: z.string().trim().max(120).default('All Markets'),
  expiresOn: z.string().min(1, 'Expiry date is required'),
  isActive: z.boolean().default(true),
});

export type CouponFormValues = z.infer<typeof couponFormSchema>;

export const shippingZoneSchema = z.object({
  code: z.string().trim().min(2).max(16),
  name: z.string().trim().min(2).max(100),
  countries: z.string().trim().min(2, 'Provide comma-separated ISO country codes'),
  carrier: z.string().trim().min(2).max(80),
  baseFeeInr: z.coerce.number().min(0).max(100000),
  extra250gInr: z.coerce.number().min(0).max(50000),
  freeFromInr: z.coerce.number().min(0).nullable().optional(),
  etaDays: z.string().trim().min(1).max(40),
  codAvailable: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export type ShippingZoneValues = z.infer<typeof shippingZoneSchema>;

export const batchFormSchema = z.object({
  productName: z.string().trim().min(2),
  sku: z.string().trim().min(2),
  batchNumber: z.string().trim().min(2).max(64),
  warehouseCode: z.string().trim().min(2),
  quantity: z.coerce.number().int().min(0).max(1000000),
  manufacturedOn: z.string().min(1),
  expiresOn: z.string().min(1),
  status: z.enum(['active', 'quarantined', 'expiring_soon', 'depleted']),
});

export type BatchFormValues = z.infer<typeof batchFormSchema>;
