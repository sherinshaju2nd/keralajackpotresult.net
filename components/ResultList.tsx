import Link from "./Link";
import PagedList from "./PagedList";
import { PAGE_SIZE } from "@/lib/paging";
import { getDrawTitle, hasFirstPrize, type Draw } from "@/lib/draws";
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/t";
import { lotteryPath } from "@/lib/site";

const DrawCard = ({ draw, showTicket }: { draw: Draw; showTicket: boolean }) => (
  <Link href={lotteryPath(draw.lottery_code, draw.draw_date)}>
    <span className="rl-date">
      <time dateTime={draw.draw_date}>{formatDate(draw.draw_date)}</time>
      <span className="rl-day">{formatWeekday(draw.draw_date)}</span>
    </span>
    <span className="rl-name">
      {t(getDrawTitle(draw))} <span className="rl-code">{draw.draw_code}</span>
    </span>
    {showTicket ? <span className="rl-ticket">{hasFirstPrize(draw) ? draw.first.ticket : t("Pending")}</span> : null}
  </Link>
);

/**
 * Draws as cards: lottery and draw number on the colour, then date and first prize ticket.
 * Each card opens the full result, and more than 10 cards are split into pages. `markNewest` puts
 * a "New" ribbon on the first one; `showTicket={false}` leaves the winning number to the page the
 * card opens.
 */
const ResultList = ({ draws, emptyText, markNewest = false, showTicket = true }: { draws: Draw[]; emptyText?: string; markNewest?: boolean; showTicket?: boolean }) => {
  if (draws.length === 0) return <p className="empty">{emptyText ?? t("No results found.")}</p>;
  const className = `result-list${markNewest ? " is-fresh" : ""}`;
  const items = draws.map((draw) => ({
    key: `${draw.lottery_code}-${draw.draw_date}`,
    content: <DrawCard draw={draw} showTicket={showTicket} />,
  }));
  return items.length > PAGE_SIZE ? (
    <PagedList items={items} className={className} label={t("Pages of results")} />
  ) : (
    <ul className={className}>
      {items.map(({ key, content }) => (
        <li key={key}>{content}</li>
      ))}
    </ul>
  );
};

export default ResultList;
