import { useState, useEffect } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import {
  getAllPosts,
  saveRecipe,
  deleteRecipe,
  getPostForEditing,
} from "../lib/server-functions";
import { generateSlug } from "../lib/blog-utils";
import { formatDate } from "../lib/utils";
import ImageUploader from "../components/ImageUploader";

interface PostFormData {
  title: string;
  excerpt: string;
  author: string;
  tags: string;
  coverImage: string;
  content: string;
  published: boolean;
}

const initialFormData: PostFormData = {
  title: "",
  excerpt: "",
  author: "",
  tags: "",
  coverImage: "",
  content: "",
  published: true,
};

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin - Flavor Journal" }],
  }),
  loader: () => getAllPosts(),
  component: AdminPage,
});

function AdminPage() {
  const posts = Route.useLoaderData();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"list" | "create" | "edit">(
    "list"
  );
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [formData, setFormData] = useState<PostFormData>(initialFormData);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Auto-generate slug from title
  const generatedSlug = generateSlug(formData.title);

  const handleInputChange = (
    field: keyof PostFormData,
    value: string | boolean
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleTagsChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: value,
    }));
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingSlug(null);
  };

  const loadPostForEditing = async (slug: string) => {
    setIsLoading(true);
    try {
      const post = await getPostForEditing({ data: { slug } });
      setFormData({
        title: post.title,
        excerpt: post.excerpt,
        author: post.author,
        tags: post.tags.join(", "),
        coverImage: post.coverImage || "",
        content: post.content,
        published: post.published,
      });
      setEditingSlug(slug);
      setActiveTab("edit");
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "Failed to load recipe for editing",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    try {
      const slug = editingSlug || generatedSlug;
      const tags = formData.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0);

      const postData = {
        slug,
        title: formData.title,
        excerpt: formData.excerpt,
        author: formData.author,
        tags,
        coverImage: formData.coverImage || undefined,
        content: formData.content,
        published: formData.published,
      };

      await saveRecipe({ data: postData });

      setMessage({
        type: "success",
        text: editingSlug
          ? "Post updated successfully!"
          : "Post created successfully!",
      });
      resetForm();
      setActiveTab("list");
      // Refresh the data
      router.invalidate();
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "Failed to save recipe",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (slug: string) => {
    if (!confirm("Are you sure you want to delete this recipe?")) return;

    setIsLoading(true);
    try {
      await deleteRecipe({ data: { slug } });
      setMessage({ type: "success", text: "Recipe deleted successfully!" });
      // Refresh the data
      router.invalidate();
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "Failed to delete recipe",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Clear message after 5 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Recipe Admin</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Manage your recipes and cooking posts
              </p>
            </div>
            <Link
              to="/"
              className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              View Recipes
            </Link>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => {
                setActiveTab("list");
                resetForm();
              }}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === "list"
                  ? "border-blue-500 text-blue-600 dark:text-blue-400"
                  : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              All Recipes ({posts.length})
            </button>
            <button
              onClick={() => {
                setActiveTab("create");
                resetForm();
              }}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === "create"
                  ? "border-blue-500 text-blue-600 dark:text-blue-400"
                  : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              Create New Recipe
            </button>
            {activeTab === "edit" && (
              <button className="py-4 px-1 border-b-2 border-blue-500 text-blue-600 dark:text-blue-400 font-medium text-sm">
                Edit Recipe
              </button>
            )}
          </nav>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div
            className={`p-4 rounded-md ${
              message.type === "success"
                ? "bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-400 border border-green-200 dark:border-green-800"
                : "bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-400 border border-red-200 dark:border-red-800"
            }`}
          >
            {message.text}
          </div>
        </div>
      )}

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "list" && (
          <div className="space-y-6">
            {posts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400 text-lg">
                  No recipes found. Create your first recipe!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {posts.map((post) => (
                  <div
                    key={post.slug}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {post.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                          {post.excerpt}
                        </p>
                        <div className="flex items-center gap-4 mt-3 text-sm text-gray-500 dark:text-gray-400">
                          <span>{formatDate(post.date)}</span>
                          <span>By {post.author}</span>
                          <span
                            className={`px-2 py-1 rounded ${
                              post.published
                                ? "bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400"
                                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                            }`}
                          >
                            {post.published ? "Published" : "Draft"}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <Link
                          to="/posts/$slug"
                          params={{ slug: post.slug }}
                          className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
                        >
                          View
                        </Link>
                        <button
                          onClick={() => loadPostForEditing(post.slug)}
                          className="text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(post.slug)}
                          className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {(activeTab === "create" || activeTab === "edit") && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Title *
                </label>
                <input
                  type="text"
                  id="title"
                  required
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  className="mt-1 block w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                />
                {formData.title && (
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Slug: {generatedSlug}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="author"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Author *
                </label>
                <input
                  type="text"
                  id="author"
                  required
                  value={formData.author}
                  onChange={(e) => handleInputChange("author", e.target.value)}
                  className="mt-1 block w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="excerpt"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Excerpt *
                </label>
                <textarea
                  id="excerpt"
                  required
                  rows={3}
                  value={formData.excerpt}
                  onChange={(e) => handleInputChange("excerpt", e.target.value)}
                  className="mt-1 block w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                  placeholder="A brief description of your recipe..."
                />
              </div>

              <div>
                <label
                  htmlFor="tags"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Tags
                </label>
                <input
                  type="text"
                  id="tags"
                  value={formData.tags}
                  onChange={(e) => handleTagsChange(e.target.value)}
                  placeholder="Italian, Quick Meals, Vegetarian, Comfort Food"
                  className="mt-1 block w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Separate tags with commas
                </p>
              </div>

              <div>
                <label
                  htmlFor="coverImage"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Cover Image
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="url"
                    id="coverImage"
                    value={formData.coverImage}
                    onChange={(e) =>
                      handleInputChange("coverImage", e.target.value)
                    }
                    placeholder="https://example.com/image.jpg or use uploader"
                    className="flex-1 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                  />
                  <ImageUploader
                    onImageUploaded={(url) =>
                      handleInputChange("coverImage", url)
                    }
                  />
                </div>
                {formData.coverImage && (
                  <div className="mt-2">
                    <img
                      src={formData.coverImage}
                      alt="Cover preview"
                      className="h-32 w-auto rounded-md border border-gray-300 dark:border-gray-600"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = "none";
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center">
              <input
                id="published"
                type="checkbox"
                checked={formData.published}
                onChange={(e) =>
                  handleInputChange("published", e.target.checked)
                }
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label
                htmlFor="published"
                className="ml-2 block text-sm text-gray-700 dark:text-gray-300"
              >
                Publish immediately
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Content * (Markdown)
              </label>
              <div className="border border-gray-300 dark:border-gray-600 rounded-md overflow-hidden">
                <textarea
                  id="content"
                  required
                  rows={20}
                  value={formData.content}
                  onChange={(e) => handleInputChange("content", e.target.value)}
                  placeholder="Write your recipe content here using Markdown syntax..."
                  className="block w-full border-0 bg-white dark:bg-gray-800 px-3 py-2 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-0 resize-vertical markdown-editor-textarea"
                  style={{ minHeight: "400px" }}
                />
              </div>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                You can use Markdown syntax. For example: **bold text**,
                *italic*, `code`, links [text](url), etc.
              </p>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading
                  ? "Saving..."
                  : editingSlug
                  ? "Update Recipe"
                  : "Create Recipe"}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setActiveTab("list");
                }}
                className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
