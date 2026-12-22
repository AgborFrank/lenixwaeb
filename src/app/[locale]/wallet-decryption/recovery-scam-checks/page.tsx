import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import Header from "../../components/header";
import Footer from "../../components/footer";
import WalletRecoveryArticle from "../components/wallet-recovery-article";
import articleJson from "../../../../../messages/en/recovery-scam-checks.json";
import type { WalletRecoveryArticleContent } from "@/lib/wallet-recovery-article";

const article = articleJson as WalletRecoveryArticleContent;
const CANONICAL = "https://lenixprotocol.com/en/wallet-decryption/recovery-scam-checks";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  if (locale !== "en") {
    return {};
  }

  return {
    title: { absolute: article.meta.title },
    description: article.meta.description,
    alternates: {
      canonical: CANONICAL,
      languages: {
        en: CANONICAL,
        "x-default": CANONICAL,
      },
    },
  };
}

export default async function RecoveryScamChecksPage() {
  const locale = await getLocale();
  if (locale !== "en") {
    notFound();
  }

  return (
    <>
      <Header hideCryptoRecoveryLinks />
      <WalletRecoveryArticle
        article={article}
        imageSrc="/assets/img/scale.webp"
        imageAlt="Scale representing checks used to judge a wallet recovery provider"
      />
      <Footer hideCryptoRecoveryLinks />
    </>
  );
}
