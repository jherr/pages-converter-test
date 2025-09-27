# Next.js Pages Router to TanStack Start Migration Guide

## Overview

This guide provides comprehensive instructions for migrating a Next.js application using the Pages Router to TanStack Start. It's designed to be used by LLMs (like Claude Sonnet) to perform automated migrations while maintaining full functionality.

> **Reference**: This guide works in conjunction with `TanStack-Start-React-Cookbook.md` which contains the core TanStack Start patterns and examples.

## Prerequisites

- Next.js app using Pages Router (not App Router)
- Node.js 18+ installed
- Understanding of React and TypeScript

## Migration Strategy

### 1. Initial Setup

#### Create TanStack Start Project

```bash
# Create new TanStack Start app in parallel to Next.js app
npm create @tanstack/start@latest <app-name>
# or
pnpm create @tanstack/start@latest <app-name>
```

#### Install Required Dependencies

Identify and install Next.js dependencies that will be needed:

```json
{
  "dependencies": {
    // From Next.js app, commonly needed:
    "date-fns": "^4.1.0",
    "gray-matter": "^4.0.3",
    "remark": "^15.0.1",
    "remark-html": "^16.0.1"
    // Note: Don't install Next.js specific packages
  }
}
```

### 2. Project Structure Mapping

#### Next.js → TanStack Start Structure

```
Next.js                          TanStack Start
-------                          --------------
pages/                     →     src/routes/
├── index.tsx              →     ├── index.tsx
├── about.tsx              →     ├── about.tsx
├── posts/                 →     ├── posts/
│   └── [slug].tsx         →     │   └── $slug.tsx
├── _app.tsx               →     src/routes/__root.tsx
├── _document.tsx          →     (handled by __root.tsx)
└── api/                   →     Option 1: src/routes/api/ (Server Routes)
    └── posts.ts           →     Option 2: src/lib/server-functions.ts
                                  (Choose based on use case)

components/                →     src/components/
lib/                       →     src/lib/
public/                    →     public/
styles/                    →     src/styles.css
```

### 3. Core Conversions

#### 3.1 Convert `_app.tsx` to `__root.tsx`

**Next.js `_app.tsx`:**

```tsx
import "@/styles/globals.css";
import type { AppProps } from "next/app";

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
```

**TanStack Start `__root.tsx`:**

```tsx
import { HeadContent, Scripts, createRootRoute } from "@tanstack/react-router";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Your App Title" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
```

#### 3.2 Convert Page Routes

**Next.js Page with `getServerSideProps`:**

```tsx
import { GetServerSideProps } from "next";

interface Props {
  data: any;
}

export default function Page({ data }: Props) {
  return <div>{/* Component */}</div>;
}

export const getServerSideProps: GetServerSideProps = async () => {
  const data = await fetchData();
  return { props: { data } };
};
```

**TanStack Start Route:**

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { fetchData } from "../lib/server-functions";

export const Route = createFileRoute("/")({
  loader: () => fetchData(),
  component: Page,
});

function Page() {
  const data = Route.useLoaderData();
  return <div>{/* Component */}</div>;
}
```

#### 3.3 Convert Dynamic Routes

**Next.js Dynamic Route (`[slug].tsx`):**

```tsx
export const getServerSideProps: GetServerSideProps = async ({ params }) => {
  const { slug } = params;
  const post = await getPost(slug as string);
  return { props: { post } };
};
```

**TanStack Start Dynamic Route (`$slug.tsx`):**

```tsx
export const Route = createFileRoute("/posts/$slug")({
  loader: ({ params }) => getPost({ data: params.slug }),
  component: PostPage,
});
```

### 4. API Routes Migration Options

TanStack Start provides two approaches for handling API functionality:

1. **Server Routes** (Direct API route equivalent)
2. **Server Functions** (RPC-style, recommended for app-to-server communication)

You should prefer API routes over server-functions to ensure that the application's architecture remains consistent with the original application. But add a comment to the API route that mentions that they could use a server function instead when appropriate.

#### 4.1 Option A: Using Server Routes (Direct API Equivalent)

**Next.js API Route:**

```tsx
// pages/api/posts.ts
import { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === "GET") {
    const posts = await getAllPosts();
    res.status(200).json(posts);
  } else if (req.method === "POST") {
    const post = await createPost(req.body);
    res.status(201).json(post);
  }
}
```

**TanStack Start Server Route:**

```tsx
// src/routes/api/posts.ts
import { createFileRoute } from "@tanstack/react-router";
import { json } from "@tanstack/react-start";

