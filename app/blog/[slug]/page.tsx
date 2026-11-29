import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPosts, getPost, formatDate } from "@/lib/blog";
import Footer from "@/components/footer";

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Post not found — Chaos Control AI" };
  return {
    title: `${post.title} — Chaos Control AI`,
    description: post.summary,
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <main className="flex min-h-screen flex-col items-center">
      <article className="w-full max-w-3xl px-6 pt-32 pb-16">
        <Link
          href="/blog"
          className="text-sm font-medium text-muted-foreground hover:text-primary"
        >
          ← All posts
        </Link>

        <header className="mt-6">
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            {post.tags.length > 0 && (
              <span className="flex gap-2">
                {post.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-border px-2 py-0.5 text-xs"
                  >
                    {t}
                  </span>
                ))}
              </span>
            )}
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            {post.title}
          </h1>
          {post.summary && (
            <p className="mt-4 text-lg text-muted-foreground">{post.summary}</p>
          )}
        </header>

        <hr className="my-8 border-border" />

        <div
          className="prose prose-neutral dark:prose-invert max-w-none prose-headings:scroll-mt-24 prose-a:text-primary prose-pre:bg-muted prose-pre:text-foreground prose-code:before:content-none prose-code:after:content-none"
          dangerouslySetInnerHTML={{ __html: post.html }}
        />

        <hr className="my-10 border-border" />

        <Link
          href="/blog"
          className="text-sm font-medium text-muted-foreground hover:text-primary"
        >
          ← Back to all posts
        </Link>
      </article>
      <Footer />
    </main>
  );
}
