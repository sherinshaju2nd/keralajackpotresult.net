/** People who write the guides. Data only. */
import type { BlogAuthor } from "./types";

export const JERIN_JOHN: BlogAuthor = {
  id: "jerin-john",
  name: "Jerin John",
  role: "Branding & Digital Marketing Expert",
  bio: "Jerin John writes the guides on Kerala Jackpot Result. He explains how Kerala State lottery results, prizes and claims work in plain language, and checks every guide against the official rules and notices of the Kerala State Lotteries Department.",
  photo: "/authors/jerin-john.webp",
  photoLarge: "/authors/jerin-john.jpg",
};

/** Author of every guide unless a post names another. */
export const DEFAULT_AUTHOR = JERIN_JOHN;
