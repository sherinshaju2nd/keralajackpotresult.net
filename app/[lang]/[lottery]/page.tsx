import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import TicketForm from "@/components/TicketForm";
import ChristmasBumperPage, { christmasBumperMeta } from "@/components/lottery/ChristmasBumperPage";
import LotteryList from "@/components/lottery/LotteryList";
import WeeklyLotteryPage from "@/components/lottery/WeeklyLotteryPage";
import { WEEKLY_PAGES } from "@/lib/lotteryPages";
import { getLotteryList } from "@/lib/lotteryList";
import { getLotteryView, viewValues, type LotteryView } from "@/lib/lotteryView";
import { LOCALES } from "@/lib/i18n/config";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { ALL_LOTTERIES, type Lottery } from "@/lib/lotteries";
import { fillTemplate, lotteryFromSegment, lotteryPath, lotterySegment, pageMetadata, site, webPageSchema } from "@/lib/site";
import { getISTDate } from "@/lib/time";

export const revalidate = 86400;

interface LotteryPageProps {
  params: Promise<{ lang: string; lottery: string }>;
}

export const generateStaticParams = (): { lang: string; lottery: string }[] =>
  LOCALES.flatMap((lang) => ALL_LOTTERIES.map((lottery) => ({ lang, lottery: lotterySegment(lottery) })));

/** The Christmas New Year Bumper has its own page brief; the other bumpers use the shared layout. */
const CHRISTMAS_BUMPER = "XN";

/** Title and description of a page built from its brief, or null for the shared layout. */
const briefMeta = (lottery: Lottery, view: LotteryView): { title: string; description: string } | null => {
  if (lottery.code === CHRISTMAS_BUMPER) return christmasBumperMeta(view);
  const content = WEEKLY_PAGES[lottery.code];
  if (!content) return null;
  const values = viewValues(view);
  return {
    title: t("{lottery} Jackpot Result {dashed} | {code}", { ...values, lottery: lottery.name }),
    description: t(content.metaDescription, values),
  };
};

export const generateMetadata = async ({ params }: LotteryPageProps): Promise<Metadata> => {
  await initLocale(params);
  const lottery = lotteryFromSegment((await params).lottery);
  if (!lottery) return {};
  if (WEEKLY_PAGES[lottery.code] || lottery.code === CHRISTMAS_BUMPER) {
    const meta = briefMeta(lottery, await getLotteryView(lottery, getISTDate()));
    if (meta) return pageMetadata({ ...meta, path: lotteryPath(lottery.code), absoluteTitle: true });
  }
  const values = { lottery: lottery.name };
  return pageMetadata({
    title: fillTemplate(site.seo.lotteryTitle, values),
    description: fillTemplate(site.seo.lotteryDescription, values),
    path: lotteryPath(lottery.code),
    absoluteTitle: true,
  });
};

const LotteryPage = async ({ params }: LotteryPageProps) => {
  await initLocale(params);
  const lottery = lotteryFromSegment((await params).lottery);
  if (!lottery) notFound();

  const today = getISTDate();
  const list = await getLotteryList(lottery, today);
  const content = WEEKLY_PAGES[lottery.code];
  if (content || lottery.code === CHRISTMAS_BUMPER) {
    const view = await getLotteryView(lottery, today);
    if (lottery.code === CHRISTMAS_BUMPER) return <ChristmasBumperPage lottery={lottery} view={view} list={list} today={today} />;
    const meta = briefMeta(lottery, view);
    return (
      <WeeklyLotteryPage
        lottery={lottery}
        content={content}
        view={view}
        list={list}
        title={meta?.title ?? ""}
        description={meta?.description ?? ""}
        today={today}
      />
    );
  }
  const name = lottery.name;
  const title = fillTemplate(site.seo.lotteryTitle, { lottery: name });

  return (
    <div className="wrap stack lottery-list-page">
      <LotteryList lottery={lottery} data={list} title={title.split(" – ")[0]} />
      <section className="panel" aria-labelledby="check-heading">
        <h2 id="check-heading">{t("Check a {lottery} ticket", { lottery: name })}</h2>
        <TicketForm />
      </section>
      <JsonLd
        data={webPageSchema({
          path: lotteryPath(lottery.code),
          title,
          description: fillTemplate(site.seo.lotteryDescription, { lottery: name }),
          date: list.latest?.draw_date,
        })}
      />
    </div>
  );
};

export default LotteryPage;
