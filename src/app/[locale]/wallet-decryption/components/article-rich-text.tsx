import { Link } from "@/i18n/navigation";
import { appHrefFromDraft, isInternalHref } from "@/lib/wallet-recovery-article";
import { home } from "@/lib/home-styles";

const TOKEN = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;

interface ArticleRichTextProps {
  text: string;
  className?: string;
}

export function ArticleRichText({ text, className }: ArticleRichTextProps) {
  const parts = text.split(TOKEN).filter((part) => part.length > 0);

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={index} className="font-semibold text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }

        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code
              key={index}
              className="rounded bg-neutral-900 px-1 py-0.5 font-mono text-[0.9em] text-neutral-200"
            >
              {part.slice(1, -1)}
            </code>
          );
        }

        const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (linkMatch) {
          const [, label, rawHref] = linkMatch;
          const href = appHrefFromDraft(rawHref);
          if (isInternalHref(href)) {
            return (
              <Link key={index} href={href} className={home.textLink}>
                {label}
              </Link>
            );
          }
          return (
            <a
              key={index}
              href={href}
              className={home.textLink}
              rel="noopener noreferrer"
              target="_blank"
            >
              {label}
            </a>
          );
        }

        return <span key={index}>{part}</span>;
      })}
    </span>
  );
}
