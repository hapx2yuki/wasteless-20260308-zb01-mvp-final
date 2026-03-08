import type { Metadata } from "next";

import { AuditPage } from "@/components/pages/audit-page";

export const metadata: Metadata = {
  title: "実行履歴 | 旬値運用クラウド",
  description: "表示履歴を監査する一覧画面。",
};

export default function AuditRoute() {
  return <AuditPage />;
}
