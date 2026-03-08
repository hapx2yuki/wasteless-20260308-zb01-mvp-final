import type { Metadata } from "next";

import { SettingsPage } from "@/components/pages/settings-page";

export const metadata: Metadata = {
  title: "設定 | 旬値運用クラウド",
  description: "通知条件と承認権限を調整する設定画面。",
};

export default function SettingsRoute() {
  return <SettingsPage />;
}
