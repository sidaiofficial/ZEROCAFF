import { WORLD_195_COUNTRIES, type WorldCountryRecord } from '@/lib/admin/countries-195';

export function toCountrySlug(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export type CountryWithSlug = WorldCountryRecord & { slug: string };

export const WORLD_195_WITH_SLUGS: CountryWithSlug[] = WORLD_195_COUNTRIES.map((c) => ({
  ...c,
  slug: toCountrySlug(c.name),
})).sort((a, b) => a.name.localeCompare(b.name));

const SLUG_MAP = new Map<string, CountryWithSlug>();
const CODE_MAP = new Map<string, CountryWithSlug>();

for (const c of WORLD_195_WITH_SLUGS) {
  SLUG_MAP.set(c.slug, c);
  CODE_MAP.set(c.code.toUpperCase(), c);
}

export function getCountryBySlug(slug: string): CountryWithSlug | undefined {
  const norm = slug.trim().toLowerCase();
  return SLUG_MAP.get(norm) || CODE_MAP.get(norm.toUpperCase());
}

export function getCountrySlugByCode(code: string): string {
  return CODE_MAP.get(code.trim().toUpperCase())?.slug || code.trim().toLowerCase();
}
