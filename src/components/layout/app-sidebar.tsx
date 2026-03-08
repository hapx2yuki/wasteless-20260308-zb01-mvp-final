"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BellRing,
  ChartColumnIncreasing,
  ClipboardCheck,
  Gauge,
  PackageSearch,
  Settings2,
  UserRound,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { DEMO_BANNER_TEXT, SACRED_CORE_ELEMENTS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/", label: "ダッシュボード", icon: Gauge },
  { href: "/recommendations", label: "値引候補", icon: PackageSearch },
  { href: "/approvals", label: "承認キュー", icon: BellRing },
  { href: "/audit", label: "実行履歴", icon: ClipboardCheck },
  { href: "/learning", label: "学習レビュー", icon: ChartColumnIncreasing },
  { href: "/settings", label: "設定", icon: Settings2 },
  { href: "/profile", label: "アカウント", icon: UserRound },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <SidebarProvider defaultOpen>
      <Sidebar className="border-r border-slate-200">
        <SidebarHeader className="gap-3 border-b border-slate-200 px-4 py-4">
          <div className="rounded-2xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-amber-500 p-4 text-white shadow-lg">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-100">
              食品ロス削減デモ
            </p>
            <h2 className="mt-2 text-xl font-semibold">旬値運用クラウド</h2>
            <p className="mt-2 text-sm leading-6 text-emerald-50/90">
              惣菜と日配の値引判断を、承認と監査まで一画面で前に進める運用 UI。
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-3 py-3 text-sm text-emerald-900">
            {DEMO_BANNER_TEXT}
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>主要メニュー</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navigation.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={
                        item.href === "/"
                          ? pathname === item.href
                          : pathname.startsWith(item.href)
                      }
                      tooltip={item.label}
                      render={<Link href={item.href} />}
                    >
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>運用の核</SidebarGroupLabel>
            <SidebarGroupContent>
              <div className="grid gap-2 px-2">
                {SACRED_CORE_ELEMENTS.map((item) => (
                  <div
                    key={item}
                    className="rounded-xl border border-slate-200 bg-white/90 px-3 py-3 text-sm leading-6 text-slate-700 shadow-sm"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t border-slate-200 px-4 py-4">
          <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-700">PoC 対象</span>
              <Badge variant="outline">惣菜 / 日配</Badge>
            </div>
            <p className="mt-2 leading-6 text-slate-500">
              店長承認と棚札確認までを含む narrow scope 実装。
            </p>
          </div>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.14),_transparent_28%),linear-gradient(180deg,_#f8fbf7_0%,_#f7f6f1_100%)]">
        <div className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
          <div className="flex items-center justify-between px-4 py-3 md:px-6">
            <div className="flex items-center gap-3">
              <SidebarTrigger />
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-emerald-700 uppercase">
                  店舗運用画面
                </p>
                <p className="text-sm text-slate-500">
                  スマートフォン、タブレット、デスクトップに最適化
                </p>
              </div>
            </div>
            <div className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm text-amber-900">
              期限・承認・監査・学習
            </div>
          </div>
        </div>
        <main
          className={cn(
            "min-h-[calc(100vh-73px)] px-4 py-6 transition-all duration-200 md:px-6 lg:px-8",
          )}
        >
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
