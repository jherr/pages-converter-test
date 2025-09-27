"use server";
import fs from "fs";
import path from "node:path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";

const postsDirectory = path.join(process.cwd(), "content/posts");

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  author: string;
  tags: string[];
  coverImage?: string;
  published: boolean;
  content: string;
}

export interface BlogPostMeta {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  author: string;
  tags: string[];
  coverImage?: string;
  published: boolean;
}

// Get all blog post slugs
export function getAllPostSlugs(): string[] {
  if (!fs.existsSync(postsDirectory)) {
    return [];
  }

  const fileNames = fs.readdirSync(postsDirectory);
  return fileNames
    .filter((fileName) => fileName.endsWith(".md"))
    .map((fileName) => fileName.replace(/\.md$/, ""));
}

// Get blog post metadata (without content)
export function getPostMeta(slug: string): BlogPostMeta | null {
  try {
    const fullPath = path.join(postsDirectory, `${slug}.md`);
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data } = matter(fileContents);

    return {
      slug,
      title: data.title || "",
      date: data.date || "",
      excerpt: data.excerpt || "",
      author: data.author || "",
      tags: data.tags || [],
      coverImage: data.coverImage,
      published: data.published ?? true,
    };
  } catch (error) {
    console.error(`Error reading post metadata for ${slug}:`, error);
    return null;
  }
}

// Get full blog post with content
export async function getPost(slug: string): Promise<BlogPost | null> {
  try {
    const fullPath = path.join(postsDirectory, `${slug}.md`);
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);

    // Convert markdown to HTML
    const processedContent = await remark()
      .use(html, { sanitize: false })
      .process(content);
    const contentHtml = processedContent.toString();

    return {
      slug,
      title: data.title || "",
      date: data.date || "",
      excerpt: data.excerpt || "",
      author: data.author || "",
      tags: data.tags || [],
      coverImage: data.coverImage,
      published: data.published ?? true,
      content: contentHtml,
    };
  } catch (error) {
    console.error(`Error reading post ${slug}:`, error);
    return null;
  }
}

// Get all published posts metadata, sorted by date (newest first)
export function getAllPostsMeta(): BlogPostMeta[] {
  const slugs = getAllPostSlugs();
  const posts = slugs
    .map((slug) => getPostMeta(slug))
    .filter((post): post is BlogPostMeta => post !== null && post.published)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  return posts;
}

// Get posts by tag
export function getPostsByTag(tag: string): BlogPostMeta[] {
  const allPosts = getAllPostsMeta();
  return allPosts.filter((post) =>
    post.tags.some((postTag) => postTag.toLowerCase() === tag.toLowerCase())
  );
}

// Create or update a blog post
export async function savePost(
  slug: string,
  postData: Omit<BlogPost, "slug" | "content"> & { content: string }
): Promise<void> {
  try {
    // Ensure directory exists
    if (!fs.existsSync(postsDirectory)) {
      fs.mkdirSync(postsDirectory, { recursive: true });
    }

    const { content, ...frontMatter } = postData;

    // Create the frontmatter
    const frontMatterString = matter.stringify(content, frontMatter);

    const fullPath = path.join(postsDirectory, `${slug}.md`);
    fs.writeFileSync(fullPath, frontMatterString, "utf8");
  } catch (error) {
    console.error(`Error saving post ${slug}:`, error);
    throw error;
  }
}

// Delete a blog post
export function deletePost(slug: string): void {
  try {
    const fullPath = path.join(postsDirectory, `${slug}.md`);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch (error) {
    console.error(`Error deleting post ${slug}:`, error);
    throw error;
  }
}

// Get recent posts
export function getRecentPosts(limit: number = 5): BlogPostMeta[] {
  const allPosts = getAllPostsMeta();
  return allPosts.slice(0, limit);
}

// Search posts
export function searchPosts(query: string): BlogPostMeta[] {
  const allPosts = getAllPostsMeta();
  const searchTerm = query.toLowerCase();

  return allPosts.filter(
    (post) =>
      post.title.toLowerCase().includes(searchTerm) ||
      post.excerpt.toLowerCase().includes(searchTerm) ||
      post.tags.some((tag) => tag.toLowerCase().includes(searchTerm))
  );
}
