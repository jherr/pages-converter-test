import { createFileRoute, Link } from "@tanstack/react-router";
import { getAllPosts } from "../lib/server-functions";
import {
  formatDate,
  formatDateRelative,
  calculateReadingTime,
} from "../lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Flavor Journal - Delicious recipes and cooking inspiration" },
      {
        name: "description",
        content: "Discover amazing recipes and cooking inspiration",
      },
    ],
  }),
  loader: () => getAllPosts(),
  component: HomePage,
});

function HomePage() {
  const posts = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Flavor Journal</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Delicious recipes and cooking inspiration
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/search"
                className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <svg
                  className="mr-2 w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                Search
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Admin
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-12">
          {posts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400 text-lg">
                No recipes found.{" "}
                <Link to="/admin" className="text-blue-600 hover:underline">
                  Create your first recipe
                </Link>
                .
              </p>
            </div>
          ) : (
            posts.map((post) => (
              <article
                key={post.slug}
                className="border-b border-gray-200 dark:border-gray-800 pb-12 last:border-b-0"
              >
                <div className="flex flex-col space-y-4">
                  {/* Post Header */}
                  <div className="space-y-2">
                    <Link
                      to="/posts/$slug"
                      params={{ slug: post.slug }}
                      className="block group"
                    >
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {post.title}
                      </h2>
                    </Link>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                      <span>{formatDate(post.date)}</span>
                      <span>•</span>
                      <span>{formatDateRelative(post.date)}</span>
                      <span>•</span>
                      <span>By {post.author}</span>
                      <span>•</span>
                      <span>{calculateReadingTime(post.excerpt)}</span>
                    </div>
                  </div>

                  {/* Post Excerpt */}
                  <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">
                    {post.excerpt}
                  </p>

                  {/* Tags */}
                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Read More Link */}
                  <div className="pt-2">
                    <Link
                      to="/posts/$slug"
                      params={{ slug: post.slug }}
                      className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
                    >
                      Read full recipe
                      <svg
                        className="ml-2 w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </Link>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 mt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600 dark:text-gray-400">
            <p>
              &copy; 2024 Flavor Journal. Sharing culinary adventures and tasty
              recipes.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