export const Route = createFileRoute("/api/posts")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const posts = await getAllPosts();
        return json(posts);
      },
      POST: async ({ request }) => {
        const body = await request.json();
        const post = await createPost(body);
        return json(post, { status: 201 });
      },
    },
  },
});
```

#### 4.2 Option B: Using Server Functions (Recommended for Internal APIs)

**TanStack Start Server Functions:**

```tsx
// src/lib/server-functions.ts
import { createServerFn } from "@tanstack/react-start";

export const getAllPosts = createServerFn({
  method: "GET",
}).handler(async () => {
  // Implementation
  return posts;
});

export const createPost = createServerFn({
  method: "POST",
})
  .inputValidator((data: PostData) => data)
  .handler(async (ctx) => {
    // Implementation using ctx.data
    return newPost;
  });
```

**Note**: Server Routes can also coexist with page components in the same file:

```tsx
// src/routes/api/posts.tsx
export const Route = createFileRoute("/api/posts")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        return json(await getAllPosts());
      },
      POST: async ({ request }) => {
        const body = await request.json();
        return json(await createPost(body));
      },
    },
  },
  component: PostsManagementPage, // Optional: Can have a page component too
});
```

**When to use each approach:**

- **Server Routes**: External APIs, webhooks, third-party integrations, RESTful endpoints
- **Server Functions**: Internal app-to-server communication, better type safety, RPC-style calls

#### 4.2 File Upload Conversion

**Next.js with Multer:**

```tsx
// Complex multer setup with middleware
```

**TanStack Start Native File Handling:**

```tsx
export const uploadImage = createServerFn({
  method: "POST",
})
  .inputValidator((formData: FormData) => formData)
  .handler(async (ctx) => {
    const file = ctx.data.get("image") as File;
    const buffer = Buffer.from(await file.arrayBuffer());
    // Save file using fs.writeFileSync
    return { url: fileUrl };
  });
```

### 5. Component Migration

#### 5.1 Link Component

**Next.js:**

```tsx
import Link from "next/link";
<Link href="/about">About</Link>
<Link href={`/posts/${slug}`}>Post</Link>
```

**TanStack Start:**

```tsx
import { Link } from "@tanstack/react-router";
<Link to="/about">About</Link>
<Link to="/posts/$slug" params={{ slug }}>Post</Link>
```

#### 5.2 Router Usage

**Next.js:**

```tsx
import { useRouter } from "next/router";
const router = useRouter();
router.push("/");
router.query.slug;
```

**TanStack Start:**

```tsx
import { useRouter, useParams } from "@tanstack/react-router";
const router = useRouter();
router.navigate({ to: "/" });
const { slug } = useParams({ from: "/posts/$slug" });
```

#### 5.3 Head/Meta Tags

**Next.js:**

```tsx
import Head from "next/head";
<Head>
  <title>Page Title</title>
  <meta name="description" content="Description" />
</Head>;
```

**TanStack Start:**

```tsx
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Page Title" },
      { name: "description", content: "Description" },
    ],
  }),
  component: Page,
});
```

### 6. Static Assets & Styling

#### 6.1 Public Directory

- Both frameworks use `/public` directory
- URLs remain the same: `/images/logo.png`

#### 6.2 CSS/Tailwind

**Next.js `globals.css`:**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

**TanStack Start `styles.css`:**

```css
@import "tailwindcss";

@layer base {
  body {
    @apply bg-white dark:bg-gray-900;
  }
}
```

**Import in `__root.tsx`:**

```tsx
import appCss from "../styles.css?url";
// Use in head links
```

### 7. Data Fetching Patterns

#### 7.1 Server-Side Data

**Pattern**: Always create server functions for data operations

```tsx
// src/lib/server-functions.ts
export const getData = createServerFn({
  method: "GET",
})
  .inputValidator((params: { id: string }) => params)
  .handler(async (ctx) => {
    // Access file system, database, etc.
    return data;
  });

