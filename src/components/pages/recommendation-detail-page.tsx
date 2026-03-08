"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { toast } from "sonner";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useApiResource } from "@/components/shared/use-api-resource";
import { EmptyState, ErrorState, PageHeader } from "@/components/shared/page-primitives";
import { updateDemoStore } from "@/lib/demo-store";
import { formatDate, formatDateTime, formatYen } from "@/lib/formatters";
import type { RecommendationDetailPayload } from "@/lib/types";
import { ClipboardList, TriangleAlert } from "lucide-react";

export function RecommendationDetailPage() {
  const params = useParams<{ id: string }>();
  const resource = useApiResource<RecommendationDetailPayload>(
    `/api/recommendations/${params.id}`,
    (payload) =>
      ((payload as { data?: RecommendationDetailPayload }).data ??
        payload) as RecommendationDetailPayload,
  );

  const detail = useMemo(() => resource.data, [resource.data]);

  async function handleQueueLearning() {
    const response = await fetch("/api/learning-review/queue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recommendationId: params.id }),
    });

    if (!response.ok) {
      toast.error("学習レビューへの追加に失敗しました。");
      return;
    }

    updateDemoStore((store) => ({
      ...store,
      learningQueue: Array.from(new Set([...store.learningQueue, params.id])),
    }));
    toast.success("学習レビュー対象へ追加しました。週次レビューで確認できます。");
  }

  if (resource.loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-6 w-60" />
        <Skeleton className="h-40 w-full rounded-3xl" />
        <Skeleton className="h-[420px] w-full rounded-3xl" />
      </div>
    );
  }

  if (resource.error) {
    return (
      <ErrorState
        icon={TriangleAlert}
        title="詳細の取得に失敗しました"
        description="対象 SKU を確認して再試行してください。"
        onRetry={resource.reload}
      />
    );
  }

  if (!detail?.recommendation) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="この候補に紐づく詳細がまだありません"
        description="候補一覧から別の商品を選択してください。"
        ctaHref="/recommendations"
        ctaLabel="候補一覧へ戻る"
      />
    );
  }

  const recommendation = detail.recommendation;

  return (
    <div className="space-y-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/" />}>ホーム</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/recommendations" />}>
              値引候補一覧
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{recommendation.itemName}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <PageHeader
        eyebrow="候補詳細"
        title="SKU詳細"
        description="価格根拠、承認差分、表示履歴、関連 SKU をまとめて確認できます。"
        actions={
          <>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href={`/recommendations/${recommendation.id}/edit`} />}
            >
              推奨を編集
            </Button>
            <Button onClick={handleQueueLearning}>学習へ追加</Button>
          </>
        }
      />

      <Card className="border-slate-200 bg-white/95 shadow-sm">
        <CardContent className="grid gap-4 px-6 py-6 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-2xl font-semibold text-slate-900">{recommendation.itemName}</p>
              <Badge variant={recommendation.wasteRiskLevel === "高" ? "destructive" : "secondary"}>
                {recommendation.wasteRiskLevel}
              </Badge>
              <Badge variant="outline">{recommendation.expiryBand}</Badge>
            </div>
            <p className="text-sm leading-6 text-slate-600">{recommendation.rationaleSummary}</p>
            <HoverCard>
              <HoverCardTrigger
                render={<Button variant="outline" size="sm">需要シグナル</Button>}
              />
              <HoverCardContent>
                <p className="font-medium text-slate-900">{recommendation.demandSignal}</p>
                <p className="mt-2 text-sm text-slate-600">
                  期限と需要の変化を踏まえた推奨です。
                </p>
              </HoverCardContent>
            </HoverCard>
          </div>
          <div className="rounded-2xl bg-slate-50 px-4 py-4">
            <p className="text-sm text-slate-500">推奨価格</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {formatYen(recommendation.recommendedPriceYen)}円
            </p>
            <p className="mt-2 text-sm text-slate-500">
              現行価格 {formatYen(recommendation.currentPriceYen)}円 / 値引率 {recommendation.recommendedDiscountPct}%
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-4 py-4">
            <p className="text-sm text-slate-500">店舗と期限</p>
            <p className="mt-1 font-medium text-slate-900">{recommendation.storeName}</p>
            <p className="mt-1 text-sm text-slate-500">
              {formatDate(recommendation.expiryDate)} / {formatDateTime(recommendation.scheduledApplyAt)}
            </p>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="rationale">
        <TabsList>
          <TabsTrigger value="rationale">推奨根拠</TabsTrigger>
          <TabsTrigger value="history">承認履歴</TabsTrigger>
          <TabsTrigger value="memo">学習メモ</TabsTrigger>
        </TabsList>
        <TabsContent value="rationale">
          <Card className="border-slate-200 bg-white/95 shadow-sm">
            <CardHeader>
              <CardTitle>価格根拠タイムライン</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              {detail.expiryPolicies.map((policy) => (
                <div key={policy.id} className="rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-4">
                  <p className="font-medium text-slate-900">{policy.customerCopy}</p>
                  <p className="mt-2 text-sm text-slate-600">{policy.legalNote}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="history">
          <Card className="border-slate-200 bg-white/95 shadow-sm">
            <CardHeader>
              <CardTitle>承認・表示履歴</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>アクション</TableHead>
                    <TableHead>担当者</TableHead>
                    <TableHead>価格差分</TableHead>
                    <TableHead>表示確認</TableHead>
                    <TableHead>時刻</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {detail.history.map((item) => (
                    <TableRow key={item.id} className="hover:bg-muted/50">
                      <TableCell>{item.actionType}</TableCell>
                      <TableCell>{item.approverName}</TableCell>
                      <TableCell>{formatYen(item.deltaYen)}円</TableCell>
                      <TableCell>{item.displayCheckStatus}</TableCell>
                      <TableCell>{formatDateTime(item.appliedAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="memo">
          <Card className="border-slate-200 bg-white/95 shadow-sm">
            <CardHeader>
              <CardTitle>関連 SKU</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-3">
              {detail.relatedRecommendations.map((item) => (
                <div key={item.id} className="rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-4">
                  <p className="font-medium text-slate-900">{item.itemName}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {item.storeName} / {item.recommendedDiscountPct}%
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
