import Icon, { type IconName } from "./Icon";
import InstallButton from "./InstallButton";
import Link from "./Link";
import Logo from "./Logo";
import LotteryMenu from "./LotteryMenu";
import MenuButton from "./MenuButton";
import NavLink from "./NavLink";
import { LOGO } from "@/lib/brand";
import { getLocale } from "@/lib/i18n/locale";
import { localizePath } from "@/lib/i18n/paths";
import { t } from "@/lib/i18n/t";
import { BUMPER_LOTTERIES, WEEKLY_LOTTERIES } from "@/lib/lotteries";
import { INFO_LINKS, NAV_LINKS } from "@/lib/shell";
import { lotteryPath, site } from "@/lib/site";

/** Id of the side menu, so the menu button can name what it opens. */
const DRAWER_ID = "site-drawer";

const local = (href: string): string => localizePath(getLocale(), href);

/** Weekly and bumper lotteries inside the "Lotteries" drop-down. */
const LotteryLinks = () => (
  <>
    <p className="lm-head">{t("Weekly draws, 3 PM")}</p>
    <ul>
      {WEEKLY_LOTTERIES.map(({ code, name, day }) => (
        <li key={code}>
          <Link href={lotteryPath(code)} prefetch={false}>
            <span className="lm-code">{code}</span>
            <span className="lm-name">{t(name)}</span>
            <span className="lm-side">{t(day)}</span>
          </Link>
        </li>
      ))}
    </ul>
    <p className="lm-head">{t("Bumper draws")}</p>
    <ul>
      {BUMPER_LOTTERIES.map(({ code, name, jackpot }) => (
        <li key={code}>
          <Link href={lotteryPath(code)} prefetch={false}>
            <span className="lm-code">{code}</span>
            <span className="lm-name">{t(name)}</span>
            <span className="lm-side">{jackpot}</span>
          </Link>
        </li>
      ))}
    </ul>
    <Link className="lm-all" href="/lotteries" prefetch={false}>
      {t("All lotteries")} <Icon name="arrow" />
    </Link>
  </>
);

interface DrawerRow {
  href: string;
  label: string;
  note?: string;
  icon: IconName;
}

const DrawerGroup = ({ heading, rows }: { heading: string; rows: DrawerRow[] }) => (
  <>
    <p className="dr-head">{heading}</p>
    <ul className="dr-group">
      {rows.map(({ href, label, note, icon }) => (
        <li key={href}>
          <NavLink href={local(href)}>
            <span className="dr-icon" data-icon={icon}>
              <Icon name={icon} />
            </span>
            <span className="dr-text">
              <span className="dr-label">{t(label)}</span>
              {note ? <span className="dr-note">{t(note)}</span> : null}
            </span>
            <Icon name="chevron" />
          </NavLink>
        </li>
      ))}
    </ul>
  </>
);

/** Side menu of phones and tablets: brand, three quick actions, the main pages, then small links. */
const Drawer = () => (
  <nav className="drawer" id={DRAWER_ID} aria-label={t("Menu")}>
    <div className="dr-brand">
      {/* eslint-disable-next-line @next/next/no-img-element -- fixed-size local file */}
      <img src={LOGO.small} width={LOGO.smallWidth} height={LOGO.smallHeight} alt="" loading="lazy" decoding="async" />
      <span>
        <span className="dr-name">{site.name}</span>
        <span className="dr-tag">{t("Results & live draws")}</span>
      </span>
      <button type="button" className="dr-close" data-menu-close aria-label={t("Close menu")}>
        <Icon name="close" />
      </button>
    </div>
    <div className="dr-quick">
      <Link href="/check-ticket">
        <span className="dr-icon" data-icon="search">
          <Icon name="search" />
        </span>
        {t("Check ticket")}
      </Link>
      <Link href="/yesterday">
        <span className="dr-icon" data-icon="history">
          <Icon name="history" />
        </span>
        {t("Yesterday")}
      </Link>
      <Link href="/bumper">
        <span className="dr-icon" data-icon="gift">
          <Icon name="gift" />
        </span>
        {t("Bumper")}
      </Link>
    </div>
    <DrawerGroup heading={t("Menu")} rows={[...NAV_LINKS, { href: "/lotteries", label: site.nav.lotteries, note: "Weekly and bumper draws", icon: "ticket" }]} />
    <p className="dr-head">{t("About & legal")}</p>
    <ul className="dr-links">
      {INFO_LINKS.map(({ href, label, icon }) => (
        <li key={href}>
          <NavLink href={local(href)}>
            <Icon name={icon} /> {t(label)}
          </NavLink>
        </li>
      ))}
    </ul>
    <InstallButton label={t("Install as an app")} />
  </nav>
);

/**
 * Site header: a white bar that stays on screen. Wide screens show every link with its icon and a
 * lotteries drop-down; phones and tablets get the logo, a ticket-check button and the side menu.
 */
const Header = () => (
  <>
    {site.layout.notice ? (
      <p className="site-notice">
        {t("This is an independent website, not the official site of the Kerala State Lotteries Department.")}
      </p>
    ) : null}
    <header className="site-header">
      <div className="wrap header-inner">
        <Logo site={site} />
        <nav className="site-nav" aria-label={t("Main")}>
          {NAV_LINKS.slice(0, 1).map(({ href, label, icon }) => (
            <NavLink key={href} href={local(href)}>
              <Icon name={icon} />
              {t(label)}
            </NavLink>
          ))}
          <LotteryMenu
            label={
              <>
                <Icon name="ticket" />
                {t(site.nav.lotteries)}
                <Icon name="down" />
              </>
            }
          >
            <LotteryLinks />
          </LotteryMenu>
          {NAV_LINKS.slice(1).map(({ href, label, icon }) => (
            <NavLink key={href} href={local(href)}>
              <Icon name={icon} />
              {t(label)}
            </NavLink>
          ))}
        </nav>
        <div className="header-tools">
          <Link className="header-check" href="/check-ticket">
            <Icon name="search" />
            <span>{t("Check ticket")}</span>
          </Link>
          <MenuButton controls={DRAWER_ID} labels={{ open: t("Menu"), close: t("Close menu") }} />
        </div>
      </div>
      <Drawer />
    </header>
  </>
);

export default Header;
