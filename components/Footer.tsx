import Link from "./Link";
import { LOGO } from "@/lib/brand";
import { t } from "@/lib/i18n/t";
import { BUMPER_LOTTERIES, WEEKLY_LOTTERIES, type Lottery } from "@/lib/lotteries";
import { ADULTS_NOTE, FOOTER_NOTE, INFO_LINKS, NAV_LINKS } from "@/lib/shell";
import { lotteryPath, site } from "@/lib/site";

const LotteryPills = ({ heading, lotteries }: { heading: string; lotteries: Lottery[] }) => (
  <nav className="ft-pills" aria-label={heading}>
    <p>{heading}</p>
    <ul>
      {lotteries.map(({ code, name }) => (
        <li key={code}>
          <Link href={lotteryPath(code)} prefetch={false}>
            {t(name)}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);

const Footer = () => (
  <footer className="site-footer">
    <div className="wrap ft-in">
      {/* eslint-disable-next-line @next/next/no-img-element -- fixed-size local file */}
      <img
        className="ft-logo"
        src={LOGO.small}
        width={LOGO.smallWidth}
        height={LOGO.smallHeight}
        alt={t("{site} logo", { site: site.name })}
        loading="lazy"
        decoding="async"
      />
      <p className="ft-name">{site.name}</p>
      <p className="ft-tagline">{t(site.tagline)}</p>
      <nav className="ft-links" aria-label={t("This site")}>
        <ul>
          {[...NAV_LINKS, ...INFO_LINKS].map(({ href, label }) => (
            <li key={href}>
              <Link href={href} prefetch={false}>
                {t(label)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <LotteryPills heading={t("Weekly lotteries")} lotteries={WEEKLY_LOTTERIES} />
      <LotteryPills heading={t("Bumper lotteries")} lotteries={BUMPER_LOTTERIES} />
      <p className="ft-note">
        <strong>{t("Disclaimer:")}</strong> {t(FOOTER_NOTE)}
      </p>
    </div>
    <p className="ft-base">
      © {new Date().getFullYear()} {site.domain}. {t(ADULTS_NOTE)}
    </p>
  </footer>
);

export default Footer;
