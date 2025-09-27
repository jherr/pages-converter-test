import { createServerFn } from "@tanstack/react-start";
import {
  getAllPostsMeta,
  getPost,
  savePost,
  deletePost,
  searchPosts,
} from "./blog";
import { BlogPostMeta, BlogPost } from "./blog";
import fs from "fs";
import path from "path";
import { Buffer } from "buffer";

// Get all posts metadata
export const getAllPosts = createServerFn({
  method: "GET",
}).handler(async () => {
  try {
    const posts = getAllPostsMeta();
    return posts;
  } catch (error) {
    console.error("Error fetching posts:", error);
    return [] as BlogPostMeta[];
  }
});

// Get a single post by slug
export const getPostBySlug = createServerFn({
  method: "GET",
})
  .inputValidator((data: { slug: string }) => data)
  .handler(async (ctx) => {
    try {
      const post = await getPost(ctx.data.slug);
      if (!post || !post.published) {
        throw new Error("Post not found");
      }
      return post;
    } catch (error) {
      console.error(`Error fetching post ${ctx.data.slug}:`, error);
      throw new Error("Post not found");
    }
  });

// Search posts
export const searchRecipes = createServerFn({
  method: "GET",
})
  .inputValidator((data: { query: string }) => data)
  .handler(async (ctx) => {
    try {
      const { query } = ctx.data;

      if (!query || query.length < 2) {
        throw new Error("Search query must be at least 2 characters");
      }

      const results = searchPosts(query);

      return {
        query,
        results,
        count: results.length,
      };
    } catch (error) {
      console.error("Search error:", error);
      throw error;
    }
  });

// Create or update a post
export const saveRecipe = createServerFn({
  method: "POST",
})
  .inputValidator(
    (data: {
      slug: string;
      title: string;
      excerpt: string;
      author: string;
      tags: string[];
      coverImage?: string;
      content: string;
      published: boolean;
    }) => data
  )
  .handler(async (ctx) => {
    try {
      const { slug, ...postData } = ctx.data;

      // Validate required fields
      if (
        !slug ||
        !postData.title ||
        !postData.excerpt ||
        !postData.author ||
        !postData.content
      ) {
        throw new Error("Missing required fields");
      }

      // Create post data with current date
      const postToSave = {
        ...postData,
        date: new Date().toISOString().split("T")[0], // YYYY-MM-DD format
        tags: Array.isArray(postData.tags) ? postData.tags : [],
      };

      await savePost(slug, postToSave);

      return {
        success: true,
        message: "Post saved successfully",
        slug,
      };
    } catch (error) {
      console.error("Error saving post:", error);
      throw new Error("Failed to save post");
    }
  });

// Delete a post
export const deleteRecipe = createServerFn({
  method: "DELETE",
})
  .inputValidator((data: { slug: string }) => data)
  .handler(async (ctx) => {
    try {
      deletePost(ctx.data.slug);
      return {
        success: true,
        message: "Post deleted successfully",
      };
    } catch (error) {
      console.error(`Error deleting post ${ctx.data.slug}:`, error);
      throw new Error("Failed to delete post");
    }
  });

// Get post for editing (returns raw markdown)
export const getPostForEditing = createServerFn({
  method: "GET",
})
  .inputValidator((data: { slug: string }) => data)
  .handler(async (ctx) => {
    try {
      const postsDirectory = path.join(process.cwd(), "content/posts");
      const fullPath = path.join(postsDirectory, `${ctx.data.slug}.md`);

      if (!fs.existsSync(fullPath)) {
        throw new Error("Post not found");
      }

      const matter = await import("gray-matter");
      const fileContents = fs.readFileSync(fullPath, "utf8");
      const { data, content } = matter.default(fileContents);

      const post = {
        slug: ctx.data.slug,
        title: data.title || "",
        date: data.date || "",
        excerpt: data.excerpt || "",
        author: data.author || "",
        tags: data.tags || [],
        coverImage: data.coverImage,
        published: data.published ?? true,
        content, // Raw markdown content for editing
      };

      return post;
    } catch (error) {
      console.error(`Error loading post for editing ${ctx.data.slug}:`, error);
      throw new Error("Failed to load post");
    }
  });

// Upload image
export const uploadImage = createServerFn({
  method: "POST",
})
  .inputValidator((formData: FormData) => formData)
  .handler(async (ctx) => {
    try {
      const file = ctx.data.get("image") as File;

      if (!file) {
        throw new Error("No file uploaded");
      }

      // Validate file type
      if (!file.type.startsWith("image/")) {
        throw new Error("Only image files are allowed");
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        throw new Error("File too large. Maximum size is 5MB.");
      }

      // Create upload directory
      const uploadDir = path.join(process.cwd(), "public", "images", "uploads");
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      // Generate unique filename
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.name);
      const name = path
        .basename(file.name, ext)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");

      const filename = `${name}-${uniqueSuffix}${ext}`;
      const filePath = path.join(uploadDir, filename);

      // Save file
      const buffer = Buffer.from(await file.arrayBuffer());
      fs.writeFileSync(filePath, buffer);

      const fileUrl = `/images/uploads/${filename}`;

      return {
        success: true,
        url: fileUrl,
        filename,
        size: file.size,
      };
    } catch (error: any) {
      console.error("Upload error:", error);
      throw new Error(error.message || "Failed to upload file");
    }
  });
