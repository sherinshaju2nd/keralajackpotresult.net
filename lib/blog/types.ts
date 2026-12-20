/** Shape of a guide (blog post). Data only, shared by the post files and the pages. */

export const BLOG_CATEGORIES = ["Guides", "Explainers", "Safety", "Background"] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export interface BlogAuthor {
  /** URL-safe id. */
  id: string;
  name: string;
  role: string;
  bio: string;
  /** Photo in /public (square). */
  photo: string;
  /** Larger square photo for structured data. */
  photoLarge: string;
}

export interface BlogPost {
  /** URL segment: the post lives at /blog/<slug>. */
  slug: string;
  /** The <h1> of the page. */
  title: string;
  /** The <title> tag, used as written (no site-name suffix). */
  metaTitle: string;
  /** Meta description. */
  description: string;
  category: BlogCategory;
  /** Focus keywords (meta keywords and the BlogPosting schema). */
  keywords: string[];
  /** YYYY-MM-DD */
  published: string;
  /** YYYY-MM-DD, printed as "Last updated". */
  updated: string;
  /** Writer of the guide; the default author when left out. */
  author?: BlogAuthor;
  /**
   * The article in a small Markdown subset (see lib/blog/markdown.tsx): "## " headings, paragraphs,
   * "- " and "1. " lists, "|" tables, "> " notes, **bold** and [links](target). A link target is a
   * site path ("/disclaimer"), another guide ("blog:<slug>"), a lottery page ("lottery:KR"), the
   * contact address ("mailto:") or a full https:// address.
   */
  body: string;
}
