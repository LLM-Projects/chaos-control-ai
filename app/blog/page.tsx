import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts, formatDate } from "@/lib/blog";
import Footer from "@/components/footer";

export const metadata: Metadata = {
  title: "Blog — Chaos Control AI",
  description:
    "Notes on running AI agents in production: architecture, reliability, and the operational details that decide whether an agent ships or stalls.",
};

export default function BlogIndex() {
  const posts = getAllPosts();

  return (
    <main className="flex min-h-screen flex-col items-center">
      <section className="w-full max-w-3xl px-6 pt-32 pb-16">
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Blog</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Notes on running AI agents in production — architecture, reliability, and
          the operational details that decide whether an agent ships or stalls.
        </p>

        <div className="mt-12 space-y-10">
          {posts.length === 0 && (
            <p className="text-muted-foreground">No posts yet.</p>
          )}

          {posts.map((post) => (
            <article key={post.slug} className="group">
              <Link href={`/blog/${post.slug}`} className="block">
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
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
                <h2 className="mt-2 text-2xl font-semibold tracking-tight transition-colors group-hover:text-primary">
                  {post.title}
                </h2>
                {post.summary && (
                  <p className="mt-2 text-muted-foreground">{post.summary}</p>
                )}
                <span className="mt-3 inline-block text-sm font-medium text-primary">
                  Read post →
                </span>
              </Link>
            </article>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
