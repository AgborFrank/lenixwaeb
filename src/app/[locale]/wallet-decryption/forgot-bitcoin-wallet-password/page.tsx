import type { Metadata } from "next";
import Header from "../../components/header";
import Footer from "../../components/footer";
import WalletRecoveryArticle from "../components/wallet-recovery-article";
import articleJson from "../../../../../messages/en/forgot-bitcoin-wallet-password.json";
import type { WalletRecoveryArticleContent } from "@/lib/wallet-recovery-article";

const article = articleJson as WalletRecoveryArticleContent;

export const metadata: Metadata = {
  title: { absolute: article.meta.title },
  description: article.meta.description,
};

export default function ForgotBitcoinWalletPasswordPage() {
  return (
    <>
      <Header />
      <WalletRecoveryArticle
        article={article}
        imageSrc="/assets/img/investigate.webp"
        imageAlt="Investigation workspace used when reviewing a forgotten Bitcoin wallet password"
      />
      <Footer />
    </>
  );
}
