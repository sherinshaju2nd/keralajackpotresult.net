/** schema.org Event for a scheduled draw, shared by the homepage and the pre-draw pages. */
import { absoluteUrl, lotteryPath } from "./site";
import { DRAW_END_MINUTES, drawStartIso } from "./time";

interface DrawEventInput {
  name: string;
  description: string;
  lotteryCode: string;
  /** YYYY-MM-DD */
  date: string;
  startMinutes: number;
}

/**
 * "offers" and "performer" are left out on purpose: this site sells no tickets and a draw has no
 * performer. Search Console lists both as optional, so their warnings can be ignored.
 */
export const drawEventSchema = ({ name, description, lotteryCode, date, startMinutes }: DrawEventInput): Record<string, unknown> => ({
  "@type": "Event",
  name,
  description,
  startDate: drawStartIso(date, startMinutes),
  endDate: drawStartIso(date, DRAW_END_MINUTES),
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  url: absoluteUrl(lotteryPath(lotteryCode, date)),
  image: absoluteUrl("/opengraph-image.jpg"),
  location: {
    "@type": "Place",
    name: "Gorky Bhavan",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Near Bakery Junction",
      addressLocality: "Thiruvananthapuram",
      addressRegion: "Kerala",
      addressCountry: "IN",
    },
  },
  organizer: {
    "@type": "GovernmentOrganization",
    name: "Directorate of Kerala State Lotteries",
    url: "https://statelottery.kerala.gov.in/",
  },
});
