"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HomeSectionHeader } from "./home-section-header";
import { home } from "@/lib/home-styles";

export default function Credibility() {
  const t = useTranslations("Home.Credibility");
  const locale = useLocale();

  return (
    <section className={`${home.section} bg-black`}>
      <div className={home.container}>
        <HomeSectionHeader
          align="center"
          eyebrow={t("eyebrow")}
          title={`${t("title1")}${t("title2")}`}
          description={t("subtitle1")}
        />

        <div className="grid md:grid-cols-2 gap-5 max-w-4xl mx-auto">
          <article className={`${home.card} ${home.cardBody} flex flex-col items-start`}>
            <p className="text-sm text-neutral-300 leading-relaxed mb-6 flex-1">{t("col1_text")}</p>
            <Link href="/security" className={home.textLink}>
              {t("col1_btn")} →
            </Link>
          </article>

          <article className={`${home.card} ${home.cardBody} flex flex-col items-start`}>
            <p className="text-sm text-neutral-300 leading-relaxed mb-6 flex-1">{t("col2_text")}</p>
            <Link href="/about" className={home.textLink}>
              {t("col2_btn")} →
            </Link>
          </article>
        </div>

        {locale === "en" ? (
          <p className="mt-8 text-center text-sm text-neutral-400">
            Still hold the wallet file and lost the password? Read our{" "}
            <Link href="/wallet-decryption" className={home.textLink}>
              crypto wallet recovery
            </Link>{" "}
            page.
          </p>
        ) : null}
      </div>
    </section>
  );
}
