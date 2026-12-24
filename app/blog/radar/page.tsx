import type { Metadata } from "next";
import Link from "next/link";
import { getNicheRadarPosts } from "@/lib/radar";

export const metadata: Metadata = {
  title: "趋势雷达目录 - AutoContent",
  description: "趋势雷达各期按日期排列，可从任意一期进入前后期。",
  alternates: { canonical: "/blog/radar" },
};

function formatDate(date: string) {
  const [y, m, d] = date.split("-");
  if (!y || !m || !d) return date;
  return `${y}.${m}.${d}`;
}

export default function RadarArchivePage() {
  const posts = [...getNicheRadarPosts()].reverse();

  return (
    <div className="min-h-screen">
      <section className="pt-16 md:pt-24 pb-12 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-[12px] font-mono tracking-[0.18em] uppercase mb-6 text-[var(--ink-muted)]">
            <Link href="/blog" className="hover:underline">
              博客
            </Link>
            {" · "}
            趋势雷达
          </div>
          <h1
            className="text-[28px] md:text-[34px] font-bold tracking-tight mb-3 text-[var(--ink)]"
            style={{ fontFamily: "var(--font-display-zh)" }}
          >
            趋势雷达目录
          </h1>
          <p className="text-[15px] md:text-[17px] leading-[1.7] text-[var(--ink-soft)]">
            按日期排列。每一期保留当时窗口里的判断，后来的变化写在该期的「后来怎样」。
          </p>
          <div className="h-[2px] mt-10" style={{ background: "var(--rule)" }} />
        </div>
      </section>

      <section className="px-6 pb-20">
        <div className="max-w-3xl mx-auto space-y-8">
          {posts.map((post, index) => {
            const newer = posts[index - 1];
            const older = posts[index + 1];
            return (
              <article key={post.slug} className="border-b pb-8" style={{ borderColor: "var(--divider)" }}>
                <div className="text-[12px] font-mono tracking-[0.12em] text-[var(--ink-muted)] mb-2">
                  {formatDate(post.date)}
                </div>
                <h2
                  className="text-[18px] md:text-[20px] font-semibold leading-[1.4] mb-2"
                  style={{ fontFamily: "var(--font-display-zh)" }}
                >
                  <Link href={`/blog/${post.slug}`} className="text-[var(--ink)] hover:text-[var(--accent)]">
                    {post.title}
                  </Link>
                </h2>
                {post.excerpt && (
                  <p className="text-[14px] leading-[1.7] text-[var(--ink-soft)] mb-3">{post.excerpt}</p>
                )}
                <div className="flex flex-wrap gap-4 text-[13px]">
                  {older ? (
                    <Link href={`/blog/${older.slug}`} className="text-[var(--accent)]">
                      ← 上一期
                    </Link>
                  ) : null}
                  {newer ? (
                    <Link href={`/blog/${newer.slug}`} className="text-[var(--accent)]">
                      下一期 →
                    </Link>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
