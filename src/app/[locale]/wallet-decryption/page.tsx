import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import Header from "../components/header";
import Footer from "../components/footer";
import WalletDecryptionHero from "./components/wallet-decryption-hero";
import WalletDecryptionAudiences from "./components/wallet-decryption-audiences";
import WalletDecryptionBoundaries from "./components/wallet-decryption-boundaries";
import WalletDecryptionProcess from "./components/wallet-decryption-process";
import WalletDecryptionSupport from "./components/wallet-decryption-support";
import WalletDecryptionCta from "./components/wallet-decryption-cta";
import WalletRecoveryArticle from "./components/wallet-recovery-article";
import articleJson from "../../../../messages/en/wallet-decryption-article.json";
import type { WalletRecoveryArticleContent } from "@/lib/wallet-recovery-article";

const englishArticle = articleJson as WalletRecoveryArticleContent;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  if (locale === "en") {
    return {
      title: { absolute: englishArticle.meta.title },
      description: englishArticle.meta.description,
    };
  }

  const t = await getTranslations("WalletDecryption.meta");
  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function WalletDecryptionPage() {
  const locale = await getLocale();

  if (locale === "en") {
    return (
      <>
        <Header />
        <WalletRecoveryArticle
          article={englishArticle}
          imageSrc="/assets/img/staff.jpg"
          imageAlt="Analyst reviewing wallet recovery case materials"
        />
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <WalletDecryptionHero />
      <WalletDecryptionAudiences />
      <WalletDecryptionBoundaries />
      <WalletDecryptionProcess />
      <WalletDecryptionSupport />
      <WalletDecryptionCta />
      <Footer />
    </>
  );
}
