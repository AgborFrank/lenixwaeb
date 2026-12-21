import type { Metadata } from "next";
import Header from "../../components/header";
import Footer from "../../components/footer";
import WalletRecoveryArticle from "../components/wallet-recovery-article";
import articleJson from "../../../../../messages/en/recovery-scam-checks.json";
import type { WalletRecoveryArticleContent } from "@/lib/wallet-recovery-article";

const article = articleJson as WalletRecoveryArticleContent;

export const metadata: Metadata = {
  title: { absolute: article.meta.title },
  description: article.meta.description,
};

export default function RecoveryScamChecksPage() {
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
