export interface ArticleTableBlock {
  type: "table";
  headers: string[];
  rows: string[][];
}

export interface ArticleListBlock {
  type: "ul" | "ol";
  items: string[];
}

export interface ArticleTextBlock {
  type: "p" | "h2" | "h3" | "quote";
  text: string;
}

export interface ArticleCtaBlock {
  type: "cta";
  label: string;
  href: string;
}

export type ArticleBlock =
  | ArticleTableBlock
  | ArticleListBlock
  | ArticleTextBlock
  | ArticleCtaBlock;

export interface ArticleFaqItem {
  q: string;
  a: string;
}

export interface WalletRecoveryArticleContent {
  meta: {
    title: string;
    description: string;
  };
  slug: string;
  h1: string;
  byline: string;
  blocks: ArticleBlock[];
  faq: {
    heading: string;
    items: ArticleFaqItem[];
  };
  jsonLd: Record<string, unknown>;
}

export function appHrefFromDraft(href: string): string {
  const prefix = "https://lenixprotocol.com/en";
  if (href === prefix || href === `${prefix}/`) return "/";
  if (href.startsWith(`${prefix}/`)) return href.slice(prefix.length);
  return href;
}

export function isInternalHref(href: string): boolean {
  return href.startsWith("/") && !href.startsWith("//");
}
