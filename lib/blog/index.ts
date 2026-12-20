/** The guides (blog posts) of the site, in reading order, plus lookups used by the pages. */
import { linkedPosts } from "./markdown";
import { DEFAULT_AUTHOR } from "./authors";
import { BLOG_CATEGORIES, type BlogAuthor, type BlogCategory, type BlogPost } from "./types";
import { post as checkTicket } from "./posts/check-ticket";
import { post as claimPrize } from "./posts/claim-prize";
import { post as readResultPdf } from "./posts/read-result-pdf";
import { post as lostTicket } from "./posts/lost-ticket";
import { post as consolationPrize } from "./posts/consolation-prize";
import { post as prizeStructure } from "./posts/prize-structure";
import { post as unclaimedPrize } from "./posts/unclaimed-prize";
import { post as weeklySchedule } from "./posts/weekly-schedule";
import { post as karunyaVsPlus } from "./posts/karunya-vs-plus";
import { post as bumperLotteries } from "./posts/bumper-lotteries";
import { post as oldResult } from "./posts/old-result";
import { post as seriesCodes } from "./posts/series-codes";
import { post as fakeResults } from "./posts/fake-results";
import { post as verifyGazette } from "./posts/verify-gazette";
import { post as history } from "./posts/history";
import { post as drawConducted } from "./posts/draw-conducted";
import { post as benevolentFund } from "./posts/benevolent-fund";
import { post as agentsCommission } from "./posts/agents-commission";
import { post as taxWinnings } from "./posts/tax-winnings";
import { post as responsibleSpending } from "./posts/responsible-spending";

export { BLOG_CATEGORIES, type BlogAuthor, type BlogCategory, type BlogPost };

export const BLOG_PATH = "/blog";

export const BLOG_POSTS: BlogPost[] = [
  checkTicket,
  claimPrize,
  readResultPdf,
  lostTicket,
  consolationPrize,
  prizeStructure,
  unclaimedPrize,
  weeklySchedule,
  karunyaVsPlus,
  bumperLotteries,
  oldResult,
  seriesCodes,
  fakeResults,
  verifyGazette,
  history,
  drawConducted,
  benevolentFund,
  agentsCommission,
  taxWinnings,
  responsibleSpending,
];

/** Who wrote a guide. */
export const postAuthor = (post: BlogPost): BlogAuthor => post.author ?? DEFAULT_AUTHOR;

/** All guides, newest first. */
export const postsByDate = (): BlogPost[] =>
  [...BLOG_POSTS].sort((a, b) => b.published.localeCompare(a.published));

/** "/blog/how-to-check-kerala-lottery-ticket" */
export const blogPath = (slug: string): string => `${BLOG_PATH}/${slug}`;

export const getPost = (slug: string): BlogPost | undefined => BLOG_POSTS.find((post) => post.slug === slug);

/** Posts of one category, in reading order. */
export const postsInCategory = (category: BlogCategory): BlogPost[] =>
  BLOG_POSTS.filter((post) => post.category === category);

/** Up to `limit` related guides: the ones the post links to first, then others from its category. */
export const relatedPosts = (post: BlogPost, limit = 4): BlogPost[] => {
  const linked = linkedPosts(post.body)
    .map(getPost)
    .filter((candidate): candidate is BlogPost => Boolean(candidate));
  const sameCategory = postsInCategory(post.category);
  return [...new Map([...linked, ...sameCategory].map((candidate) => [candidate.slug, candidate])).values()]
    .filter(({ slug }) => slug !== post.slug)
    .slice(0, limit);
};

/** Date of the most recently updated guide (YYYY-MM-DD). */
export const latestBlogUpdate = (): string =>
  BLOG_POSTS.reduce((latest, { updated }) => (updated > latest ? updated : latest), "");
