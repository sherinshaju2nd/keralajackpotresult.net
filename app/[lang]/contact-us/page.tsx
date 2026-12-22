import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import JsonLd from "@/components/JsonLd";
import { initLocale } from "@/lib/i18n/locale";
import { m, t } from "@/lib/i18n/t";
import { CONTACT_EMAIL, SITE_URL, absoluteUrl, pageMetadata, site } from "@/lib/site";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";

interface PageProps {
  params: Promise<{ lang: string }>;
}

const PATH = "/contact-us";

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return pageMetadata({
    title: t("Contact Us"),
    description: t("Contact Kerala Jackpot Result to report a mistake in a result, ask a question about the website or make a request about your data."),
    path: PATH,
  });
};

const ContactPage = async ({ params }: PageProps) => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return (
    <InfoPage
      title={m("Contact Us")}
      path={PATH}
      sections={[
        {
          paragraphs: [
            m("We are happy to hear from you. Use this page to report a mistake in a result, to ask a question about this website, or to make a request about your data."),
          ],
        },
        {
          heading: m("Email"),
          paragraphs: [m("Write to us at **{contact-email}**.")],
        },
        {
          heading: m("Reporting a Mistake in a Result"),
          paragraphs: [
            m("We compare each result with the official draw, but a long list can hide a mistake. If you notice a wrong number, a wrong date or a missing prize, please send us:"),
          ],
          list: [
            m("the name of the lottery and the draw code (for example, KR-xxx);"),
            m("the address of the page where you saw the mistake;"),
            m("what is wrong and what the official result shows."),
          ],
          after: [m("We will check it and correct a confirmed mistake as soon as we can.")],
        },
        {
          heading: m("What We Can and Cannot Help With"),
          paragraphs: [m("We can help with questions about this website and with reports of mistakes in our pages. We **cannot**:")],
          list: [
            m("tell you whether a ticket is genuine or whether it has won, because the official result decides that;"),
            m("process, support or follow up a prize claim. For a claim, contact the Kerala State Lotteries Department, and always verify your numbers with the official Kerala lottery result before you take any step with a ticket;"),
            m("sell tickets, give tips or predict numbers, because we do none of these."),
          ],
          after: [m("Please do not send ticket photos, bank details, Aadhaar or PAN numbers, or other personal documents to us.")],
        },
        {
          heading: m("Official Contact"),
          paragraphs: [
            m("For claims and official matters, use the official website of the Kerala State Lotteries Department: [statelottery.kerala.gov.in](https://statelottery.kerala.gov.in/). We are an independent website and are not connected with the Department."),
          ],
        },
        {
          heading: m("Response Time"),
          paragraphs: [m("We read every message and reply to those that need an answer. Usually responds in 24 hours.")],
        },
      ]}
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          url: absoluteUrl(PATH),
          name: t("Contact Us"),
          mainEntity: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: site.name, email: CONTACT_EMAIL },
        }}
      />
    </InfoPage>
  );
};

export default ContactPage;
