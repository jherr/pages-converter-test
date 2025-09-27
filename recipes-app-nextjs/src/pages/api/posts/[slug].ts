"use server";
import { NextApiRequest, NextApiResponse } from "next";
import { getPost, deletePost } from "../../../lib/blog";
import fs from "fs";
import path from "path";
import matter from "gray-matter";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { slug } = req.query;

  if (typeof slug !== "string") {
    return res.status(400).json({ error: "Invalid slug" });
  }

  try {
    if (req.method === "GET") {
      // Get full post with markdown content (not HTML)
      const postsDirectory = path.join(process.cwd(), "content/posts");
      const fullPath = path.join(postsDirectory, `${slug}.md`);

      if (!fs.existsSync(fullPath)) {
        return res.status(404).json({ error: "Post not found" });
      }

      const fileContents = fs.readFileSync(fullPath, "utf8");
      const { data, content } = matter(fileContents);

      const post = {
        slug,
        title: data.title || "",
        date: data.date || "",
        excerpt: data.excerpt || "",
        author: data.author || "",
        tags: data.tags || [],
        coverImage: data.coverImage,
        published: data.published ?? true,
        content, // Raw markdown content for editing
      };

      res.status(200).json(post);
    } else if (req.method === "DELETE") {
      deletePost(slug);
      res.status(200).json({
        success: true,
        message: "Post deleted successfully",
      });
    } else {
      res.status(405).json({ error: "Method not allowed" });
    }
  } catch (error) {
    console.error(
      `Error handling ${req.method || "unknown"} request for post ${slug}:`,
      error
    );
    res.status(500).json({
      error: `Failed to ${req.method?.toLowerCase() || "process"} post`,
    });
  }
}
