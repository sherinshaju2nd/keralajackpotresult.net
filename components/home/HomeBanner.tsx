import type { ReactNode } from "react";
import Link from "@/components/Link";
import { HERO } from "@/lib/brand";
import type { HomeData } from "@/lib/home";
import { formatWeekday } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/t";
import { lotteryPath } from "@/lib/site";
import { formatDrawTime, formatNumericDate } from "@/lib/time";

const srcSet = (suffix: string, widths: readonly number[]): string =>
  widths.map((width) => `/hero/${HERO.file}${suffix}-${width}.webp ${width}w`).join(", ");

/** What the small label over the heading says: published, on air, no draw, or today's draw time. */
const bannerTag = ({ todayDraw, postponed, awaiting, status, complete, phase, startMinutes, today }: HomeData): string => {
  if (todayDraw) return t(complete ? "Result complete" : "Live now");
  if (postponed) return t("No draw today");
  if (awaiting || status === "live") return t(phase === "after" ? "Result awaited" : "Draw in progress");
  return t("{weekday} draw at {time}", { weekday: formatWeekday(today), time: formatDrawTime(startMinutes) });
};

/**
 * Top of the homepage: this site's Kerala scene with the page heading and today's draw on it.
 * On phones it is a card with the draw date under the picture,
 * and tapping it opens today's draw page.
 */
const HomeBanner = ({ data, children }: { data: HomeData; children: ReactNode }) => {
  const { today, todayDraw, todayLottery, todayCode } = data;
  return (
    <div className="banner">
      <section className="ban-card">
        <div className="ban-art">
          <picture>
            <source media="(max-width: 47.99rem)" type="image/webp" srcSet={srcSet("-phone", [480, 800, 1200])} sizes="100vw" />
            {/* eslint-disable-next-line @next/next/no-img-element -- ready-made sizes, no optimiser needed */}
            <img
              src={`/hero/${HERO.file}-1280.webp`}
              srcSet={srcSet("", [1280, 1920, 2560])}
              sizes="100vw"
              width={2560}
              height={800}
              alt={t(HERO.alt)}
              fetchPriority="high"
              decoding="sync"
            />
          </picture>
          <span className="ban-code">{todayLottery.code}</span>
          <div className="ban-text">
            <p className="ban-tag" data-state={todayDraw && data.complete ? "done" : todayDraw || data.awaiting ? "live" : undefined}>
              {bannerTag(data)}
            </p>
            {children}
          </div>
        </div>
        <p className="ban-date">
          <time dateTime={today}>{formatNumericDate(today).replace(/\./g, "/")}</time>
          <span>
            {t(todayLottery.name)} {todayCode}
          </span>
        </p>
        <Link
          className="ban-link phone-only"
          href={lotteryPath(todayDraw?.lottery_code ?? todayLottery.code, today)}
          aria-label={t("{lottery} {code}: open the draw page", { lottery: t(todayLottery.name), code: todayCode })}
        />
      </section>
    </div>
  );
};

export default HomeBanner;
