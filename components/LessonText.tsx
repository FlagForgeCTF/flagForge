import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";

// Course text is written in the admin area; picture emojis don't belong in a lesson
const withoutEmoji = (text: string) => text.replace(/(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)\uFE0F? ?/gu, "");

/** A lesson's Markdown, as readers see it. Scripts and other unsafe HTML are dropped. */
const LessonText = ({ children }: { children: string }) => (
  <div className="lesson prose prose-lg prose-gray max-w-none dark:prose-invert">
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]} rehypePlugins={[rehypeRaw, rehypeSanitize]}>
      {withoutEmoji(children)}
    </ReactMarkdown>
  </div>
);

export default LessonText;
