import { getAllPosts, type PostMeta } from "./posts";

export function isNicheRadar(slug: string) {
  return slug.startsWith("niche-radar-");
}

export function isWeeklyRadar(slug: string) {
  return slug.startsWith("weekly-radar-");
}

export function getNicheRadarPosts(): PostMeta[] {
  return getAllPosts()
    .filter((post) => isNicheRadar(post.slug))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function getRadarNeighbors(slug: string) {
  const posts = getNicheRadarPosts();
  const index = posts.findIndex((post) => post.slug === slug);
  if (index < 0) return { prev: null, next: null };
  return {
    prev: index > 0 ? posts[index - 1] : null,
    next: index < posts.length - 1 ? posts[index + 1] : null,
  };
}
