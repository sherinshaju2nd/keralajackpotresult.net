/**
 * The draw a lottery's own page is about ("result today"): today's draw on its draw day, before
 * and after the result, otherwise its latest published draw. Shared by the page and its metadata.
 */
import { getDrawStatus, getLatestDrawForLottery, getLotteryHistory, getPostponedDraw, type Draw, type PostponedDraw } from "./draws";
import { looksComplete } from "./home";
import type { Lottery } from "./lotteries";
import { getDayDraw, getExpectedDrawCode, getUpcomingBumpers } from "./schedule";
import { BUMPER_START_MINUTES, DRAW_START_MINUTES, formatDate, formatNumericDate, formatWeekday } from "./time";

export interface LotteryView {
  /** YYYY-MM-DD of the draw the page is about. */
  date: string;
  /** "KR-780" (may be "" when no draw is known yet). */
  code: string;
  /** Published result of that draw, or null while it is awaited. */
  draw: Draw | null;
  /** The draw is today. */
  isToday: boolean;
  /** Today's draw has not published its first numbers yet. */
  awaiting: boolean;
  /** Every prize of the draw is in (or the draw is not today). */
  complete: boolean;
  startMinutes: number;
  postponed: PostponedDraw | null;
  /** Earlier draws, newest first (summaries). */
  earlier: Draw[];
}

export const getLotteryView = async (lottery: Lottery, today: string, earlierCount = 8): Promise<LotteryView> => {
  const [latest, history, dayDraw, bumpers] = await Promise.all([
    getLatestDrawForLottery(lottery.code),
    getLotteryHistory(lottery.code, earlierCount + 2),
    getDayDraw(today),
    lottery.isBumper ? getUpcomingBumpers(today) : Promise.resolve([]),
  ]);
  const drawDay = dayDraw.lottery.code === lottery.code;
  // A bumper whose next date is announced is about that draw until its result is in.
  const announced = bumpers.find((bumper) => bumper.lottery.code === lottery.code && (!latest || bumper.date > latest.draw_date));
  const awaiting = (drawDay && latest?.draw_date !== today) || Boolean(announced && !drawDay);
  const date = drawDay && latest?.draw_date !== today ? today : announced && !drawDay ? announced.date : (latest?.draw_date ?? today);
  const code = awaiting ? await getExpectedDrawCode(lottery) : (latest?.draw_code ?? "");
  const draw = awaiting ? null : latest;
  const isToday = date === today;
  const [status, postponed] = isToday
    ? await Promise.all([getDrawStatus(date, lottery.code), getPostponedDraw(date, lottery.code)])
    : [null, null];
  return {
    date,
    code,
    draw,
    isToday,
    awaiting,
    complete: !isToday || status === "completed" || (status !== "live" && looksComplete(draw)) || Boolean(postponed),
    startMinutes: drawDay ? dayDraw.startMinutes : (announced?.startMinutes ?? (lottery.isBumper ? BUMPER_START_MINUTES : DRAW_START_MINUTES)),
    postponed,
    earlier: history.filter(({ draw_date }) => draw_date < date).slice(0, earlierCount),
  };
};

export type ViewValues = Record<string, string> & {
  code: string;
  codeDot: string;
  weekday: string;
  dateLong: string;
  dots: string;
  dashed: string;
  prevCode: string;
  prevDate: string;
};

/** The placeholders the page briefs use, filled from a view. */
export const viewValues = (view: LotteryView): ViewValues => {
  const dots = formatNumericDate(view.date);
  const [previous] = view.earlier;
  return {
    code: view.code,
    codeDot: view.code.replace("-", "."),
    weekday: formatWeekday(view.date),
    dateLong: formatDate(view.date),
    dots,
    dashed: dots.replace(/\./g, "-"),
    prevCode: previous?.draw_code ?? "",
    prevDate: previous ? formatNumericDate(previous.draw_date).replace(/\./g, "-") : "",
  };
};
