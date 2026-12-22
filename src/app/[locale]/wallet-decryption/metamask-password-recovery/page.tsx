import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import Header from "../../components/header";
import Footer from "../../components/footer";
import WalletRecoveryArticle from "../components/wallet-recovery-article";
import articleJson from "../../../../../messages/en/metamask-password-recovery.json";
import type { WalletRecoveryArticleContent } from "@/lib/wallet-recovery-article";

const article = articleJson as WalletRecoveryArticleContent;
const CANONICAL =
  "https://lenixprotocol.com/en/wallet-decryption/metamask-password-recovery";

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

export default async function MetaMaskPasswordRecoveryPage() {
  const locale = await getLocale();
  if (locale !== "en") {
    notFound();
  }

  return (
    <>
      <Header />
      <WalletRecoveryArticle
        article={article}
        imageSrc="/assets/img/MonitorRisk.webp"
        imageAlt="Monitoring dashboard representing a MetaMask vault recovery review"
      />
      <Footer />
    </>
  );
}
