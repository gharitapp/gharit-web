/*
 * Gharit pricing — typed port of assets/js/gharit-pricing-api.js.
 * Loads the live article catalog + pricing from the public API and shapes it
 * for rendering. Isomorphic: usable at build time (Astro) or in a client island.
 *
 *   API → transform → { serviceTypes, categories, byCategory }
 *
 * Amounts come from the API in the same unit the legacy renderer used (rupees);
 * we pass them through untouched so behaviour matches the current site.
 */

export const ARTICLES_API = 'https://api.gharitapp.com/v1/articles';

const SERVICE_ORDER = [
  'IRONING',
  'DRY_CLEANING',
  'WET_CLEANING',
  'ROLL_PRESS',
  'PETROL_WASH',
  'CUSTOM',
] as const;

const CATEGORY_ORDER = ['MENS', 'WOMENS', 'KIDS', 'SHOES', 'BAGS', 'HOUSEHOLDS'] as const;

const CATEGORY_LABELS: Record<string, string> = {
  MENS: "Men's",
  WOMENS: "Women's",
  KIDS: 'Kids',
  SHOES: 'Shoes',
  BAGS: 'Bags',
  HOUSEHOLDS: 'Household',
};

export type ServiceType = string;

export interface ApiArticlePricing {
  serviceType: ServiceType;
  amount: number;
}
export interface ApiArticle {
  id: string;
  name: string;
  category?: string;
  description?: string;
  imageURL?: string | null;
  articlePricing?: ApiArticlePricing[];
}
export interface ApiResponse {
  serviceMap?: Record<string, string>;
  articles: ApiArticle[];
}

export interface PricingItem {
  name: string;
  code: string;
  img: string | null;
  desc: string;
  categoryName: string;
  /** serviceType → amount */
  pricing: Record<string, number>;
}
export interface Category {
  id: string;
  label: string;
}
export interface PricingData {
  serviceTypes: ServiceType[];
  serviceMap: Record<string, string>;
  categories: Category[];
  byCategory: Record<string, PricingItem[]>;
}

/** GitHub blob URLs → raw, so <img> can load them. Matches legacy behaviour. */
export function directImageUrl(url: string | null | undefined): string {
  if (!url) return 'https://placehold.co/150x150?text=No+Image';
  if (url.includes('github.com') && url.includes('/blob/')) {
    return url.replace('github.com', 'raw.githubusercontent.com').replace('/blob/', '/');
  }
  return url;
}

export function transform(data: ApiResponse): PricingData {
  const serviceMap = data.serviceMap ?? {};

  const seen: Record<string, boolean> = {};
  for (const art of data.articles) {
    for (const p of art.articlePricing ?? []) seen[p.serviceType] = true;
  }
  const serviceTypes = SERVICE_ORDER.filter((k) => seen[k] && serviceMap[k]);

  const byCategory: Record<string, PricingItem[]> = {};
  for (const art of data.articles) {
    const cat = art.category || 'OTHER';
    (byCategory[cat] ??= []).push({
      name: art.name,
      code: art.id,
      img: art.imageURL ?? null,
      desc: (art.description ?? '').trim().replace(/\n/g, ' '),
      categoryName: CATEGORY_LABELS[cat] ?? cat,
      pricing: Object.fromEntries(
        (art.articlePricing ?? []).map((p) => [p.serviceType, p.amount]),
      ),
    });
  }

  const categories: Category[] = CATEGORY_ORDER.filter(
    (id) => byCategory[id]?.length,
  ).map((id) => ({ id, label: CATEGORY_LABELS[id] ?? id }));
  for (const id of Object.keys(byCategory)) {
    if (!CATEGORY_ORDER.includes(id as (typeof CATEGORY_ORDER)[number])) {
      categories.push({ id, label: CATEGORY_LABELS[id] ?? id });
    }
  }

  return { serviceTypes, serviceMap, categories, byCategory };
}

/** Fetch + transform. Throws on network/HTTP error so callers can show a fallback. */
export async function fetchPricing(signal?: AbortSignal): Promise<PricingData> {
  const res = await fetch(ARTICLES_API, { signal });
  if (!res.ok) throw new Error(`articles API ${res.status}`);
  return transform((await res.json()) as ApiResponse);
}
