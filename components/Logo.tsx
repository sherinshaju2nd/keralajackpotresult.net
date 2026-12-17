import Link from "next/link";
import type { SiteConfig } from "@/sites/config";

/** The site's mark, drawn as inline SVG so it stays sharp and needs no image request. */
const Mark = ({ site }: { site: SiteConfig }) => {
  const { brand, brandDark, accent, paper, ink } = site.colors;
    return (
      <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
        <rect width="48" height="48" rx="10" fill={brandDark} />
        <circle cx="24" cy="24" r="14" fill={accent} />
        <circle cx="24" cy="24" r="10.5" fill="none" stroke={brand} strokeWidth="1.2" strokeDasharray="2 2.4" />
        <path d="M21.5 19.6 25.6 17v14h-3.2V21.4l-1.9 1.1z" fill={brand} />
      </svg>
    );
};

const Logo = ({ site }: { site: SiteConfig }) => (
  <Link className="logo" href="/" aria-label={`${site.name} home`}>
    <Mark site={site} />
    <span className="logo-text">{site.name}</span>
  </Link>
);

export default Logo;
