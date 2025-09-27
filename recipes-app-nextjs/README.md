# DevBlog - A Modern Blog Application

A feature-rich blog application built with Next.js, TypeScript, and Tailwind CSS that supports markdown content, image uploads, and server-side rendering.

## Features

✨ **Core Features:**

- Server-side rendering (SSR) for home page and individual posts
- Markdown content support with frontmatter metadata
- Dark theme with automatic system preference detection
- Responsive design for all screen sizes
- SEO-friendly with proper meta tags

🔧 **Admin Features:**

- Full admin interface for managing blog posts
- Rich markdown editor with live preview
- Image upload functionality (up to 5MB)
- Create, edit, and delete blog posts
- Draft/publish status control
- Tag management

📝 **Content Features:**

- Markdown posts stored in local `content/posts` directory
- Frontmatter support for metadata (title, date, author, tags, etc.)
- Automatic slug generation from titles
- Reading time estimation
- Tag-based categorization

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm

### Installation

1. Install dependencies:

```bash
pnpm install
```

2. Start the development server:

```bash
pnpm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
├── content/posts/          # Markdown blog posts
├── public/images/uploads/   # Uploaded images
├── src/
│   ├── components/         # React components
│   ├── lib/               # Utility functions and blog logic
│   ├── pages/             # Next.js pages and API routes
│   │   ├── admin/         # Admin interface
│   │   ├── api/           # API endpoints
│   │   └── posts/         # Dynamic blog post pages
│   └── styles/           # Global styles
```

## Usage

### Viewing Blog Posts

- Visit the home page to see all published posts
- Click on any post title to read the full article
- Posts are automatically sorted by date (newest first)

### Admin Interface

1. Navigate to `/admin` to access the admin panel
2. **All Posts Tab**: View, edit, and delete existing posts
3. **Create New Post Tab**: Write new blog posts

### Writing Posts

1. In the admin interface, click "Create New Post"
2. Fill in the post metadata:
   - **Title**: Will auto-generate a URL slug
   - **Author**: Post author name
   - **Excerpt**: Brief description shown on the home page
   - **Tags**: Comma-separated list of tags
   - **Cover Image**: Upload an image or provide a URL
   - **Published**: Toggle to publish immediately or save as draft
3. Write your content using the markdown editor
4. Click "Create Post" to save

### Image Uploads

- Click the "Upload Image" button in the cover image field or markdown editor
- Supports: JPG, PNG, GIF, WebP formats
- Maximum file size: 5MB
- Images are stored in `public/images/uploads/`

## Content Format

Blog posts use markdown with YAML frontmatter:

```markdown
---
title: "Your Post Title"
date: "2024-01-15"
excerpt: "A brief description of your post"
author: "Author Name"
tags: ["Next.js", "React", "TypeScript"]
coverImage: "/images/uploads/cover.jpg"
published: true
---

# Your Post Content

Write your blog post content here using **markdown** syntax.

## Subheading

- Bullet points
- More content
- Code blocks supported

\`\`\`javascript
console.log("Hello, world!");
\`\`\`
```

## API Routes

- `GET|POST /api/posts` - List and create posts
- `GET|DELETE /api/posts/[slug]` - Get and delete specific posts
- `POST /api/upload/image` - Upload images

## Styling and Theming

- Built with Tailwind CSS v4
- Dark theme support with system preference detection
- Responsive design for mobile and desktop
- Custom styling for markdown content rendering

## Deployment

1. Build the application:

```bash
pnpm run build
```

2. Start the production server:

```bash
pnpm run start
```

## Sample Content

The application comes with 3 sample blog posts to get you started:

- Getting Started with Next.js
- Mastering TypeScript
- React Performance Tips

## License

MIT License - feel free to use this project for your own blog!
