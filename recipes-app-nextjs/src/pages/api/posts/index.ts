import { NextApiRequest, NextApiResponse } from "next";
import { savePost } from "../../../lib/blog";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const {
      slug,
      title,
      excerpt,
      author,
      tags,
      coverImage,
      content,
      published,
    } = req.body;

    // Validate required fields
    if (!slug || !title || !excerpt || !author || !content) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Create post data with current date
    const postData = {
      title,
      date: new Date().toISOString().split("T")[0], // YYYY-MM-DD format
      excerpt,
      author,
      tags: Array.isArray(tags) ? tags : [],
      coverImage: coverImage || undefined,
      published: Boolean(published),
      content,
    };

    await savePost(slug, postData);

    res.status(200).json({
      success: true,
      message: "Post saved successfully",
      slug,
    });
  } catch (error) {
    console.error("Error saving post:", error);
    res.status(500).json({ error: "Failed to save post" });
  }
}
