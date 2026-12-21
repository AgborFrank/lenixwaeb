import type { Metadata } from "next";
import Header from "../../components/header";
import Footer from "../../components/footer";
import WalletRecoveryArticle from "../components/wallet-recovery-article";
import articleJson from "../../../../../messages/en/metamask-password-recovery.json";
import type { WalletRecoveryArticleContent } from "@/lib/wallet-recovery-article";

const article = articleJson as WalletRecoveryArticleContent;

export const metadata: Metadata = {
  title: { absolute: article.meta.title },
  description: article.meta.description,
};

export default function MetaMaskPasswordRecoveryPage() {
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
