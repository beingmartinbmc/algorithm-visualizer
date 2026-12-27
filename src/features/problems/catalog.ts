// Metadata snapshot from https://github.com/Zanger67/leetcode-question-data
import data from './catalog.json';
import type { Problem } from './algorithms/model';

type CatalogRow = [number, string, string, Problem['difficulty'], string[], boolean];
export const catalog = (data as CatalogRow[]).map(([id, title, slug, difficulty, tags, premium]) => ({
  id, title, slug, difficulty, tags, premium,
}));
export const catalogById = new Map(catalog.map(p => [p.id, p]));

export function practiceUrl(slug: string) {
  return `https://leetcode.com/problems/${slug}/`;
}
