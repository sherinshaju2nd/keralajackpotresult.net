import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/Link";
import ShareButton from "@/components/ShareButton";
import GuideCard, { CategoryPill } from "@/components/blog/GuideCard";
import GuideCover from "@/components/blog/GuideCover";
import { BLOG_PATH, BLOG_POSTS, blogPath, getPost, relatedPosts } from "@/lib/blog";
import { headingsOf, readingMinutes, renderMarkdown } from "@/lib/blog/markdown";
import { LOCALES, LOCALE_META } from "@/lib/i18n/config";
import { formatDate } from "@/lib/i18n/format";
import { getLocale, initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { SITE_URL, absoluteUrl, pageMetadata, site } from "@/lib/site";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";

interface PostPageProps {
  params: Promise<{ lang: string; slug: string }>;
}

/** Every guide is built ahead; any other slug is a 404. */
export const dynamicParams = false;

export const generateStaticParams = (): { lang: string; slug: string }[] =>
  LOCALES.flatMap((lang) => BLOG_POSTS.map(({ slug }) => ({ lang, slug })));

/** Share picture of a guide (JPEG, because not every app reads WebP). */
const coverUrl = (slug: string): string => absoluteUrl(`${blogPath(slug)}.jpg`);

export const generateMetadata = async ({ params }: PostPageProps): Promise<Metadata> => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  const post = getPost((await params).slug);
  if (!post) return {};
  const base = pageMetadata({
    title: post.metaTitle,
    description: post.description,
    path: blogPath(post.slug),
    absoluteTitle: true,
  });
  const image = { url: coverUrl(post.slug), width: 1200, height: 630, alt: post.title };
  return {
    ...base,
    keywords: post.keywords,
    twitter: { ...base.twitter, images: [image] },
    openGraph: {
      ...base.openGraph,
      images: [image],
      type: "article",
      publishedTime: post.published,
      modifiedTime: post.updated,
      section: post.category,
      tags: post.keywords,
    },
  };
};

const PostPage = async ({ params }: PostPageProps) => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  const post = getPost((await params).slug);
  if (!post) notFound();

  const path = blogPath(post.slug);
  const toc = headingsOf(post.body);
  const related = relatedPosts(post, 3);
  const minutes = readingMinutes(post.body);
  const wasUpdated = post.updated !== post.published;

  return (
    <div className="blog-page">
      <header className="post-hero" data-cat={post.category.toLowerCase()}>
        <div className="wrap">
          <Breadcrumbs
            items={[
              { label: t("Guides"), path: BLOG_PATH },
              { label: post.title, path },
            ]}
          />
          <Link className="post-hero-cat" href={BLOG_PATH}>
            <CategoryPill category={post.category} />
          </Link>
          <h1>{post.title}</h1>
          <p className="post-hero-lead">{post.description}</p>
          <div className="post-byline">
            <span>
              <span className="post-byline-meta">
                <time dateTime={post.published}>{formatDate(post.published)}</time>
                {wasUpdated ? (
                  <>
                    {" "}
                    · {t("Updated")} <time dateTime={post.updated}>{formatDate(post.updated)}</time>
                  </>
                ) : null}{" "}
                · {t("{count} min read", { count: minutes })}
              </span>
            </span>
          </div>
        </div>
      </header>

      <div className="wrap post-layout">
        {toc.length > 2 ? (
          <nav className="post-toc" aria-label={t("In this guide")}>
            <p className="post-toc-head">{t("In this guide")}</p>
            <ol>
              {toc.map(({ id, text }) => (
                <li key={id}>
                  <a href={`#${id}`}>{text}</a>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        <div className="post-main">
          <GuideCover slug={post.slug} sizes="(max-width: 47.99rem) 92vw, 50rem" eager />
          <article className="prose blog-post">{renderMarkdown(post.body)}</article>

          <div className="post-share">
            <span>{t("Found this useful? Share it with someone who holds a ticket.")}</span>
            <ShareButton labels={{ share: t("Share this guide"), copied: t("Link copied"), failed: t("Could not share") }} />
          </div>

        </div>
      </div>

      {related.length > 0 ? (
        <section className="post-related" aria-labelledby="related-guides">
          <div className="wrap">
            <div className="post-related-head">
              <h2 id="related-guides">{t("Keep reading")}</h2>
              <Link href={BLOG_PATH}>{t("All guides")} →</Link>
            </div>
            <div className="guide-grid">
              {related.map((item) => (
                <GuideCard
                  key={item.slug}
                  guide={{
                    slug: item.slug,
                    href: blogPath(item.slug),
                    title: item.title,
                    description: item.description,
                    category: item.category,
                    date: item.published,
                    dateLabel: formatDate(item.published),
                    minutes: readingMinutes(item.body),
                  }}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          "@id": `${absoluteUrl(path)}#article`,
          mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(path) },
          headline: post.title,
          description: post.description,
          datePublished: post.published,
          dateModified: post.updated,
          articleSection: post.category,
          keywords: post.keywords.join(", "),
          wordCount: post.body.split(/\s+/).filter(Boolean).length,
          inLanguage: LOCALE_META[getLocale()].bcp47,
          image: coverUrl(post.slug),
          author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: site.name, url: SITE_URL },
          publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: site.name, url: SITE_URL },
          isPartOf: { "@type": "Blog", "@id": `${absoluteUrl(BLOG_PATH)}#blog`, url: absoluteUrl(BLOG_PATH) },
        }}
      />
    </div>
  );
};

export default PostPage;
