import type { Metadata } from "next";

import { ApprovalsPage } from "@/components/pages/approvals-page";

export const metadata: Metadata = {
  title: "承認キュー | 旬値運用クラウド",
  description: "推奨価格を短時間で承認と差戻しに振り分ける画面。",
};

export default function ApprovalsRoute() {
  return <ApprovalsPage />;
}
