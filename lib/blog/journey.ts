/**
 * The guides grouped by where a reader is with their ticket, for the Guides list page. The first
 * three groups are steps in order (know the ticket, check it, claim it), so only they are numbered.
 */
export interface JourneyStage {
  id: string;
  title: string;
  note: string;
  /** Step number, for the groups that are steps in order. */
  step?: number;
  slugs: string[];
}

export const JOURNEY: JourneyStage[] = [
  {
    id: "know-your-ticket",
    title: "Know your ticket",
    note: "Which lottery you hold, what the letters and numbers mean, and how the prizes are arranged.",
    step: 1,
    slugs: [
      "kerala-lottery-weekly-schedule",
      "kerala-lottery-series-codes-explained",
      "karunya-vs-karunya-plus",
      "kerala-bumper-lotteries-explained",
      "kerala-lottery-prize-structure-explained",
      "kerala-lottery-consolation-prize-last-four-digits",
    ],
  },
  {
    id: "check-the-result",
    title: "Check the result",
    note: "Compare your ticket with the right draw, read the result sheet and confirm it with the Gazette.",
    step: 2,
    slugs: [
      "how-to-check-kerala-lottery-ticket",
      "how-to-read-kerala-lottery-result-pdf",
      "find-old-kerala-lottery-result",
      "verify-kerala-lottery-result-with-gazette",
    ],
  },
  {
    id: "if-you-have-won",
    title: "If you have won",
    note: "Where to submit the ticket, the 30-day limit, deductions and what to do if the ticket is damaged.",
    step: 3,
    slugs: [
      "how-to-claim-kerala-lottery-prize",
      "unclaimed-kerala-lottery-prize-time-limit",
      "lost-or-damaged-kerala-lottery-ticket",
      "tax-on-kerala-lottery-winnings",
      "kerala-lottery-agents-and-commission",
    ],
  },
  {
    id: "stay-safe",
    title: "Stay safe",
    note: "Fake results, prize messages that ask for money, and keeping spending within your means.",
    slugs: ["fake-kerala-lottery-results-scams", "responsible-lottery-spending"],
  },
  {
    id: "how-it-works",
    title: "How the lottery works",
    note: "The department’s history, how a draw is run in public and where the money goes.",
    slugs: [
      "history-of-kerala-state-lotteries",
      "how-kerala-lottery-draw-is-conducted",
      "karunya-benevolent-fund-kerala-lottery",
    ],
  },
];

/** The questions most readers arrive with, each answered by one guide. */
export const START_QUESTIONS: { question: string; slug: string }[] = [
  { question: "Did my ticket win?", slug: "how-to-check-kerala-lottery-ticket" },
  { question: "How do I claim a prize?", slug: "how-to-claim-kerala-lottery-prize" },
  { question: "A message says I won. Is it real?", slug: "fake-kerala-lottery-results-scams" },
];
