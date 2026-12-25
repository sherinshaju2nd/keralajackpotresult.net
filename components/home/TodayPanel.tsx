import { FirstPrize } from "@/components/DrawResult";
import Icon from "@/components/Icon";
import Link from "@/components/Link";
import StatusBadge, { postponedLabel } from "@/components/StatusBadge";
import type { HomeData } from "@/lib/home";
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/t";
import { lotteryPath } from "@/lib/site";
import { formatDrawTime } from "@/lib/time";
import { TodayDrawCard } from "./blocks";

/** The state of today's draw as a badge; nothing before it starts (the countdown says it). */
const PanelBadge = ({ data: { todayDraw, postponed, complete, awaiting, status, phase } }: { data: HomeData }) => {
  if (todayDraw) return <StatusBadge kind={complete ? "completed" : "live"} />;
  if (postponed) return <StatusBadge kind="postponed" label={postponedLabel(postponed)} />;
  if (!awaiting && status !== "live") return null;
  return <StatusBadge kind="live" label={phase === "after" ? "Result awaited" : "Draw in progress"} />;
};

/** Today's winning ticket on the site's colour. */
const Winner = ({ data: { todayDraw } }: { data: HomeData }) => {
  if (!todayDraw) return null;
  return (
    <div className="tp-win">
      <h2>
        <Icon name="trophy" /> {t("Today's winning number")}
      </h2>
      <FirstPrize draw={todayDraw} />
    </div>
  );
};

/**
 * Top of the homepage on wide screens, over the lower edge of the banner: today's winning number
 * (or the draw card with its timer before that) and the facts of the draw beside it.
 */
const TodayPanel = ({ data }: { data: HomeData }) => {
  const { today, todayDraw, todayLottery, todayCode, startMinutes } = data;
  const facts = [
    [t("Lottery"), t(todayLottery.name)],
    [t("Draw number"), todayCode],
    [t("Draw date"), `${formatWeekday(today)}, ${formatDate(today)}`],
    [t("Draw time"), `${formatDrawTime(startMinutes)} IST`],
    [t("First prize"), todayLottery.jackpot],
    [t("Ticket price"), todayLottery.ticketPrice],
  ].filter(([, value]) => value);
  return (
    <div className="today-panel wide-only">
      {todayDraw ? <Winner data={data} /> : <TodayDrawCard data={data} />}
      <aside className="tp-side" aria-labelledby="draw-details-heading">
        <header>
          <h2 id="draw-details-heading">
            <Icon name="calendar" /> {t("Draw details")}
          </h2>
          <PanelBadge data={data} />
        </header>
        <dl>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <Link className="tp-cta" href={lotteryPath(todayDraw?.lottery_code ?? todayLottery.code, today)}>
          {t(todayDraw ? "See the complete result" : "Open today's draw page")} <Icon name="arrow" />
        </Link>
      </aside>
    </div>
  );
};

export default TodayPanel;
