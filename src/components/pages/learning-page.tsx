"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Sparkles, TriangleAlert } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useApiResource } from "@/components/shared/use-api-resource";
import { EmptyState, ErrorState, MetricCard, PageHeader } from "@/components/shared/page-primitives";
import { mergeLearningSnapshots, updateDemoStore } from "@/lib/demo-store";
import type { LearningReviewPayload } from "@/lib/types";

export function LearningPage() {
  const [view, setView] = useState("store");
  const resource = useApiResource<LearningReviewPayload>(
    "/api/learning-review",
    (payload) =>
      ((payload as { data?: LearningReviewPayload }).data ??
        payload) as LearningReviewPayload,
  );

  const merged = useMemo(
    () =>
      resource.data
        ? {
            ...resource.data,
            snapshots: mergeLearningSnapshots(resource.data.snapshots),
          }
        : null,
    [resource.data],
  );

  async function handleAdopt(id: string) {
    const response = await fetch("/api/learning-review/adopt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: [id], reviewerName: "本部商品部" }),
    });

    if (!response.ok) {
      toast.error("採択に失敗しました。");
      return;
    }

    updateDemoStore((store) => ({
      ...store,
      adoptedLearningIds: Array.from(new Set([...store.adoptedLearningIds, id])),
    }));
    toast.success("改善ルールを採択しました。次週の候補生成へ反映します。");
    resource.reload();
  }

  if (resource.loading) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="学習ループ" title="廃棄学習レビュー" description="前週比と改善候補を読み、次週へ反映するルールを決定します。" />
        <div className="grid gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32 w-full rounded-3xl" />
          ))}
        </div>
        <Skeleton className="h-[420px] w-full rounded-3xl" />
      </div>
    );
  }

  if (resource.error) {
    return (
      <ErrorState
        icon={TriangleAlert}
        title="学習レビューの取得に失敗しました"
        description="週次バッチの状態を確認して再試行してください。"
        onRetry={resource.reload}
      />
    );
  }

  if (!merged || merged.snapshots.length === 0) {
    return (
      <EmptyState
        icon={Sparkles}
        title="まだ学習候補がありません"
        description="今週の実行履歴が蓄積されると、比較チャートと採択候補が表示されます。"
        ctaHref="/audit"
        ctaLabel="実行履歴を見る"
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="学習ループ"
        title="廃棄学習レビュー"
        description="値引結果と廃棄結果を比較し、次週へ反映する改善ルールを決定します。"
      />

      <div className="grid gap-4 lg:grid-cols-4">
        <MetricCard title="廃棄率改善" value={`${merged.weeklyHighlights.wasteRateDeltaPct}`} unit="pt" trendText="前週比">
        </MetricCard>
        <MetricCard title="値引率改善" value={`${merged.weeklyHighlights.markdownRateDeltaPct}`} unit="pt" trendText="前週比">
        </MetricCard>
        <MetricCard title="粗利改善" value={`${merged.weeklyHighlights.grossMarginDeltaPct}`} unit="pt" trendText="前週比">
        </MetricCard>
        <MetricCard title="削減時間" value={`${merged.weeklyHighlights.executionTimeSavedMinutes}`} unit="分" trendText="前週比">
        </MetricCard>
      </div>

      <Tabs defaultValue="store" value={view} onValueChange={setView}>
        <TabsList>
          <TabsTrigger value="store">店舗比較</TabsTrigger>
          <TabsTrigger value="department">部門比較</TabsTrigger>
          <TabsTrigger value="weekly">週比較</TabsTrigger>
        </TabsList>
        <TabsContent value={view}>
          <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
            <Card className="border-slate-200 bg-white/95 shadow-sm">
              <CardHeader>
                <CardTitle>比較チャート</CardTitle>
              </CardHeader>
              <CardContent className="h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={merged.snapshots}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="reviewWeek" />
                    <YAxis />
                    <Tooltip />
                    <Line dataKey="wasteRatePct" stroke="var(--chart-1)" strokeWidth={3} />
                    <Line dataKey="markdownRatePct" stroke="var(--chart-2)" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card className="border-slate-200 bg-white/95 shadow-sm">
              <CardHeader>
                <CardTitle>レビューコメント</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-slate-600">
                <Alert>
                  <Sparkles className="size-4" />
                  <AlertTitle>今週の所見</AlertTitle>
                  <AlertDescription>
                    高優先候補の固定表示が惣菜部門で有効でした。日配は低リスク候補の一括承認を維持します。
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <Card className="border-slate-200 bg-white/95 shadow-sm">
        <CardHeader>
          <CardTitle>改善候補一覧</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>週</TableHead>
                <TableHead>部門</TableHead>
                <TableHead>改善ルール</TableHead>
                <TableHead>状態</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {merged.snapshots.map((item) => (
                <TableRow key={item.id} className="hover:bg-muted/50">
                  <TableCell>{item.reviewWeek}</TableCell>
                  <TableCell>{item.department}</TableCell>
                  <TableCell>{item.adoptedRule}</TableCell>
                  <TableCell>
                    <Badge variant={item.reviewStatus === "採択済み" ? "secondary" : "outline"}>
                      {item.reviewStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={item.reviewStatus === "採択済み"}
                      onClick={() => handleAdopt(item.id)}
                    >
                      採択する
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
