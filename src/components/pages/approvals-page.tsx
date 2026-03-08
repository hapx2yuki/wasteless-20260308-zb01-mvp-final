"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  BellRing,
  CheckCircle2,
  TriangleAlert,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiResource } from "@/components/shared/use-api-resource";
import {
  AppPagination,
  EmptyState,
  ErrorState,
  MetricCard,
  PageHeader,
  ResultCount,
} from "@/components/shared/page-primitives";
import { DEFAULT_SUCCESS_MESSAGES } from "@/lib/constants";
import { mergeRecommendationViews, updateDemoStore } from "@/lib/demo-store";
import { formatDateTime, formatYen } from "@/lib/formatters";
import type { ApiListResponse, RecommendationView } from "@/lib/types";

export function ApprovalsPage() {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [deadline, setDeadline] = useState("all");
  const [sortBy, setSortBy] = useState("scheduledApplyAt");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [reasonCode, setReasonCode] = useState("STANDARD");

  const resource = useApiResource<ApiListResponse<RecommendationView>>(
    `/api/approvals/queue?page=${page}&per_page=10&q=${encodeURIComponent(query)}&department=${department}&deadline=${deadline}&sort_by=${sortBy}&order=asc`,
    (payload) => payload as ApiListResponse<RecommendationView>,
  );

  const merged = useMemo(
    () =>
      resource.data
        ? {
            ...resource.data,
            data: mergeRecommendationViews(resource.data.data),
          }
        : null,
    [resource.data],
  );

  const activeItem = merged?.data.find((item) => item.id === activeId) ?? null;

  async function handleApprove() {
    if (selectedIds.length === 0) {
      toast.error("承認対象を選択してください。");
      return;
    }

    const response = await fetch("/api/approvals/bulk-approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ids: selectedIds,
        approverName: "佐藤宏樹",
        note: "店長承認で実行",
      }),
    });

    if (!response.ok) {
      toast.error("承認処理に失敗しました。");
      return;
    }

    updateDemoStore((store) => ({
      ...store,
      approvalStatuses: {
        ...store.approvalStatuses,
        ...Object.fromEntries(
          selectedIds.map((id) => [
            id,
            {
              approvalStatus: "approved" as const,
              reasonCode,
              note: "店長承認で実行",
              approverName: "佐藤宏樹",
              updatedAt: new Date().toISOString(),
            },
          ]),
        ),
      },
    }));
    toast.success(DEFAULT_SUCCESS_MESSAGES.approvals);
    setSelectedIds([]);
    resource.reload();
  }

  async function handleReject() {
    if (selectedIds.length === 0) {
      toast.error("差戻し対象を選択してください。");
      return;
    }

    const response = await fetch("/api/approvals/reject", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ids: selectedIds,
        approverName: "佐藤宏樹",
        reasonCode,
        note: "例外判断のため差戻し",
      }),
    });

    if (!response.ok) {
      toast.error("差戻しに失敗しました。");
      return;
    }

    updateDemoStore((store) => ({
      ...store,
      approvalStatuses: {
        ...store.approvalStatuses,
        ...Object.fromEntries(
          selectedIds.map((id) => [
            id,
            {
              approvalStatus: "rejected" as const,
              reasonCode,
              note: "例外判断のため差戻し",
              approverName: "佐藤宏樹",
              updatedAt: new Date().toISOString(),
            },
          ]),
        ),
      },
    }));
    toast.success("差戻しを記録しました。");
    setSelectedIds([]);
    resource.reload();
  }

  const items = merged?.data ?? [];

  if (resource.loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="承認処理"
          title="承認キュー"
          description="推奨価格を短時間で承認、保留、差戻しし、店頭実行へつなぎます。"
        />
        <div className="grid gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="border-slate-200 bg-white/95 shadow-sm">
              <CardHeader className="space-y-4">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-10 w-20" />
              </CardHeader>
            </Card>
          ))}
        </div>
        <Card className="border-slate-200 bg-white/95 shadow-sm">
          <CardContent className="space-y-4 px-6 py-6">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-24 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (resource.error) {
    return (
      <ErrorState
        icon={TriangleAlert}
        title="承認処理に失敗しました"
        description="ネットワーク状態を確認して再試行してください。"
        onRetry={resource.reload}
      />
    );
  }

  if (!merged || items.length === 0) {
    return (
      <EmptyState
        icon={CheckCircle2}
        title="承認待ちはありません"
        description="次は監査履歴を確認してください。棚札未確認の項目だけを残してあります。"
        ctaHref="/audit"
        ctaLabel="実行履歴を見る"
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="承認処理"
        title="承認キュー"
        description="要約カードと一括操作を主役にし、例外候補だけ詳細確認へ送る承認フローです。"
        actions={
          <>
            <Select value={reasonCode} onValueChange={(value) => value && setReasonCode(value)}>
              <SelectTrigger className="w-[220px]">
                <SelectValue placeholder="差分理由" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="STANDARD">推奨値で実行</SelectItem>
                <SelectItem value="STORE_EVENT">店舗イベント対応</SelectItem>
                <SelectItem value="DISPLAY_RISK">棚札反映リスク</SelectItem>
                <SelectItem value="REVIEW_HOLD">本部確認待ち</SelectItem>
              </SelectContent>
            </Select>
            <AlertDialog>
              <AlertDialogTrigger
                render={<Button className="active:scale-[0.98]">まとめて承認</Button>}
              />
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>本当に承認しますか？</AlertDialogTitle>
                  <AlertDialogDescription>
                    この操作は取り消せません。棚札確認対象と承認ログが更新されます。
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>戻る</AlertDialogCancel>
                  <AlertDialogAction onClick={handleApprove}>承認する</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button variant="outline" onClick={handleReject}>
              差戻し
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-4">
        <MetricCard title="承認待ち件数" value={String(items.length)} unit="件" trendText="SLA 30分以内">
          <Progress value={Math.min(items.length * 9, 100)} />
        </MetricCard>
        <MetricCard
          title="想定粗利影響"
          value={formatYen(items.reduce((sum, item) => sum + item.grossMarginImpactYen, 0))}
          unit="円"
          trendText="前日比 +8.4%"
        />
        <MetricCard
          title="高リスク件数"
          value={String(items.filter((item) => item.wasteRiskLevel === "高").length)}
          unit="件"
          trendText="最優先で処理"
        />
        <MetricCard
          title="棚札反映期限まで"
          value="23"
          unit="分"
          trendText="残り時間アラート"
        />
      </div>

      <Card className="border-slate-200 bg-white/95 shadow-sm">
        <CardHeader className="grid gap-3 lg:grid-cols-[2fr_repeat(4,1fr)]">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="SKU と店舗名で絞り込む"
          />
          <Select value={department} onValueChange={(value) => value && setDepartment(value)}>
            <SelectTrigger><SelectValue placeholder="部門" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">部門</SelectItem>
              <SelectItem value="惣菜">惣菜</SelectItem>
              <SelectItem value="日配">日配</SelectItem>
            </SelectContent>
          </Select>
          <Select value={deadline} onValueChange={(value) => value && setDeadline(value)}>
            <SelectTrigger><SelectValue placeholder="承認期限" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">承認期限</SelectItem>
              <SelectItem value="urgent">30分以内</SelectItem>
              <SelectItem value="today">本日中</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={(value) => value && setSortBy(value)}>
            <SelectTrigger><SelectValue placeholder="ソート" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="scheduledApplyAt">承認期限</SelectItem>
              <SelectItem value="grossMarginImpactYen">粗利影響</SelectItem>
              <SelectItem value="recommendedDiscountPct">推定廃棄削減</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center justify-end">
            <ResultCount total={merged.meta.total} page={merged.meta.page} perPage={merged.meta.per_page} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <BellRing className="size-4" />
            <AlertTitle>承認ルール</AlertTitle>
            <AlertDescription>
              高リスク候補は 30 分以内、差戻し時は理由コードを必ず付与します。
            </AlertDescription>
          </Alert>
          <div className="grid gap-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-4 transition-colors hover:bg-muted/50 lg:grid-cols-[auto_2fr_1fr_1fr_1fr_auto]"
              >
                <div className="pt-1">
                  <Checkbox
                    checked={selectedIds.includes(item.id)}
                    onCheckedChange={() =>
                      setSelectedIds((current) =>
                        current.includes(item.id)
                          ? current.filter((value) => value !== item.id)
                          : [...current, item.id],
                      )
                    }
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-slate-900">{item.itemName}</p>
                    <Badge variant={item.wasteRiskLevel === "高" ? "destructive" : "secondary"}>
                      {item.wasteRiskLevel}
                    </Badge>
                    <Badge variant="outline">{item.storeName}</Badge>
                  </div>
                  <p className="text-sm text-slate-600">{item.rationaleSummary}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">変更後価格</p>
                  <p className="font-medium text-slate-900">
                    {formatYen(item.recommendedPriceYen)}円
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">SLA</p>
                  <p className="font-medium text-slate-900">
                    {formatDateTime(item.scheduledApplyAt)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">予測粗利影響</p>
                  <p className="font-medium text-slate-900">
                    {formatYen(item.grossMarginImpactYen)}円
                  </p>
                </div>
                <div className="flex items-start justify-end">
                  <Button variant="outline" size="sm" onClick={() => setActiveId(item.id)}>
                    詳細
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <AppPagination page={merged.meta.page} totalPages={merged.meta.total_pages} onPageChange={setPage} />
        </CardContent>
      </Card>

      <Sheet open={Boolean(activeItem)} onOpenChange={() => setActiveId(null)}>
        <SheetContent side="right">
          {activeItem ? (
            <>
              <SheetHeader>
                <SheetTitle>{activeItem.itemName}</SheetTitle>
                <SheetDescription>
                  {activeItem.storeName} / {activeItem.managerName}
                </SheetDescription>
              </SheetHeader>
              <div className="grid gap-4 px-4 pb-6">
                <Card className="border-slate-200 bg-slate-50/80">
                  <CardHeader>
                    <CardTitle className="text-base">推奨サマリー</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-slate-600">
                    <p>需要シグナル: {activeItem.demandSignal}</p>
                    <p>推奨率: {activeItem.recommendedDiscountPct}%</p>
                    <p>棚札状態: {activeItem.displayCheckStatus}</p>
                  </CardContent>
                </Card>
                <Progress value={72} />
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<a href={`/recommendations/${activeItem.id}/edit`} />}
                >
                  差分編集へ進む
                </Button>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
