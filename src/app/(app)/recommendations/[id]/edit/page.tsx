import type { Metadata } from "next";

import { RecommendationEditPage } from "@/components/pages/recommendation-edit-page";

export const metadata: Metadata = {
  title: "推奨編集 | 旬値運用クラウド",
  description: "推奨価格を上書きし、例外判断を記録するフォーム画面。",
};

export default function RecommendationEditRoute() {
  return <RecommendationEditPage />;
}
