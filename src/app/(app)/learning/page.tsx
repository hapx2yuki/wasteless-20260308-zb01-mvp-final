import type { Metadata } from "next";

import { LearningPage } from "@/components/pages/learning-page";

export const metadata: Metadata = {
  title: "廃棄学習レビュー | 旬値運用クラウド",
  description: "改善ルールを採択する学習レビュー画面。",
};

export default function LearningRoute() {
  return <LearningPage />;
}
