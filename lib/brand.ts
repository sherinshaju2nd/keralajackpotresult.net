/** The site's logo files in /public and their pixel sizes (so images never shift the layout). */
export const LOGO = {
  src: "/logo.webp",
  png: "/logo.png",
  width: 1327,
  height: 1348,
  small: "/logo-small.webp",
  smallWidth: 1327,
  smallHeight: 1348,
} as const;

/** The homepage banner picture in /public/hero: <file>-<width>.webp and <file>-phone-<width>.webp. */
export const HERO = {
  file: "kerala-houseboat-sunset",
  alt: "Kerala backwaters at sunset with a houseboat, coconut palms and a tiled village house",
} as const;
