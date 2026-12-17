/** Name, look, URL pattern, search focus and wording of keralajackpotresult.net. */

export type SiteId = "jackpot";

export interface FaqItem {
  q: string;
  a: string;
}

export interface SiteConfig {
  id: SiteId;
  domain: string;
  name: string;
  shortName: string;
  tagline: string;
  /** Added to lottery slugs so every site has its own URL pattern (/karunya-jackpot-result …). */
  slugSuffix: string;
  colors: { brand: string; brandDark: string; accent: string; paper: string; ink: string };
  /** Letters drawn inside the icon. */
  monogram: string;
  seo: {
    homeTitle: string;
    homeDescription: string;
    titleSuffix: string;
    keywords: string[];
    /** "{lottery}" and "{date}" are replaced. */
    lotteryTitle: string;
    lotteryDescription: string;
    drawTitle: string;
    drawDescription: string;
    /** Before the draw. Also takes "{weekday}", "{time}" and "{jackpot}". */
    upcomingTitle: string;
    upcomingDescription: string;
    upcomingLead: string;
  };
  home: {
    heading: string;
    lead: string;
    aboutHeading: string;
    aboutParagraphs: string[];
    faqHeading: string;
    faq: FaqItem[];
  };
  about: string[];
  nav: { results: string; check: string; schedule: string; lotteries: string };
}

export const site: SiteConfig = {
  id: "jackpot",
  domain: "keralajackpotresult.net",
  name: "Kerala Jackpot Result",
  shortName: "Jackpot Result",
  tagline: "First prize numbers from every Kerala lottery draw",
  slugSuffix: "-jackpot-result",
  colors: { brand: "#0F3D2E", brandDark: "#0A2A20", accent: "#E8B33A", paper: "#F3EFE2", ink: "#12211B" },
  monogram: "KJ",
  seo: {
    homeTitle: "Kerala Jackpot Result Today – 1st Prize Winning Number",
    homeDescription:
      "Today's Kerala lottery jackpot result: the first prize ticket number, where it was sold, and the full prize list for every 3 PM draw.",
    titleSuffix: "Kerala Jackpot Result",
    keywords: ["kerala jackpot result", "kerala lottery jackpot result today", "kerala lottery first prize", "kerala lottery 1st prize winning number"],
    lotteryTitle: "{lottery} Jackpot Result – Latest 1st Prize Number",
    lotteryDescription:
      "{lottery} lottery jackpot result: the latest first prize ticket, the place it was sold and past {lottery} winning numbers.",
    drawTitle: "{lottery} {code} Jackpot Result – {date}",
    drawDescription:
      "{lottery} {code} result for {date}: first prize ticket number, consolation prizes and every lower prize tier.",
    upcomingTitle: "{lottery} {code} Jackpot Result {date} – Draw Time and 1st Prize",
    upcomingDescription:
      "{lottery} {code} draw is on {weekday}, {date} at {time}. First prize {jackpot}. Countdown, prize structure and the jackpot ticket number as soon as it is drawn.",
    upcomingLead:
      "The {lottery} {code} jackpot of {jackpot} is drawn on {weekday}, {date} at {time}. The first prize ticket number appears here the moment it is announced.",
  },
  home: {
    heading: "Kerala jackpot result today",
    lead: "The first prize ticket comes first here. Lower prizes follow below it, in the same order as the official result sheet.",
    aboutHeading: "How the jackpot is decided",
    aboutParagraphs: [
      "Each Kerala State lottery draw picks one first prize ticket: a two-letter series followed by six digits. For the weekly lotteries that ticket wins ₹1 crore. Tickets with the same six digits in the other series win the consolation prize.",
      "The draw starts at 3:00 PM at Gorky Bhavan in Thiruvananthapuram. The first prize is usually announced within the first few minutes, and the lower tiers are read out over the next hour.",
      "This page shows the first prize number as soon as it is published, along with the district where the ticket was sold. Always compare your ticket with the result published in the Kerala Government Gazette before you claim.",
    ],
    faqHeading: "Jackpot questions",
    faq: [
      {
        q: "How much is the Kerala lottery jackpot?",
        a: "The seven weekly lotteries each have a first prize of ₹1 crore. Bumper lotteries are larger: from ₹10 crore for the Summer and Monsoon bumpers up to ₹30 crore for the Thiruvonam bumper.",
      },
      {
        q: "How much of the first prize does the winner receive?",
        a: "The agent's commission of 10% is taken from the prize first. Income tax of 30% plus surcharge and cess is then deducted from the rest, so a ₹1 crore winner receives a little under ₹63 lakh.",
      },
      {
        q: "Where do I claim a first prize?",
        a: "First prize tickets are submitted to the Directorate of Kerala State Lotteries in Thiruvananthapuram, either in person, by registered post, or through a nationalised or scheduled bank. Sign the back of the ticket and keep a photocopy.",
      },
      {
        q: "What is the consolation prize?",
        a: "If your six digits match the first prize number but your series letters are different, you win the consolation prize. It is listed directly under the first prize on every result.",
      },
    ],
  },
  about: [
    "Kerala Jackpot Result is an independent results site that puts one thing first: the first prize ticket of each Kerala State lottery draw.",
    "We publish the winning numbers after the daily 3 PM draw and keep an archive of past draws so you can look up older first prize tickets.",
    "We do not sell lottery tickets, and we are not connected to the Government of Kerala or the Directorate of Kerala State Lotteries.",
  ],
  nav: { results: "Past jackpots", check: "Check a ticket", schedule: "Draw days", lotteries: "Lotteries" },
};
