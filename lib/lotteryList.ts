/** What a lottery's own page lists: its newest result, every draw on record and the next draw. */
import { getLotteryHistory, getPostponedDraw, hasFirstPrize, type Draw, type PostponedDraw } from "./draws";
import type { Lottery } from "./lotteries";
import { getDayDraw, getExpectedDrawCode, getUpcomingBumpers, nextWeeklyDate } from "./schedule";
import { BUMPER_START_MINUTES, DRAW_START_MINUTES, addDays } from "./time";

/** More than two years of a weekly lottery. */
const HISTORY_LIMIT = 120;

export interface NextDraw {
  date: string;
  /** Expected draw number, or "". */
  code: string;
  startMinutes: number;
  isToday: boolean;
  /** Today's and tomorrow's draws and announced bumpers already have a page. */
  hasPage: boolean;
  postponed: PostponedDraw | null;
}

export interface LotteryListData {
  /** The newest draw with a first prize. */
  latest: Draw | null;
  /** Every draw on record, newest first (no prize lists). */
  draws: Draw[];
  next: NextDraw | null;
}

export const getLotteryList = async (lottery: Lottery, today: string): Promise<LotteryListData> => {
  const [draws, dayDraw, bumpers, code] = await Promise.all([
    getLotteryHistory(lottery.code, HISTORY_LIMIT),
    getDayDraw(today),
    getUpcomingBumpers(today),
    getExpectedDrawCode(lottery),
  ]);
  const latest = draws.find(hasFirstPrize) ?? null;
  const drawnToday = latest?.draw_date === today;
  const isToday = dayDraw.lottery.code === lottery.code && !drawnToday;
  const bumper = bumpers.find((draw) => draw.lottery.code === lottery.code);
  // A bumper day replaces the weekly draw, so the weekday alone does not make today its draw day.
  const weekly = lottery.isBumper ? null : nextWeeklyDate(today, lottery.day, !isToday);
  const date = isToday ? today : (bumper?.date ?? weekly);
  if (!date) return { latest, draws, next: null };
  // A row for today without its first prize already carries the real number.
  const known = draws.find(({ draw_date }) => draw_date === date)?.draw_code;
  return {
    latest,
    draws,
    next: {
      date,
      code: known ?? code,
      startMinutes: isToday ? dayDraw.startMinutes : (bumper?.startMinutes ?? (lottery.isBumper ? BUMPER_START_MINUTES : DRAW_START_MINUTES)),
      isToday,
      hasPage: isToday || Boolean(bumper) || date <= addDays(today, 1),
      postponed: isToday ? await getPostponedDraw(today, lottery.code) : null,
    },
  };
};
