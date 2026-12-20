import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { CONTACT_EMAIL, LEGAL_UPDATED, OPERATOR, pageMetadata, site } from "@/lib/site";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  await initLocale(params);
  return pageMetadata({ title: t("Privacy policy"), description: `What ${site.name} collects when you visit, how it is used, the service providers involved and your rights.`, path: "/privacy-policy" });
};

const PrivacyPage = async ({ params }: PageProps) => {
  await initLocale(params);
  return (
  <InfoPage
    title="Privacy policy"
    path="/privacy-policy"
    updated={LEGAL_UPDATED}
    numbered
    sections={[
      {
        paragraphs: [
          `This Privacy Policy explains how ${site.name} ("we", "us" or "our") handles information when you use the website ${site.domain} (the "Service").${OPERATOR ? ` The Service is run by ${OPERATOR}.` : ""} By using the Service you agree to the practices described here.`,
        ],
      },
      {
        heading: "Purpose of the Service",
        paragraphs: [
          `${site.name} is an independent website that publishes Kerala State lottery results for information only. We are not a lottery operator, we are not affiliated with the Directorate of Kerala State Lotteries, and we do not sell tickets or handle prize claims.`,
        ],
      },
      {
        heading: "Information we collect",
        list: [
          "Automatically collected data: IP address, browser and device type, the page requested and the time of the request. Our hosting provider records these in standard server logs.",
          "Ticket numbers you check: a number typed into the ticket check is sent to our server so it can be compared with published results. It is not stored with your name or any account, because the Service has no accounts.",
          "Information you provide: your email address and anything you write, if you email us.",
        ],
        after: [
          "You can use the Service without registering. We do not collect payment details, government ID numbers or lottery ticket purchase data.",
        ],
      },
      {
        heading: "How we use information",
        list: [
          "To run, secure and improve the Service.",
          "To show lottery results and answer ticket checks.",
          "To reply to questions and correction requests.",
          "To comply with legal obligations and prevent abuse.",
        ],
      },
      {
        heading: "Cookies",
        paragraphs: [
          "The Service does not set advertising cookies and does not need cookies to work. The analytics tool described below may set cookies to count visits. If you block cookies in your browser, nothing on the Service stops working.",
        ],
      },
      {
        heading: "Advertising and analytics",
        paragraphs: [
          "The Service currently shows no advertising.",
          "We use Google Tag Manager and Google Analytics, provided by Google, to understand how many people visit, which pages they read and roughly where visits come from. These tools may set cookies and collect information such as your IP address, device and browser type, pages viewed and the referring website. We use this information only in aggregate to improve the Service, and we do not use it to identify you.",
          "Google processes this information under its own privacy policy (policies.google.com/privacy). You can opt out of Google Analytics with the Google Analytics opt-out browser add-on (tools.google.com/dlpage/gaoptout), or by blocking cookies in your browser.",
        ],
      },
      {
        heading: "Service providers",
        list: [
          "Vercel hosts the website and keeps standard server logs (such as IP address and request time) for security and reliability.",
          "Supabase stores the lottery results database that the Service reads. No visitor data is written to it.",
          "Our email provider handles any email you send us.",
        ],
        after: ["These providers process data under their own privacy policies."],
      },
      {
        heading: "Sharing and disclosure",
        paragraphs: ["We do not sell personal information. We share information only:"],
        list: [
          "with the service providers listed above, so they can run the Service for us;",
          "when required by law, regulation or legal process;",
          "to protect our rights, our visitors or the public against fraud, security problems or misuse.",
        ],
      },
      {
        heading: "Retention and security",
        paragraphs: [
          "We keep personal data only as long as it is needed for the purposes above or as the law requires. Emails are kept until your question is resolved and deleted within 12 months. We use reasonable technical and organisational measures to protect information, but no method of transmission or storage is completely secure.",
        ],
      },
      {
        heading: "Children",
        paragraphs: [
          "The Service is intended for adults aged 18 and over. We do not knowingly collect personal information from anyone under 18. If you believe a minor has sent us information, contact us and we will delete it.",
        ],
      },
      {
        heading: "Your rights",
        paragraphs: ["Depending on where you live, you may have the right to:"],
        list: [
          "ask what personal data we hold about you;",
          "ask us to correct or delete it;",
          "object to or restrict certain processing;",
          "complain to your local data protection authority.",
        ],
        after: [`To use these rights, write to ${CONTACT_EMAIL}. We reply within 30 days.`],
      },
      {
        heading: "Changes to this policy",
        paragraphs: ['We may update this policy from time to time. Changes are posted on this page with a new "Last updated" date.'],
      },
      {
        heading: "Contact us",
        paragraphs: [`Questions about this policy or your data: ${OPERATOR ? `${OPERATOR}, ` : ""}${CONTACT_EMAIL}.`],
      },
    ]}
  />
  );
};

export default PrivacyPage;
