import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkHtml from "remark-html";
import remarkGfm from "remark-gfm";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export type PostMeta = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
};

export type Post = PostMeta & { html: string };

function readAll() {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"))
    .map((file) => {
      const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
      const { data, content } = matter(raw);
      return {
        slug: file.replace(/\.mdx?$/, ""),
        data: data as Record<string, unknown>,
        content,
      };
    });
}

/** All posts, newest first. */
export function getAllPosts(): PostMeta[] {
  return readAll()
    .map(({ slug, data }) => ({
      slug,
      title: (data.title as string) ?? slug,
      date: (data.date as string) ?? "",
      summary: (data.summary as string) ?? "",
      tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
    }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

/** Single post with rendered HTML. */
export async function getPost(slug: string): Promise<Post | null> {
  const entry = readAll().find((p) => p.slug === slug);
  if (!entry) return null;

  const processed = await remark()
    .use(remarkGfm)
    .use(remarkHtml, { sanitize: false })
    .process(entry.content);

  return {
    slug: entry.slug,
    title: (entry.data.title as string) ?? entry.slug,
    date: (entry.data.date as string) ?? "",
    summary: (entry.data.summary as string) ?? "",
    tags: Array.isArray(entry.data.tags) ? (entry.data.tags as string[]) : [],
    html: processed.toString(),
  };
}

export function formatDate(input: string): string {
  if (!input) return "";
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return input;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
