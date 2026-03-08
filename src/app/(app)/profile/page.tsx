import type { Metadata } from "next";

import { ProfilePage } from "@/components/pages/profile-page";

export const metadata: Metadata = {
  title: "アカウント | 旬値運用クラウド",
  description: "担当情報と通知先を更新するプロフィール画面。",
};

export default function ProfileRoute() {
  return <ProfilePage />;
}
