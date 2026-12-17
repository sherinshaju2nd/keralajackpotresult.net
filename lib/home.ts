/** Everything the homepage needs, loaded once and handed to the homepage layout. */
import {
  getBumperForDate,
  getDrawStatus,
  getLatestDraws,
  getPostponedDraw,
  getRecentSummaries,
  hasFirstPrize,
  type Draw,
  type DrawStatus,
  type PostponedDraw,
  type ScheduledBumper,
} from "./draws";
import { getWeeklyLotteryForDate, type Lottery } from "./lotteries";
import { getPrizeTiers } from "./prizes";
import { getDrawPhase, getISTDate, isValidDate, type DrawPhase } from "./time";

export interface HomeData {
  today: string;
  todayLottery: Lottery;
  /** Today's draw once at least one number has been published. */
  todayDraw: Draw | null;
  /** The draw shown in full: today's if it exists, otherwise the most recent one. */
  featured: Draw | null;
  recent: Draw[];
  phase: DrawPhase;
  /** Status set by the admin for today's draw ("live" / "completed"), if any. */
  status: DrawStatus | null;
  /** Set when today's draw is postponed, cancelled or falls on a holiday. */
  postponed: PostponedDraw | null;
  /** A bumper lottery scheduled for today, with its result once published. */
  bumper: (ScheduledBumper & { draw: Draw | null }) | null;
  /** True when today's result is finished, so the page can stop refreshing. */
  complete: boolean;
}

/** A result with the lowest tiers filled in is treated as finished when the admin set no status. */
export const looksComplete = (draw: Draw | null): boolean => (draw ? getPrizeTiers(draw).length >= 8 : false);

/**
 * Development only: PREVIEW_DATE=2026-10-02 renders the homepage as if that day were today,
 * to check holiday, postponed and finished-draw states. Ignored in production.
 */
const previewDate = (): string | null => {
  const value = process.env.PREVIEW_DATE ?? "";
  return process.env.NODE_ENV !== "production" && isValidDate(value) ? value : null;
};

export const getHomeData = async (): Promise<HomeData> => {
  const today = previewDate() ?? getISTDate();
  const todayLottery = getWeeklyLotteryForDate(today);
  const [latest, recent, status, postponed, scheduledBumper] = await Promise.all([
    getLatestDraws(4),
    getRecentSummaries(15),
    getDrawStatus(today, todayLottery.code),
    getPostponedDraw(today, todayLottery.code),
    getBumperForDate(today),
  ]);
  const visible = previewDate() ? latest.filter(({ draw_date }) => draw_date <= today) : latest;
  const todayDraws = visible.filter((draw) => draw.draw_date === today && hasFirstPrize(draw));
  const bumperDraw = todayDraws.find(({ lottery_code }) => lottery_code === scheduledBumper?.code) ?? null;
  const todayDraw = todayDraws.find(({ lottery_code }) => lottery_code === todayLottery.code) ?? bumperDraw ?? todayDraws[0] ?? null;
  const featured = todayDraw ?? visible.find(hasFirstPrize) ?? visible[0] ?? null;
  return {
    today,
    todayLottery,
    todayDraw,
    featured,
    recent: recent.filter(
      (draw) =>
        draw.draw_date <= today &&
        (draw.draw_date !== featured?.draw_date || draw.lottery_code !== featured?.lottery_code),
    ),
    phase: getDrawPhase(),
    status,
    postponed: todayDraw ? null : postponed,
    bumper: scheduledBumper ? { ...scheduledBumper, draw: bumperDraw } : null,
    complete: status === "completed" || (status !== "live" && looksComplete(todayDraw)) || Boolean(postponed && !todayDraw),
  };
};
