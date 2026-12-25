/** Links and texts of the header, side menu and footer. */
import type { IconName } from "@/components/Icon";
import { site } from "./site";

export interface ShellLink {
  href: string;
  label: string;
  /** Second line in the side menu. */
  note?: string;
  icon: IconName;
}

/** Main pages. The ticket check and the lotteries have their own places in the header. */
export const NAV_LINKS: ShellLink[] = [
  { href: "/", label: "Home", note: "Today's result and draw", icon: "home" },
  { href: "/yesterday", label: "Yesterday", note: "The last full result", icon: "history" },
  { href: "/results", label: site.nav.results, note: "Older draws by date", icon: "calendar" },
  { href: "/schedule", label: site.nav.schedule, note: "Which lottery, which day", icon: "clock" },
  { href: "/bumper", label: "Bumper", note: "Dates and first prizes", icon: "gift" },
  { href: "/blog", label: "Guides", note: "Claims, tax and safety", icon: "book" },
];

export const INFO_LINKS: ShellLink[] = [
  { href: "/about-us", label: "About us", icon: "info" },
  { href: "/contact-us", label: "Contact us", icon: "phone" },
  { href: "/privacy-policy", label: "Privacy policy", icon: "shield" },
  { href: "/terms-and-conditions", label: "Terms and conditions", icon: "scale" },
  { href: "/disclaimer", label: "Disclaimer", icon: "alert" },
];

export const FOOTER_NOTE =
  "Independent results website. Not affiliated with the Government of Kerala or the Directorate of Kerala State Lotteries. We do not sell lottery tickets. Check every number against the Kerala Government Gazette before making a claim.";

export const ADULTS_NOTE = "Lottery play is for adults aged 18 and over. Play responsibly.";
