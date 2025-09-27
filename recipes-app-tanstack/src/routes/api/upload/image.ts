import { createFileRoute } from "@tanstack/react-router";
import { json } from "@tanstack/react-start";
import { uploadImage } from "../../../lib/server-functions";

export const Route = createFileRoute("/api/upload/image")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const formData = await request.formData();
          const result = await uploadImage({ data: formData });
          return json(result);
        } catch (error: any) {
          console.error("Upload API error:", error);

          if (error.message === "File too large. Maximum size is 5MB.") {
            return json({ error: error.message }, { status: 400 });
          }

          return json(
            { error: error.message || "Failed to upload file" },
            { status: 500 }
          );
        }
      },
    },
  },
});

// This route provides API endpoint compatibility with the original Next.js upload endpoint
// Note: Could also be implemented as a server function instead for better type safety
