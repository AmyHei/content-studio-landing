import type { Metadata } from "next";
import { MDXRemote } from "next-mdx-remote/rsc";
import { notFound } from "next/navigation";
import remarkGfm from "remark-gfm";
import { rehypeTableLabels } from "@/lib/rehype-table-labels";
import { getAllPosts, getPostBySlug } from "@/lib/posts";
import { ArticleHeader } from "../_components/article-header";
import { ArticleFooter } from "../_components/article-footer";
import { RadarNav } from "../_components/radar-nav";
import { TableLabels } from "../_components/table-labels";
import { mdxComponents } from "../_components/mdx-components";
import { isNicheRadar } from "@/lib/radar";

export function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "文章未找到" };
  return {
    title: `${post.title} - AutoContent`,
    description: post.excerpt,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      locale: "zh_CN",
      images: post.cover_image ? [{ url: post.cover_image }] : undefined,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  return (
    <div className="article-page min-h-screen">
      <ArticleHeader
        title={post.title}
        excerpt={post.excerpt}
        date={post.date}
        tags={isNicheRadar(post.slug) ? undefined : post.tags}
        coverImage={isNicheRadar(post.slug) ? null : post.cover_image}
        category={
          isNicheRadar(post.slug)
            ? "趋势雷达"
            : post.slug.startsWith("weekly-radar-")
              ? "关键词周报"
              : "文章"
        }
        archiveHref={isNicheRadar(post.slug) ? "/blog/radar" : undefined}
      />

      <article
        className={
          isNicheRadar(post.slug)
            ? "article-body article-body-radar max-w-[688px] mx-auto px-6"
            : "article-body max-w-[688px] mx-auto px-6"
        }
        style={{ color: "var(--ink)" }}
      >
        <TableLabels />
        <MDXRemote
          source={post.content}
          components={mdxComponents}
          options={{
            mdxOptions: {
              remarkPlugins: [remarkGfm],
              rehypePlugins: [rehypeTableLabels],
            },
            blockJS: false,
          }}
        />
        {isNicheRadar(post.slug) && post.cover_image ? (
          <img
            src={post.cover_image}
            alt={post.title}
            className="article-cover"
            style={{ width: "100%", height: "auto", borderRadius: 2, margin: "2.5rem 0 0" }}
          />
        ) : null}
        {isNicheRadar(post.slug) ? <RadarNav slug={post.slug} /> : null}
      </article>

      <ArticleFooter />
    </div>
  );
}
