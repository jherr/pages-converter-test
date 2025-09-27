import { NextApiRequest, NextApiResponse } from "next";
import { searchPosts } from "../../lib/blog";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { q } = req.query;

    if (!q || typeof q !== "string") {
      return res.status(400).json({ error: "Search query is required" });
    }

    if (q.length < 2) {
      return res
        .status(400)
        .json({ error: "Search query must be at least 2 characters" });
    }

    const results = searchPosts(q);

    res.status(200).json({
      query: q,
      results,
      count: results.length,
    });
  } catch (error) {
    console.error("Search API error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
