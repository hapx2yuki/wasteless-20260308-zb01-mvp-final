import type { Metadata } from "next";

import { RecommendationsPage } from "@/components/pages/recommendations-page";

export const metadata: Metadata = {
  title: "値引候補一覧 | 旬値運用クラウド",
  description: "優先候補を探索し、承認対象を選定する一覧画面。",
};

export default function RecommendationsRoute() {
  return <RecommendationsPage />;
}
