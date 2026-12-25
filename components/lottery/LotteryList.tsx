import type { ReactNode } from "react";
import Breadcrumbs, { type Crumb } from "@/components/Breadcrumbs";
import Countdown from "@/components/Countdown";
import Icon from "@/components/Icon";
import Link from "@/components/Link";
import { describePostponed } from "@/components/StatusBadge";
import { hasFirstPrize, type Draw } from "@/lib/draws";
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { getLocale } from "@/lib/i18n/locale";
import { localizePath } from "@/lib/i18n/paths";
import { t } from "@/lib/i18n/t";
import type { Lottery } from "@/lib/lotteries";
import type { LotteryListData, NextDraw } from "@/lib/lotteryList";
import { lotteryPath, site } from "@/lib/site";
import { titleCase } from "@/lib/text";
import { DRAW_START_MINUTES, formatDrawTime } from "@/lib/time";
import DrawTable, { type DrawRow } from "./DrawTable";

const NextBar = ({ lottery, next }: { lottery: Lottery; next: NextDraw }) => {
  const { date, code, startMinutes, isToday, hasPage, postponed } = next;
  return (
    <section className="ll-next" aria-label={t(isToday ? "Today's draw" : "Next draw")}>
      <span className="ll-next-icon">
        <Icon name="clock" />
      </span>
      <div>
        <p className="ll-next-tag">{t(isToday ? "Today's draw" : "Next draw")}</p>
        <p className="ll-next-name">
          {postponed
            ? describePostponed(postponed, lottery.name)
            : `${t(lottery.name)} ${code}, ${formatWeekday(date)} ${formatDate(date)}, ${formatDrawTime(startMinutes)}`}
        </p>
      </div>
      {postponed ? null : <Countdown date={date} startMinutes={startMinutes} />}
      {hasPage ? (
        <Link className="ll-btn" href={lotteryPath(lottery.code, date)}>
          {t(isToday ? "Follow this draw" : "Countdown and prizes")} <Icon name="arrow" />
        </Link>
      ) : null}
    </section>
  );
};

const LatestBar = ({ lottery, latest }: { lottery: Lottery; latest: Draw }) => {
  const place = titleCase(latest.first.location);
  return (
    <section className="ll-latest" aria-label={t("Latest result")}>
      <div>
        <p className="ll-latest-tag">
          {t("Latest result")} <span>{latest.draw_code}</span>
        </p>
        <p className="ll-latest-name">{t(lottery.name)}</p>
        <p className="ll-latest-date">
          <time dateTime={latest.draw_date}>
            {formatWeekday(latest.draw_date)}, {formatDate(latest.draw_date)}
          </time>
        </p>
      </div>
      <div className="ll-latest-prize">
        <p>
          <Icon name="trophy" /> {t("1st prize")}
        </p>
        <p className="ll-latest-ticket">{latest.first.ticket}</p>
        {place ? <p>{t("Sold in {place}", { place })}</p> : null}
      </div>
      <Link className="ll-btn" href={lotteryPath(lottery.code, latest.draw_date)}>
        {t("View full result")} <Icon name="arrow" />
      </Link>
    </section>
  );
};

const toRow = (draw: Draw): DrawRow => ({
  href: localizePath(getLocale(), lotteryPath(draw.lottery_code, draw.draw_date)),
  date: draw.draw_date,
  dateLabel: formatDate(draw.draw_date),
  weekday: formatWeekday(draw.draw_date),
  code: draw.draw_code,
  ticket: hasFirstPrize(draw) ? (draw.first.ticket ?? "") : "",
  place: titleCase(draw.first.location),
});

/**
 * Upper part of every lottery's own page: which lottery it is, its next draw, its latest result and
 * the table of all its draws. The prizes themselves are on the page each row opens.
 */
const LotteryList = ({
  lottery,
  data: { latest, draws, next },
  title,
  crumbs,
  intro,
  heading = t("Every {lottery} result by date", { lottery: lottery.name }),
  lead = t("Search a date, draw number or winning ticket, then open a draw for its full prize list.", { lottery: lottery.name }),
}: {
  lottery: Lottery;
  data: LotteryListData;
  title: string;
  crumbs?: Crumb[];
  /** Paragraphs about the page, after the table. */
  intro?: ReactNode;
  /** Heading and text of the table. */
  heading?: ReactNode;
  lead?: ReactNode;
}) => (
  <>
    <Breadcrumbs items={crumbs ?? [{ label: t(site.nav.lotteries), path: "/lotteries" }, { label: t(lottery.name), path: lotteryPath(lottery.code) }]} />
    <header className="ll-head">
      <span className="ll-tile" aria-hidden="true">
        <Icon name="ticket" />
        {lottery.code}
      </span>
      <div>
        <ul className="ll-chips">
          <li>{t("Code: {code}", { code: lottery.code })}</li>
          <li>{lottery.isBumper ? t("Bumper: {season}", { season: lottery.day }) : t("Every {day}", { day: lottery.day })}</li>
        </ul>
        <h1>{title}</h1>
        <p className="ll-ml" lang="ml">
          {lottery.nameMl}
        </p>
        <dl className="ll-facts">
          <div>
            <dt>{t("Draw time")}</dt>
            <dd>{formatDrawTime(next?.startMinutes ?? (lottery.isBumper ? 14 * 60 : DRAW_START_MINUTES))}</dd>
          </div>
          <div>
            <dt>{t("1st prize")}</dt>
            <dd>{lottery.jackpot}</dd>
          </div>
          <div>
            <dt>{t("Ticket")}</dt>
            <dd>{lottery.ticketPrice}</dd>
          </div>
        </dl>
      </div>
    </header>
    {next ? <NextBar lottery={lottery} next={next} /> : null}
    {latest ? <LatestBar lottery={lottery} latest={latest} /> : null}
    <section className="ll-draws" aria-labelledby="draws-heading">
      <h2 id="draws-heading">{heading}</h2>
      <p>{lead}</p>
      {draws.length > 0 ? (
        <DrawTable rows={draws.map(toRow)} lottery={t(lottery.name)} />
      ) : (
        <p className="empty">{t("No {lottery} result is on this site yet. It will be listed after the next draw.", { lottery: lottery.name })}</p>
      )}
    </section>
    {intro ? <div className="ll-intro">{intro}</div> : null}
  </>
);

export default LotteryList;
