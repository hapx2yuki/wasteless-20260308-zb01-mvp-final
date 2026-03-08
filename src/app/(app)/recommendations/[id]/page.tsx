import type { Metadata } from "next";

import { RecommendationDetailPage } from "@/components/pages/recommendation-detail-page";

export const metadata: Metadata = {
  title: "SKU詳細 | 旬値運用クラウド",
  description: "候補の価格根拠と承認差分を確認する詳細画面。",
};

export default function RecommendationDetailRoute() {
  return <RecommendationDetailPage />;
}
