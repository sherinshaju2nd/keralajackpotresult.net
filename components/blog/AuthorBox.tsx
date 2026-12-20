import { AuthorAvatar } from "./GuideCard";
import type { BlogAuthor } from "@/lib/blog/types";

/** "About the author" panel at the end of a guide. */
const AuthorBox = ({ author }: { author: BlogAuthor }) => (
  <aside className="author-box" aria-labelledby="author-box-name">
    <AuthorAvatar author={author} size={88} />
    <div>
      <p className="author-box-kicker">Written by</p>
      <p className="author-box-name" id="author-box-name">
        {author.name}
      </p>
      <p className="author-box-role">{author.role}</p>
      <p className="author-box-bio">{author.bio}</p>
    </div>
  </aside>
);

export default AuthorBox;
