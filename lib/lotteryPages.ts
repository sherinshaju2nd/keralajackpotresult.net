/**
 * Wording of the seven weekly lottery pages, taken from the content briefs ("Karunya Lottery
 * Result Today", "Bhagyathara Lottery Result", …). Data only.
 *
 * Text may use **bold**, [links](target) (see lib/blog/markdown.tsx) and these placeholders, filled
 * with the draw the page is about: {code} (KR-780), {codeDot} (KR.780), {weekday} (Saturday),
 * {dateLong} (19 December 2026), {dots} (19.12.2026), {dashed} (19-12-2026), {prevCode} and
 * {prevDate} (the draw before it), {last} (the lowest prize, "9th") and {updated}.
 */
import type { FaqItem } from "@/sites/config";

export interface WeeklyPageContent {
  /** Meta description template. */
  metaDescription: string;
  /** End of the <h1> after "{code} ": "Jackpot Result" or "Result". */
  h1Tail: string;
  intro: string;
  /** "Last updated | Draw | Source" line (true) or just "Last updated" (false). */
  fullMetaLine: boolean;
  caption: string;
  /** Column order of the result table: amount before the numbers, or the numbers first. */
  numbersFirst: boolean;
  afterTable: string[];
  prevHeading: string;
  prevIntro: string;
  /** Show the first prize ticket of each earlier draw. */
  prevFirstPrize: boolean;
  detailsHeading: string;
  detailsIntro: string;
  priceLabel: string;
  /** Prize structure listed in recent draws: [prize, amount]. */
  structure: ReadonlyArray<readonly [string, string]>;
  officialHeading: string;
  officialIntro: string;
  /** The brief lists a separate PDF line for this lottery. */
  pdfLine: boolean;
  checkHeading: string;
  checkOutro: string;
  smallPrizes: string;
  about: string;
  faq: FaqItem[];
  languages: string;
}

const HOME = "[Kerala Jackpot Result](/)";

const STANDARD_STRUCTURE = (second: string, third: string, lowest: 8 | 9 = 9) =>
  [
    ["1st prize (jackpot)", "₹1,00,00,000 (1 Crore)"],
    ["Consolation prize", "₹5,000"],
    ["2nd prize", second],
    ["3rd prize", third],
    ["4th prize", "₹5,000"],
    ["5th prize", "₹2,000"],
    ["6th prize", "₹1,000"],
    ["7th prize", "₹500"],
    ["8th prize", "₹200"],
    ...(lowest === 9 ? [["9th prize", "₹100"] as const] : []),
  ] as const;

const SMALL_PRIZES =
  "these can usually be claimed through an authorised lottery agent, a bank or the department, as the official notification says.";

/** The parts every weekly page shares, with the lottery's name in place. */
const standard = (name: string, day: string): Omit<WeeklyPageContent, "metaDescription" | "intro" | "checkHeading" | "checkOutro" | "about" | "faq" | "languages" | "detailsHeading" | "prevHeading" | "structure" | "priceLabel"> => ({
  h1Tail: "Jackpot Result",
  fullMetaLine: true,
  caption: `${name} Lottery Result Today: ${name} {codeDot} | {dots} | {weekday} | 3:00 PM`,
  numbersFirst: false,
  afterTable: [
    `The 1st prize line in this table is the ${name} jackpot result for {code}. A ${name} ticket carries two series letters and six digits, so compare both the letters and the full number with the 1st, 2nd and 3rd prize lines. The consolation prize goes to the same six-digit number as the first prize in the other series, and the 4th to {last} prizes are decided by the last four digits of the ticket number.`,
    "The table is filled in after the official result is published, so reload the page once the draw is over. Always confirm your numbers against the official result of the Kerala State Lotteries Department or the Kerala Government Gazette before you take any step with a ticket. This page is for information only.",
  ],
  prevIntro: "Use this list to open an earlier draw by date. Each row shows the draw date, the lottery name and the series code of that draw.",
  prevFirstPrize: false,
  detailsIntro: `Here are the main facts of today’s ${name} draw in one list.`,
  officialHeading: `Official ${name} {code} Result ({dots})`,
  officialIntro:
    "The official result of this draw, as published by the Kerala State Lotteries Department, is added below. If it differs from the table above, the official result is the one that counts.",
  pdfLine: false,
  smallPrizes: SMALL_PRIZES,
});

