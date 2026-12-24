import Link from "next/link";
import { getRadarNeighbors } from "@/lib/radar";

export function RadarNav({ slug }: { slug: string }) {
  const { prev, next } = getRadarNeighbors(slug);
  if (!prev && !next) return null;

  return (
    <nav className="radar-nav" aria-label="趋势雷达前后期">
      {prev ? (
        <Link href={`/blog/${prev.slug}`}>← 上一期 {prev.date.replaceAll("-", ".")}</Link>
      ) : (
        <span />
      )}
      <Link href="/blog/radar">全部期数</Link>
      {next ? (
        <Link href={`/blog/${next.slug}`}>下一期 {next.date.replaceAll("-", ".")} →</Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
