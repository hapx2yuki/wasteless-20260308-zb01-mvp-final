import type { Metadata } from "next";

import { DashboardPage } from "@/components/pages/dashboard-page";

export const metadata: Metadata = {
  title: "ダッシュボード | 旬値運用クラウド",
  description: "本日の値引運用状態を俯瞰する業務ダッシュボード。",
};

export default function HomePage() {
  return <DashboardPage />;
}