/** FAQ answers that read the same on every weekly page. */
const faqToday = (name: string): FaqItem => ({
  q: `What is the ${name} lottery result today?`,
  a: `Today’s draw is the ${name} {code} lottery, held on {weekday}, {dateLong}. The winning numbers are in the table at the top of this page after the official result is published.`,
});
const faqWhen = (name: string, day: string): FaqItem => ({
  q: `On which day and at what time is the ${name} lottery drawn?`,
  a: `The draw is held every ${day} at 3:00 PM, except on public holidays.`,
});
const faqFirstPrize = (name: string): FaqItem => ({
  q: `What is the first prize of the ${name} lottery?`,
  a: "The first prize listed in recent draws is ₹1 crore. Check the notification of the draw you hold, because the department can revise it.",
});
const faqClaim = (name: string): FaqItem => ({
  q: `How long do I have to claim a ${name} prize?`,
  a: "The usual period is 30 days from the draw date. Confirm it with the department.",
});
const faqOnline = (name: string): FaqItem => ({
  q: `Can I buy ${name} tickets online?`,
  a: "No. There is no official online sale, and this website does not sell tickets.",
});
const faqOfficial = (name: string): FaqItem => ({
  q: `Is this the official ${name} result website?`,
  a: "No. Kerala Jackpot Result is an independent website. The official result is published by the Kerala State Lotteries Department and the Kerala Government Gazette.",
});
const faqLive = (name: string, question = `When does the ${name} lottery result today come live?`): FaqItem => ({
  q: question,
  a: "The draw starts at 3:00 PM, and the full result list follows the official publication. This page is updated after that, so reload it for the latest numbers.",
});
const faqPrice = (name: string, question = `What is the ticket price of the ${name} lottery?`): FaqItem => ({
  q: question,
  a: `The printed price of a ${name} ticket is ₹50. Check the notification of the draw you hold, because the department can revise it.`,
});
const faqEarlier = (question: string): FaqItem => ({
  q: question,
  a: "The table of previous draws on this page lists the date and series code of each earlier draw.",
});

const liveOutro = (name: string) =>
  `On draw day the ${name} lottery result live on this page follows the official publication, so the table stays empty until the department releases the list. The result of an earlier week can be opened from the list of previous draws. For the results of the other weekly lotteries, go to the home page of ${HOME}.`;

