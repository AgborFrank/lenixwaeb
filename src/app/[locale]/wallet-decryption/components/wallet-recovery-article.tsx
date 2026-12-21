import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { home } from "@/lib/home-styles";
import {
  appHrefFromDraft,
  type ArticleBlock,
  type WalletRecoveryArticleContent,
} from "@/lib/wallet-recovery-article";
import { ArticleRichText } from "./article-rich-text";

interface WalletRecoveryArticleProps {
  article: WalletRecoveryArticleContent;
  imageSrc: string;
  imageAlt: string;
}

function ArticleTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: string[][];
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-neutral-800">
      <table className="min-w-full border-collapse text-left text-sm">
        <thead className="bg-neutral-900">
          <tr>
            {headers.map((header) => (
              <th
                key={header}
                scope="col"
                className="border-b border-neutral-800 px-4 py-3 font-semibold text-white"
              >
                <ArticleRichText text={header} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-b border-neutral-800 last:border-b-0">
              {row.map((cell, cellIndex) => (
                <td
                  key={`${rowIndex}-${cellIndex}`}
                  className="px-4 py-3 align-top text-neutral-300 leading-relaxed"
                >
                  {cell ? <ArticleRichText text={cell} /> : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ArticleBlocks({ blocks }: { blocks: ArticleBlock[] }) {
  return (
    <div className="space-y-5">
      {blocks.map((block, index) => {
        if (block.type === "h2") {
          return (
            <h2 key={index} className={`${home.title} pt-6 text-3xl sm:text-4xl`}>
              {block.text}
            </h2>
          );
        }
        if (block.type === "h3") {
          return (
            <h3 key={index} className="pt-2 text-xl font-semibold text-white">
              {block.text}
            </h3>
          );
        }
        if (block.type === "quote") {
          return (
            <blockquote
              key={index}
              className="border-l-2 border-yellow-400/80 pl-4 text-base text-neutral-300 leading-relaxed"
            >
              <ArticleRichText text={block.text} />
            </blockquote>
          );
        }
        if (block.type === "ul") {
          return (
            <ul key={index} className="list-disc space-y-2 pl-5 text-neutral-300">
              {block.items.map((item) => (
                <li key={item} className="leading-relaxed">
                  <ArticleRichText text={item} />
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === "ol") {
          return (
            <ol key={index} className="list-decimal space-y-2 pl-5 text-neutral-300">
              {block.items.map((item) => (
                <li key={item} className="leading-relaxed">
                  <ArticleRichText text={item} />
                </li>
              ))}
            </ol>
          );
        }
        if (block.type === "table") {
          return <ArticleTable key={index} headers={block.headers} rows={block.rows} />;
        }
        if (block.type === "cta") {
          return (
            <p key={index}>
              <Link href={appHrefFromDraft(block.href)} className={home.btnPrimary}>
                {block.label}
              </Link>
            </p>
          );
        }
        if (block.type === "p") {
          return (
            <p key={index} className="text-base text-neutral-300 leading-relaxed">
              <ArticleRichText text={block.text} />
            </p>
          );
        }
        return null;
      })}
    </div>
  );
}

export default function WalletRecoveryArticle({
  article,
  imageSrc,
  imageAlt,
}: WalletRecoveryArticleProps) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(article.jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <article className="bg-black">
        <header className="bg-neutral-950 pt-28 pb-12 lg:pt-32 lg:pb-16">
          <div className={`${home.container} max-w-3xl space-y-5`}>
            <h1 className="text-4xl sm:text-5xl font-semibold text-white tracking-tight leading-[1.1]">
              {article.h1}
            </h1>
            <p className="text-sm text-neutral-400">{article.byline}</p>
          </div>
        </header>

        <div className={`${home.container} max-w-3xl py-12 lg:py-16`}>
          <div className={`${home.media} mb-10 rounded-lg`}>
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
              priority
            />
          </div>

          <ArticleBlocks blocks={article.blocks} />

          <section className="mt-14 space-y-6">
            <h2 className={`${home.title} text-3xl sm:text-4xl`}>{article.faq.heading}</h2>
            <div className="space-y-6">
              {article.faq.items.map((item) => (
                <div key={item.q} className="border-l-2 border-yellow-400/80 pl-4">
                  <h3 className="text-lg font-semibold text-white mb-2">{item.q}</h3>
                  <p className="text-base text-neutral-300 leading-relaxed">
                    <ArticleRichText text={item.a} />
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </article>
    </>
  );
}
