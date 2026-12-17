import Link from "next/link";
import Countdown from "@/components/Countdown";
import Faq from "@/components/Faq";
import StatusBadge, { describePostponed, postponedLabel } from "@/components/StatusBadge";
import { getDrawTitle, type Draw } from "@/lib/draws";
import type { HomeData } from "@/lib/home";
import { lotteryPath, site } from "@/lib/site";
import { DRAW_START_MINUTES, DRAW_TIME_LABEL, formatDate, formatDrawTime, formatWeekday } from "@/lib/time";

/** "Karunya Plus KN-123, Thursday 17 December 2026". */
export const DrawLine = ({ draw }: { draw: Draw }) => (
  <p className="draw-line">
    <Link href={lotteryPath(draw.lottery_code)}>{getDrawTitle(draw)}</Link> <span>{draw.draw_code}</span>
    <time dateTime={draw.draw_date}>
      {formatWeekday(draw.draw_date)}, {formatDate(draw.draw_date)}
    </time>
  </p>
);

/**
 * Today's draw at a glance: a holiday or postponed notice, the live / complete status once the
 * draw has started, or the lottery name with a countdown before it. A bumper drawn the same day
 * gets its own line.
 */
export const TodayStatus = ({ data }: { data: HomeData }) => {
  const { today, todayLottery, todayDraw, postponed, status, bumper, complete } = data;
  const bumperPending = bumper && !bumper.draw ? bumper : null;
  const bumperLine = bumper ? (
    <p className="status-extra">
      Bumper today:{" "}
      <Link href={bumper.draw ? lotteryPath(bumper.code, today) : lotteryPath(bumper.code)}>{bumper.name}</Link>, drawn
      at {formatDrawTime(bumper.startMinutes)}.{bumper.draw ? " The result is published." : ""}
    </p>
  ) : null;

  if (postponed && !todayDraw) {
    return (
      <div className="status is-postponed">
        <div className="status-body">
          <StatusBadge kind="postponed" label={postponedLabel(postponed)} />
          <p className="status-text">{describePostponed(postponed, todayLottery.name)}</p>
          {bumperLine}
        </div>
      </div>
    );
  }

  if (todayDraw || status) {
    const finished = status === "completed" || (status !== "live" && complete);
    return (
      <div className="status is-in">
        <div className="status-body">
          <StatusBadge kind={finished ? "completed" : "live"} />
          <p className="status-text">
            {finished
              ? `Today's ${todayLottery.name} result is complete.`
              : `Today's ${todayLottery.name} draw is being announced. New numbers appear here within seconds.`}
          </p>
          {bumperLine}
        </div>
      </div>
    );
  }

  return (
    <div className="status">
      <div className="status-body">
        <p className="status-text">
          Today, {formatWeekday(today)}: <Link href={lotteryPath(todayLottery.code)}>{todayLottery.name}</Link> is drawn at{" "}
          {DRAW_TIME_LABEL}.
        </p>
        {bumperLine}
      </div>
      <Countdown startMinutes={Math.min(bumperPending?.startMinutes ?? DRAW_START_MINUTES, DRAW_START_MINUTES)} />
    </div>
  );
};

export const AboutBlock = () => (
  <section className="prose" aria-labelledby="about-heading">
    <h2 id="about-heading">{site.home.aboutHeading}</h2>
    {site.home.aboutParagraphs.map((paragraph) => (
      <p key={paragraph.slice(0, 32)}>{paragraph}</p>
    ))}
  </section>
);

export const HomeFaq = () => <Faq heading={site.home.faqHeading} items={site.home.faq} />;

export const FullResultLink = ({ draw, label = "Open the full result" }: { draw: Draw; label?: string }) => (
  <Link className="btn btn-quiet" href={lotteryPath(draw.lottery_code, draw.draw_date)}>
    {label}
  </Link>
);

export const NoResults = () => (
  <p className="empty">Results could not be loaded right now. Please reload the page in a moment.</p>
);