export const WEEKLY_PAGES: Record<string, WeeklyPageContent> = {
  KR: {
    ...standard("Karunya", "Saturday"),
    metaDescription:
      "Karunya lottery result today {dots} {weekday}: {code} winning numbers, jackpot result, prize list, result PDF and claim steps. Independent site.",
    intro: `This page gives the Karunya lottery result today for the {code} draw, held on {weekday}, {dateLong} ({dots}) at 3:00 PM. The first prize number, the Karunya jackpot, is listed with the consolation prize and every lower prize as soon as the Kerala State Lotteries Department publishes the official result. The results of the other weekly lotteries are on the home page of ${HOME}.`,
    prevHeading: "Karunya Lottery Result Yesterday and All Karunya Lottery Results",
    prevIntro:
      "Karunya is drawn once a week, on Saturday. The latest earlier result is {prevCode} of {prevDate}, and on a Sunday that is the Karunya lottery result of yesterday. Use the list below to open any earlier draw by date. Each row shows the draw date, the lottery name and the series code of that draw.",
    detailsHeading: "Karunya Lottery Today: Ticket Price, Draw Time and Venue for {code}",
    priceLabel: "Printed ticket price",
    structure: STANDARD_STRUCTURE("₹25,00,000", "₹10,00,000"),
    officialHeading: "Official Karunya {code} Result PDF ({dots})",
    officialIntro:
      "The official result of this draw, as published by the Kerala State Lotteries Department, is added below, so this is where the Karunya lottery result today PDF can be opened. If it differs from the table above, the official result is the one that counts.",
    pdfLine: true,
    checkHeading: "How to Check Your Karunya Lottery Ticket Result",
    checkOutro: liveOutro("Karunya"),
    about:
      "Karunya is a weekly lottery of the Kerala State Lotteries Department, which was set up in 1967 and works under the Government of Kerala. It is drawn on Saturdays, its series code is KR, and every draw is numbered, for example {code}. Each draw has a first prize known as the **Karunya jackpot**, followed by a consolation prize and lower prizes. Bhagyakuri is the Malayalam word for a lottery, so Karunya Bhagyakuri means the Karunya lottery. Karunya is a different lottery from [Karunya Plus](lottery:KN), which is drawn on Thursdays under the code KN. The proceeds of Karunya and Karunya Plus go to the Karunya Benevolent Fund of the Government of Kerala. The draws are public, supervised by officials and published in the Kerala Government Gazette. The history of the department and the weekly schedule are on the [Kerala Jackpot Result](/) home page.",
    faq: [
      faqToday("Karunya"),
      faqWhen("Karunya", "Saturday"),
      faqLive("Karunya"),
      {
        q: "Where can I see the Karunya lottery result of yesterday?",
        a: "Karunya is drawn once a week, so the previous result is the one in the first row of the list of earlier draws on this page. On a Sunday that is yesterday’s result.",
      },
      {
        q: "Where can I get the Karunya lottery result PDF?",
        a: "The department publishes the official result list, and the PDF link for the draw is placed in the official result section of this page after the publication.",
      },
      faqPrice("Karunya", "What is the Karunya lottery price?"),
      faqFirstPrize("Karunya"),
      faqClaim("Karunya"),
      faqOnline("Karunya"),
      faqOfficial("Karunya"),
    ],
    languages: "കാരുണ്യ ലോട്ടറി റിസൾട്ട് ഇന്ന് · காருண்யா லாட்டரி ரிசல்ட் இன்று · ಕಾರುಣ್ಯ ಲಾಟರಿ ಫಲಿತಾಂಶ ಇಂದು · कारुण्य लॉटरी रिज़ल्ट आज · কারুণ্য লটারি রেজাল্ট আজ",
  },

  BT: {
    ...standard("Bhagyathara", "Monday"),
    metaDescription:
      "Bhagyathara lottery result today {dots} {weekday}: {code} winning numbers, Bhagyathara jackpot result, prize list and claim steps. Independent site.",
    intro: `This page gives the Bhagyathara lottery result today for the {code} draw, held on {weekday}, {dateLong} ({dots}). The first prize number, the jackpot, is listed with the consolation prize and every lower prize as soon as the Kerala State Lotteries Department publishes the official result. You can follow each weekly draw here, and the results of the other weekly lotteries are on the home page of ${HOME}.`,
    prevHeading: "Bhagyathara Lottery Result: Previous Draws and Series Codes",
    detailsHeading: "Bhagyathara Lottery Details for {code}: Draw Date, Time, Venue and Ticket Price",
    detailsIntro: "Here are the main facts of today’s Bhagyathara lottery draw in one list.",
    priceLabel: "Ticket price",
    structure: STANDARD_STRUCTURE("₹30,00,000", "₹5,00,000"),
    checkHeading: "How to Check the Bhagyathara Lottery Result",
    checkOutro: `The Bhagyathara lottery result of an earlier week can be opened from the list of previous draws. For the results of the other weekly lotteries, go to the home page of ${HOME}.`,
    about:
      "Bhagyathara is a weekly lottery of the Kerala State Lotteries Department, which was set up in 1967 and works under the Government of Kerala. It is drawn on Mondays, its series code is BT, and every draw is numbered, for example {code}. Each draw has a first prize known as the **Bhagyathara jackpot**, followed by a consolation prize and lower prizes. The draws are public, supervised by officials and published in the Kerala Government Gazette. The history of the department and the weekly schedule are on the [Kerala Jackpot Result](/) home page.",
    faq: [
      faqToday("Bhagyathara"),
      faqWhen("Bhagyathara", "Monday"),
      faqFirstPrize("Bhagyathara"),
      faqEarlier("Where can I see earlier Bhagyathara jackpot results?"),
      faqClaim("Bhagyathara"),
      faqOnline("Bhagyathara"),
      faqOfficial("Bhagyathara"),
    ],
    languages: "ഭാഗ്യതാര ലോട്ടറി റിസൾട്ട് ഇന്ന് · பாக்யதாரா லாட்டரி ரிசல்ட் இன்று · ಭಾಗ್ಯತಾರಾ ಲಾಟರಿ ಫಲಿತಾಂಶ ಇಂದು · भाग्यतारा लॉटरी रिज़ल्ट आज · ভাগ্যতারা লটারি রেজাল্ট আজ",
  },

  SS: {
    ...standard("Sthree Sakthi", "Tuesday"),
    metaDescription:
      "Sthree Sakthi lottery result today {dots} {weekday}: {code} winning numbers, jackpot result, prize list and claim steps. Independent site.",
    intro: `This page gives the Sthree Sakthi lottery result today for the {code} draw, held on {weekday}, {dateLong} ({dots}) at 3:00 PM. The first prize number, the jackpot, is listed with the consolation prize and every lower prize as soon as the Kerala State Lotteries Department publishes the official result. The results of the other weekly lotteries are on the home page of ${HOME}.`,
    prevHeading: "Lottery Result Sthree Sakthi: Previous Draws and Series Codes",
    detailsHeading: "Sthree Sakthi Lottery Today: Draw Date, Time, Venue and Ticket Price for {code}",
    priceLabel: "Ticket price",
    structure: STANDARD_STRUCTURE("₹30,00,000", "₹5,00,000", 8),
    checkHeading: "How to Check Your Sthree Sakthi Lottery Ticket Against the Result",
    checkOutro: `The Sthree Sakthi lottery result of an earlier week can be opened from the list of previous draws. On draw day the result appears on this page only after the official result is out, so the live result here follows the official publication. For the results of the other weekly lotteries, go to the home page of ${HOME}.`,
    about:
      "Sthree Sakthi is a weekly lottery of the Kerala State Lotteries Department, which was set up in 1967 and works under the Government of Kerala. It is drawn on Tuesdays, its series code is SS, and every draw is numbered, for example {code}. Each draw has a first prize known as the **Sthree Sakthi jackpot**, followed by a consolation prize and lower prizes. The name is also written Sthree Shakti, Shree Shakti or Sri Sakthi in searches and news reports, and all of them mean this same lottery. The draws are public, supervised by officials and published in the Kerala Government Gazette. The history of the department and the weekly schedule are on the [Kerala Jackpot Result](/) home page.",
    faq: [
      faqToday("Sthree Sakthi"),
      faqWhen("Sthree Sakthi", "Tuesday"),
      faqLive("Sthree Sakthi", "When does the Sthree Sakthi lottery result come live on draw day?"),
      faqFirstPrize("Sthree Sakthi"),
      faqEarlier("Where can I see earlier Sthree Sakthi results?"),
      faqClaim("Sthree Sakthi"),
      faqOnline("Sthree Sakthi"),
      faqOfficial("Sthree Sakthi"),
    ],
    languages: "സ്ത്രീ ശക്തി ലോട്ടറി റിസൾട്ട് ഇന്ന് · ஸ்த்ரீ சக்தி லாட்டரி ரிசல்ட் இன்று · ಸ್ತ್ರೀ ಶಕ್ತಿ ಲಾಟರಿ ಫಲಿತಾಂಶ ಇಂದು · स्त्री शक्ति लॉटरी रिज़ल्ट आज · স্ত্রী শক্তি লটারি রেজাল্ট আজ",
  },

  DL: {
    ...standard("Dhanalekshmi", "Wednesday"),
    metaDescription:
      "Dhanalekshmi lottery result today {dots} {weekday}: {code} winning numbers, jackpot result, prize list and claim steps. Independent site.",
    intro: `This page gives the Dhanalekshmi lottery result today for the {code} draw, held on {weekday}, {dateLong} ({dots}) at 3:00 PM. The first prize number, the jackpot, is listed with the consolation prize and every lower prize as soon as the Kerala State Lotteries Department publishes the official result. The results of the other weekly lotteries are on the home page of ${HOME}.`,
    prevHeading: "Dhanalekshmi Lottery Result: Previous Draws and Series Codes",
    detailsHeading: "Dhanalekshmi Lottery Details for {code}: Draw Date, Time, Venue and Ticket Price",
    priceLabel: "Ticket price",
    structure: STANDARD_STRUCTURE("₹30,00,000", "₹5,00,000"),
    checkHeading: "How to Check the Dhanalekshmi Lottery Result Against Your Ticket",
    checkOutro: `The result of an earlier week can be opened from the list of previous draws. For the results of the other weekly lotteries, go to the home page of ${HOME}.`,
    about:
      "Dhanalekshmi is a weekly lottery of the Kerala State Lotteries Department, which was set up in 1967 and works under the Government of Kerala. It is drawn on Wednesdays, its series code is DL, and every draw is numbered, for example {code}. Each draw has a first prize known as the **Dhanalekshmi jackpot**, followed by a consolation prize and lower prizes. The name is also spelt Dhanalakshmi in news reports and searches, and both mean this same lottery. The draws are public, supervised by officials and published in the Kerala Government Gazette. The history of the department and the weekly schedule are on the [Kerala Jackpot Result](/) home page.",
    faq: [
      faqToday("Dhanalekshmi"),
      faqWhen("Dhanalekshmi", "Wednesday"),
      faqFirstPrize("Dhanalekshmi"),
      faqEarlier("Where can I see the Dhanalekshmi jackpot result of earlier weeks?"),
      faqClaim("Dhanalekshmi"),
      faqOnline("Dhanalekshmi"),
      faqOfficial("Dhanalekshmi"),
    ],
    languages: "ധനലക്ഷ്മി ലോട്ടറി റിസൾട്ട് ഇന്ന് · தனலட்சுமி லாட்டரி ரிசல்ட் இன்று · ಧನಲಕ್ಷ್ಮಿ ಲಾಟರಿ ಫಲಿತಾಂಶ ಇಂದು · धनलक्ष्मी लॉटरी रिज़ल्ट आज · ধনলক্ষ্মী লটারি রেজাল্ট আজ",
  },

  KN: {
    ...standard("Karunya Plus", "Thursday"),
    metaDescription:
      "Karunya Plus lottery result today {dots} {weekday}: {code} winning numbers, jackpot result, prize list, ticket price and claim steps. Independent site.",
    intro: `This page gives the Karunya Plus lottery result today for the {code} draw, held on {weekday}, {dateLong} ({dots}) at 3:00 PM. The first prize number, the Karunya Plus jackpot, is listed with the consolation prize and every lower prize as soon as the Kerala State Lotteries Department publishes the official result. The results of the other weekly lotteries are on the home page of ${HOME}.`,
    prevHeading: "Karunya Plus Lottery Result: Previous Draws and Series Codes",
    detailsHeading: "Karunya Plus Lottery Ticket Price, Draw Time and Venue for {code}",
    priceLabel: "Printed ticket price",
    structure: STANDARD_STRUCTURE("₹30,00,000", "₹5,00,000"),
    checkHeading: "How to Check Your Karunya Plus Lottery Ticket Against the Result",
    checkOutro: liveOutro("Karunya Plus"),
    about:
      "Karunya Plus is a weekly lottery of the Kerala State Lotteries Department, which was set up in 1967 and works under the Government of Kerala. It is drawn on Thursdays, its series code is KN, and every draw is numbered, for example {code}. Each draw has a first prize known as the **Karunya Plus jackpot**, followed by a consolation prize and lower prizes. Karunya Plus is a different lottery from [Karunya](lottery:KR), which is drawn on Saturdays under the code KR, so a search for the Karunya lottery plus result today means this Thursday draw. The proceeds of Karunya and Karunya Plus go to the Karunya Benevolent Fund of the Government of Kerala. The draws are public, supervised by officials and published in the Kerala Government Gazette. The history of the department and the weekly schedule are on the [Kerala Jackpot Result](/) home page.",
    faq: [
      faqToday("Karunya Plus"),
      faqWhen("Karunya Plus", "Thursday"),
      faqLive("Karunya Plus"),
      faqPrice("Karunya Plus", "What is the Karunya Plus lottery ticket price?"),
      faqFirstPrize("Karunya Plus"),
      faqEarlier("Where can I see earlier Karunya Plus results?"),
      faqClaim("Karunya Plus"),
      faqOnline("Karunya Plus"),
      faqOfficial("Karunya Plus"),
    ],
    languages: "കാരുണ്യ പ്ലസ് ലോട്ടറി റിസൾട്ട് ഇന്ന് · காருண்யா பிளஸ் லாட்டரி ரிசல்ட் இன்று · ಕಾರುಣ್ಯ ಪ್ಲಸ್ ಲಾಟರಿ ಫಲಿತಾಂಶ ಇಂದು · कारुण्य प्लस लॉटरी रिज़ल्ट आज · কারুণ্য প্লাস লটারি রেজাল্ট আজ",
  },

  SK: {
    ...standard("Suvarna Keralam", "Friday"),
    metaDescription:
      "Suvarna Keralam lottery result today {dots} {weekday}: {code} winning numbers, jackpot result, prize list and claim steps. Independent site.",
    intro: `This page gives the Suvarna Keralam lottery result today for the {code} draw, held on {weekday}, {dateLong} ({dots}) at 3:00 PM. The first prize number, the Suvarna Keralam jackpot, is listed with the consolation prize and every lower prize as soon as the Kerala State Lotteries Department publishes the official result. The results of the other weekly lotteries are on the home page of ${HOME}.`,
    prevHeading: "Suvarna Keralam Lottery Results: Previous Draws and Series Codes",
    detailsHeading: "Suvarna Keralam Lottery Details for {code}: Draw Date, Time, Venue and Ticket Price",
    priceLabel: "Printed ticket price",
    structure: STANDARD_STRUCTURE("₹30,00,000", "₹5,00,000"),
    checkHeading: "How to Check the Suvarna Keralam Lottery Result Against Your Ticket",
    checkOutro: liveOutro("Suvarna Keralam"),
    about:
      "Suvarna Keralam is a weekly lottery of the Kerala State Lotteries Department, which was set up in 1967 and works under the Government of Kerala. It is drawn on Fridays, its series code is SK, and every draw is numbered, for example {code}. Each draw has a first prize known as the **Suvarna Keralam jackpot**, followed by a consolation prize and lower prizes. The name is also spelt Suvarna Kerala or Suvarana Keralam in news reports and searches, and all of them mean this same lottery. The draws are public, supervised by officials and published in the Kerala Government Gazette. The history of the department and the weekly schedule are on the [Kerala Jackpot Result](/) home page.",
    faq: [
      faqToday("Suvarna Keralam"),
      faqWhen("Suvarna Keralam", "Friday"),
      faqFirstPrize("Suvarna Keralam"),
      faqEarlier("Where can I see earlier Suvarna Keralam lottery results?"),
      faqClaim("Suvarna Keralam"),
      faqOnline("Suvarna Keralam"),
      faqOfficial("Suvarna Keralam"),
    ],
    languages: "സുവർണ കേരളം ലോട്ടറി റിസൾട്ട് ഇന്ന് · சுவர்ண கேரளம் லாட்டரி ரிசல்ட் இன்று · ಸುವರ್ಣ ಕೇರಳಂ ಲಾಟರಿ ಫಲಿತಾಂಶ ಇಂದು · सुवर्ण केरलम लॉटरी रिज़ल्ट आज · সুবর্ণ কেরালম লটারি রেজাল্ট আজ",
  },

  SM: {
    ...standard("Samrudhi", "Sunday"),
    metaDescription:
      "Samrudhi lottery result today {dots} {weekday}: {code} winning numbers, jackpot result, prize list and claim steps. Independent site.",
    h1Tail: "Result",
    intro: `This page lists the winning numbers of the Samrudhi lottery draw {code}, held on {weekday}, {dateLong}, copied from the official result published by the Kerala State Lotteries Department. It is part of ${HOME}, an independent website that publishes Kerala State Lottery results for people who have already bought a ticket.`,
    fullMetaLine: false,
    caption: "Samrudhi {code} winning numbers, {dots}",
    numbersFirst: true,
    afterTable: [
      "The 1st prize, called the Samrudhi lottery jackpot on this website, is ₹1,00,00,000 (1 Crore), before tax and agent commission. The numbers in the table are published only after the department releases the official list.",
      "Samrudhi is a weekly lottery of the Government of Kerala. The first prize is common to all series, so the winner is the one ticket that matches the letters and the six digits. The consolation prize goes to the tickets that carry the same six digits as the first prize in the other series.",
      "A ticket wins a lower prize when the last four digits of its number match a number in the 4th to 9th prize lists. The same ticket can be listed in more than one prize, so read every row before you decide that your ticket has not won.",
    ],
    prevHeading: "Samrudhi Lottery Result Yesterday and Earlier Samrudhi Lottery Results",
    prevIntro:
      "Samrudhi is drawn once a week, on Sunday, so the Samrudhi lottery result of yesterday exists only on a Monday, when it is the draw of the previous day. On any other day, the first row below is the latest Samrudhi result, {prevCode} of {prevDate}. The next rows show the seven draws before it.",
    prevFirstPrize: true,
    detailsHeading: "Samrudhi Lottery Draw Details: Date, Time, Venue and Ticket Price for {code}",
    priceLabel: "Printed ticket price",
    structure: STANDARD_STRUCTURE("₹25,00,000", "₹5,00,000"),
    pdfLine: true,
    checkHeading: "How to Check Samrudhi Lottery Results Against Your Ticket",
    checkOutro: `On draw day, this page is updated only after the official result is published, so the table stays empty until the department releases the list. The result of an earlier week can be opened from the list of previous draws. For the results of the other weekly lotteries, go to the home page of ${HOME}.`,
    smallPrizes: "prizes below ₹1 lakh can usually be claimed at district lottery offices or sub-offices, as the official notification says.",
    about:
      "Samrudhi is a weekly lottery of the Kerala State Lotteries Department, which was set up in 1967 and works under the Government of Kerala. It is drawn on Sundays, its series code is SM, and every draw is numbered, for example {code}. The first draw, SM-1, was held on 4 May 2025. Each draw has a first prize known as the **Samrudhi jackpot**, followed by a consolation prize and lower prizes. The draws are public, supervised by officials and published in the Kerala Government Gazette. The history of the department and the weekly schedule are on the [Kerala Jackpot Result](/) home page.",
    faq: [
      faqToday("Samrudhi"),
      faqWhen("Samrudhi", "Sunday"),
      {
        q: "Where can I see the Samrudhi lottery result of yesterday?",
        a: "Samrudhi is drawn once a week, so the previous result is the one in the first row of the list of earlier draws on this page. On a Monday that is yesterday’s result.",
      },
      faqFirstPrize("Samrudhi"),
      faqPrice("Samrudhi"),
      faqClaim("Samrudhi"),
      faqOnline("Samrudhi"),
      faqOfficial("Samrudhi"),
    ],
    languages: "സമൃദ്ധി ലോട്ടറി റിസൾട്ട് ഇന്ന് · சம்ருத்தி லாட்டரி ரிசல்ட் இன்று · ಸಮೃದ್ಧಿ ಲಾಟರಿ ಫಲಿತಾಂಶ ಇಂದು · समृद्धि लॉटरी रिज़ल्ट आज · সমৃদ্ধি লটারি রেজাল্ট আজ",
  },
};

/** Venue as the briefs write it on the lottery pages. */
export const DRAW_VENUE = "Gorky Bhavan, near Bakery Junction, Palayam, Thiruvananthapuram";

/** Conducting body as the briefs write it. */
export const CONDUCTED_BY = "Directorate of State Lotteries, Kerala State Lotteries Department, Government of Kerala";
