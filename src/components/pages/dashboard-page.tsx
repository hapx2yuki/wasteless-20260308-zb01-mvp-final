"use client";

import Link from "next/link";
import { useEffect } from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  ChartColumnIncreasing,
  PackageSearch,
  TriangleAlert,
} from "lucide-react";
import {
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiResource } from "@/components/shared/use-api-resource";
import {
  ActionLink,
  EmptyState,
  ErrorState,
  MetricCard,
  PageHeader,
} from "@/components/shared/page-primitives";
import { DEFAULT_SUCCESS_MESSAGES } from "@/lib/constants";
import { formatDateTime, formatYen } from "@/lib/formatters";
import type {
  ActivityFeedItem,
  DashboardSummary,
  DiscountMixPoint,
  WasteTrendPoint,
} from "@/lib/types";

const chartPalette = ["var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

export function DashboardPage() {
  const summary = useApiResource<DashboardSummary>("/api/dashboard/summary");
  const trend = useApiResource<WasteTrendPoint[]>("/api/dashboard/trends", (payload) => {
    const typed = payload as { wasteTrend: WasteTrendPoint[] };
    return typed.wasteTrend;
  });
  const mix = useApiResource<DiscountMixPoint[]>("/api/dashboard/trends", (payload) => {
    const typed = payload as { discountMix: DiscountMixPoint[] };
    return typed.discountMix;
  });
  const activity = useApiResource<ActivityFeedItem[]>("/api/activity-feed");

  useEffect(() => {
    const success = new URLSearchParams(window.location.search).get("success");
    if (!success) {
      return;
    }

    if (success === "approvals") {
      toast.success(DEFAULT_SUCCESS_MESSAGES.approvals);
    }
  }, []);

  if (summary.loading || trend.loading || mix.loading || activity.loading) {
    return (
      <div className="space-y-6">
      <PageHeader
          eyebrow="本日の運用統制"
          title="ダッシュボード"
          description="今日の値引運用を一画面で俯瞰し、承認滞留と廃棄高リスクを先に処理します。"
          actions={
            <>
              <ActionLink href="/recommendations" label="優先候補を見る" />
              <ActionLink href="/approvals" label="承認待ちを処理" variant="default" />
            </>
          }
        />
        <div className="grid gap-4 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <Card className="border-slate-200 bg-white/95 shadow-sm">
            <CardHeader className="space-y-4">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-14 w-48" />
              <Skeleton className="h-4 w-32" />
            </CardHeader>
          </Card>
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="border-slate-200 bg-white/95 shadow-sm">
              <CardHeader className="space-y-4">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-10 w-24" />
                <Skeleton className="h-4 w-28" />
              </CardHeader>
            </Card>
          ))}
        </div>
        <div className="grid gap-4 xl:grid-cols-[1.7fr_1.3fr]">
          <Card className="border-slate-200 bg-white/95 shadow-sm">
            <CardHeader>
              <CardTitle>廃棄率トレンド</CardTitle>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[320px] w-full" />
            </CardContent>
          </Card>
          <Card className="border-slate-200 bg-white/95 shadow-sm">
            <CardHeader>
              <CardTitle>値引率構成比</CardTitle>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[320px] w-full" />
            </CardContent>
          </Card>
        </div>
        <Card className="border-slate-200 bg-white/95 shadow-sm">
          <CardHeader>
            <CardTitle>直近アクティビティ</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4">
                <Skeleton className="size-11 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-56" />
                  <Skeleton className="h-4 w-72" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (summary.error || trend.error || mix.error || activity.error) {
    return (
      <ErrorState
        icon={TriangleAlert}
        title="通信状態を確認して再読み込みしてください"
        description="ダッシュボード情報の取得に失敗しました。店舗データの更新タイミングとネットワーク状態を確認してください。"
        onRetry={() => {
          summary.reload();
          trend.reload();
          mix.reload();
          activity.reload();
        }}
      />
    );
  }

  if (
    !summary.data ||
    !activity.data ||
    activity.data.length === 0 ||
    summary.data.heroRiskYen === 0
  ) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="まだ今日の値引データがありません"
        description="当日データが取り込まれると、高リスク金額と承認待ち件数がここに表示されます。"
        ctaHref="/recommendations"
        ctaLabel="当日データを確認する"
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="本日の運用統制"
        title="ダッシュボード"
        description="本日の廃棄高リスク金額、承認滞留、棚札確認の抜け漏れをひと目で確認し、値引運用の次アクションを揃えます。"
        actions={
          <>
            <ActionLink href="/recommendations" label="優先候補を見る" />
            <ActionLink href="/approvals" label="承認待ちを処理" variant="default" />
            <ActionLink href="/learning" label="週次レビューを確認" />
          </>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[1.4fr_repeat(4,1fr)]">
        <MetricCard
          title="本日の廃棄高リスク金額"
          value={formatYen(summary.data.heroRiskYen)}
          unit="円"
          trendText={summary.data.heroTrendText}
          emphasis
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-emerald-50 px-4 py-3">
              <p className="text-sm text-emerald-900">承認待ち</p>
              <p className="mt-1 text-2xl font-semibold text-emerald-950">
                {summary.data.queueCount}件
              </p>
            </div>
            <div className="rounded-2xl bg-amber-50 px-4 py-3">
              <p className="text-sm text-amber-900">棚札未確認</p>
              <p className="mt-1 text-2xl font-semibold text-amber-950">
                {summary.data.unresolvedDisplayChecks}件
              </p>
            </div>
          </div>
        </MetricCard>
        {summary.data.kpis.map((kpi) => (
          <MetricCard
            key={kpi.id}
            title={kpi.title}
            value={formatYen(kpi.value)}
            unit={kpi.unit}
            trendText={kpi.trendText}
          >
            <div className="flex items-center gap-1">
              {kpi.sparkline.map((value, index) => (
                <div
                  key={`${kpi.id}-${index}`}
                  className="h-10 flex-1 rounded-full bg-emerald-100"
                  style={{ height: `${Math.max(18, value / 300)}px` }}
                />
              ))}
            </div>
          </MetricCard>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.7fr_1.3fr]">
        <Card className="border-slate-200 bg-white/95 shadow-sm transition-shadow duration-150 hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>廃棄率トレンド</CardTitle>
              <p className="mt-1 text-sm text-slate-500">
                実績と目標の差を週次で監視します。
              </p>
            </div>
            <Badge variant="secondary">7日 / 30日 / 90日</Badge>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend.data ?? []}>
                <XAxis dataKey="week" stroke="var(--color-muted-foreground)" />
                <YAxis unit="%" stroke="var(--color-muted-foreground)" />
                <Tooltip
                  formatter={(value) => [`${Number(value ?? 0).toFixed(1)}%`, "廃棄率"]}
                  labelFormatter={(label) => `${label}`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="実績"
                  stroke="var(--chart-1)"
                  strokeWidth={3}
                  animationDuration={800}
                />
                <Line
                  type="monotone"
                  dataKey="目標"
                  stroke="var(--chart-2)"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                  animationDuration={800}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white/95 shadow-sm transition-shadow duration-150 hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>値引率構成比</CardTitle>
              <p className="mt-1 text-sm text-slate-500">
                値引率帯ごとの候補構成を確認します。
              </p>
            </div>
            <Badge variant="outline">本日分</Badge>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={mix.data ?? []}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={95}
                  animationDuration={800}
                >
                  {(mix.data ?? []).map((item, index) => (
                    <Cell key={item.name} fill={chartPalette[index % chartPalette.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${Number(value ?? 0)}件`, "構成数"]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200 bg-white/95 shadow-sm transition-shadow duration-150 hover:shadow-md">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>直近アクティビティ</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              最新5件の承認、差戻し、棚札確認を表示します。
            </p>
          </div>
          <Link href="/audit" className={buttonVariants({ variant: "outline", size: "sm" })}>
            実行履歴へ
            <ArrowRight data-icon="inline-end" />
          </Link>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[280px] pr-4">
            <div className="space-y-3">
              {activity.data.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3 md:flex-row md:items-center md:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-slate-900">{item.title}</p>
                      <Badge variant={item.tone === "warning" ? "destructive" : "secondary"}>
                        {item.actor}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600">{item.description}</p>
                  </div>
                  <div className="text-sm text-slate-500">{formatDateTime(item.happenedAt)}</div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <Card className="border-emerald-100 bg-emerald-50/70 shadow-sm">
        <CardContent className="flex flex-col gap-4 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-emerald-900">
              <ChartColumnIncreasing className="size-5" />
              <p className="font-semibold">本部共有用の週次レビューが更新されています</p>
            </div>
            <p className="text-sm leading-6 text-emerald-900/80">
              廃棄率は前週比で 0.1pt 改善しました。今週は「閉店二時間前アラート」の採択可否を確認してください。
            </p>
          </div>
          <Button
            nativeButton={false}
            render={<Link href="/learning" />}
            className="active:scale-[0.98]"
          >
            学習レビューへ移動
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