// Use in route loader
export const Route = createFileRoute("/page")({
  loader: () => getData({ data: { id: "123" } }),
});
```

#### 7.2 Client-Side Updates

```tsx
function Component() {
  const router = useRouter();

  const handleUpdate = async () => {
    await updateData({ data: newData });
    router.invalidate(); // Refresh loader data
  };
}
```

### 8. Environment Variables

- Both use `.env.local` or `.env`
- Access via `process.env.VARIABLE_NAME` in server functions
- Client-side variables need `VITE_` prefix in TanStack Start

### 9. Common Patterns & Solutions

#### 9.1 Loading States

```tsx
export const Route = createFileRoute("/")({
  loader: async () => {
    // This automatically handles loading
    return await fetchData();
  },
  pendingComponent: () => <div>Loading...</div>,
  component: Page,
});
```

#### 9.2 Error Handling

```tsx
export const Route = createFileRoute("/")({
  loader: () => fetchData(),
  errorComponent: ({ error, reset }) => (
    <div>
      Error: {error.message}
      <button onClick={reset}>Retry</button>
    </div>
  ),
  component: Page,
});
```

#### 9.3 Form Handling

```tsx
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    await saveData({ data: formData });
    router.invalidate();
  } catch (error) {
    // Handle error
  }
};
```

### 10. Migration Checklist

#### Phase 1: Setup

- [ ] Create TanStack Start project
- [ ] Install necessary dependencies
- [ ] Copy non-Next.js specific dependencies

#### Phase 2: Structure

- [ ] Create `src/routes` directory structure
- [ ] Create `src/lib` for utilities and server functions
- [ ] Create `src/components` for React components
- [ ] Copy public assets

#### Phase 3: Core Files

- [ ] Convert `_app.tsx` → `__root.tsx`
- [ ] Set up global styles
- [ ] Configure meta tags and head content

#### Phase 4: Routes

- [ ] Convert all page components
- [ ] Convert dynamic routes (`[param]` → `$param`)
- [ ] Add loaders for server-side data

#### Phase 5: API/Server Functions

- [ ] Create server functions for all API routes
- [ ] Convert file upload handlers
- [ ] Handle authentication (if applicable)

#### Phase 6: Components

- [ ] Update all Link components
- [ ] Update router usage
- [ ] Fix import paths

#### Phase 7: Testing

- [ ] Test all routes
- [ ] Test data mutations
- [ ] Test file uploads
- [ ] Verify styling

### 11. Common Gotchas

1. **File naming**: `[slug].tsx` → `$slug.tsx`
2. **API routes**: Can use Server Routes (via `createFileRoute` with `server.handlers`) or Server Functions (recommended for internal APIs)
3. **Method validation**: Use `inputValidator` not `validator`
4. **DELETE operations**: May need to use POST method for server functions
5. **Router methods**: `router.push()` → `router.navigate()`
6. **Query params**: `router.query` → `useParams()`
7. **CSS imports**: Use `?url` suffix for stylesheet imports
8. **Environment variables**: Client-side needs `VITE_` prefix

### 12. Advanced Topics (To Be Covered Later)

- Authentication & Protected Routes
- Middleware Implementation
- Internationalization (i18n)
- Advanced Caching Strategies
- WebSocket Integration
- Server-Sent Events (SSE)

## Summary

This migration guide provides a systematic approach to converting Next.js Pages Router applications to TanStack Start. The key principles are:

1. **API routes can use Server Routes (via `server.handlers`) or Server Functions**
2. **File-based routing with different syntax** (`[param]` → `$param`)
3. **Loaders handle server-side data fetching**
4. **Components remain largely unchanged**
5. **TanStack Router provides similar but enhanced routing capabilities**

Always refer to the `TanStack-Start-React-Cookbook.md` for specific implementation patterns and examples.

---

_Version: 1.0_  
_Last Updated: December 2024_  
_Compatibility: TanStack Start v1.132+, Next.js Pages Router_
