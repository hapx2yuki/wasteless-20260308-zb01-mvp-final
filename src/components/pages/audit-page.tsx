"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ClipboardCheck,
  TriangleAlert,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useApiResource } from "@/components/shared/use-api-resource";
import {
  AppPagination,
  EmptyState,
  ErrorState,
  PageHeader,
  ResultCount,
} from "@/components/shared/page-primitives";
import { DEFAULT_SUCCESS_MESSAGES } from "@/lib/constants";
import { mergeAuditLogViews, updateDemoStore } from "@/lib/demo-store";
import { formatDateTime, formatYen } from "@/lib/formatters";
import type { ApiListResponse, AuditLogView } from "@/lib/types";

export function AuditPage() {
  const [query, setQuery] = useState("");
  const [displayCheckStatus, setDisplayCheckStatus] = useState("all");
  const [rollback, setRollback] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const resource = useApiResource<ApiListResponse<AuditLogView>>(
    `/api/audit-logs?page=${page}&per_page=10&q=${encodeURIComponent(query)}&displayCheckStatus=${displayCheckStatus}&rollback=${rollback}&sort_by=appliedAt&order=desc`,
    (payload) => payload as ApiListResponse<AuditLogView>,
  );

  const merged = useMemo(
    () =>
      resource.data
        ? {
            ...resource.data,
            data: mergeAuditLogViews(resource.data.data),
          }
        : null,
    [resource.data],
  );

  async function handleBulkDisplayCheck() {
    if (selectedIds.length === 0) {
      toast.error("更新対象を選択してください。");
      return;
    }

    await Promise.all(
      selectedIds.map((id) =>
        fetch(`/api/audit-logs/${id}/display-check`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ displayCheckStatus: "確認済み" }),
        }),
      ),
    );

    updateDemoStore((store) => ({
      ...store,
      displayChecks: {
        ...store.displayChecks,
        ...Object.fromEntries(selectedIds.map((id) => [id, "確認済み"])),
      },
    }));
    toast.success(DEFAULT_SUCCESS_MESSAGES.audit);
    setSelectedIds([]);
    resource.reload();
  }

  const rows = merged?.data ?? [];

  if (resource.loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="監査証跡"
          title="実行履歴"
          description="承認後の価格反映状況と表示履歴を監査し、説明責任を果たします。"
        />
        <Card className="border-slate-200 bg-white/95 shadow-sm">
          <CardContent className="grid gap-4 px-6 py-6 lg:grid-cols-[2fr_repeat(3,1fr)]">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
        <Skeleton className="h-[360px] w-full rounded-3xl" />
      </div>
    );
  }

  if (resource.error) {
    return (
      <ErrorState
        icon={TriangleAlert}
        title="監査履歴の取得に失敗しました"
        description="表示状態を確認して再試行してください。"
        onRetry={resource.reload}
      />
    );
  }

  if (!merged || rows.length === 0) {
    return (
      <EmptyState
        icon={ClipboardCheck}
        title="表示履歴はまだありません"
        description="承認を完了すると履歴が蓄積されます。まずは承認キューを処理してください。"
        ctaHref="/approvals"
        ctaLabel="承認キューへ"
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="監査証跡"
        title="実行履歴"
        description="表示確認状態、差戻し理由、価格差分をまとめて確認し、監査説明に耐える履歴を残します。"
        actions={
          <Button onClick={handleBulkDisplayCheck} className="active:scale-[0.98]">
            表示確認済みにする
          </Button>
        }
      />

      <Card className="border-slate-200 bg-white/95 shadow-sm">
        <CardHeader className="grid gap-3 lg:grid-cols-[2fr_repeat(3,1fr)]">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="SKU、承認者、差戻し理由で検索"
          />
          <Select value={displayCheckStatus} onValueChange={(value) => value && setDisplayCheckStatus(value)}>
            <SelectTrigger><SelectValue placeholder="表示確認状態" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">表示確認状態</SelectItem>
              <SelectItem value="確認済み">確認済み</SelectItem>
              <SelectItem value="確認待ち">確認待ち</SelectItem>
              <SelectItem value="未着手">未着手</SelectItem>
            </SelectContent>
          </Select>
          <Select value={rollback} onValueChange={(value) => value && setRollback(value)}>
            <SelectTrigger><SelectValue placeholder="ロールバック要否" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">ロールバック要否</SelectItem>
              <SelectItem value="yes">必要</SelectItem>
              <SelectItem value="no">不要</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center justify-end">
            <ResultCount total={merged.meta.total} page={merged.meta.page} perPage={merged.meta.per_page} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <ClipboardCheck className="size-4" />
            <AlertTitle>監査メモ</AlertTitle>
            <AlertDescription>
              表示確認が未完了の項目は、棚札差替えの証跡を添えて 24 時間以内に更新してください。
            </AlertDescription>
          </Alert>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>選択</TableHead>
                <TableHead>商品</TableHead>
                <TableHead>承認者</TableHead>
                <TableHead>変更前</TableHead>
                <TableHead>変更後</TableHead>
                <TableHead>表示確認状態</TableHead>
                <TableHead>理由</TableHead>
                <TableHead>時刻</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-muted/50">
                  <TableCell>
                    <Checkbox
                      checked={selectedIds.includes(row.id)}
                      onCheckedChange={() =>
                        setSelectedIds((current) =>
                          current.includes(row.id)
                            ? current.filter((value) => value !== row.id)
                            : [...current, row.id],
                        )
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <p className="font-medium text-slate-900">{row.itemName}</p>
                      <p className="text-sm text-slate-500">{row.storeName}</p>
                    </div>
                  </TableCell>
                  <TableCell>{row.approverName}</TableCell>
                  <TableCell>{formatYen(row.shelfPriceBeforeYen)}円</TableCell>
                  <TableCell>{formatYen(row.shelfPriceAfterYen)}円</TableCell>
                  <TableCell>
                    <Badge variant={row.displayCheckStatus === "確認済み" ? "secondary" : "destructive"}>
                      {row.displayCheckStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <HoverCard>
                      <HoverCardTrigger
                        render={<Button variant="outline" size="sm">理由を見る</Button>}
                      />
                      <HoverCardContent>
                        <p className="font-medium text-slate-900">{row.reasonLabelJa}</p>
                        <p className="mt-2 text-sm text-slate-600">{row.overrideNote}</p>
                      </HoverCardContent>
                    </HoverCard>
                  </TableCell>
                  <TableCell>{formatDateTime(row.appliedAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <AppPagination page={merged.meta.page} totalPages={merged.meta.total_pages} onPageChange={setPage} />
        </CardContent>
      </Card>

      <Card className="border-slate-200 bg-white/95 shadow-sm">
        <CardHeader>
          <CardTitle>監査サマリー</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 px-4 py-4">
            <p className="text-sm text-slate-500">価格差分合計</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {formatYen(rows.reduce((sum, row) => sum + row.deltaYen, 0))}円
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-4 py-4">
            <p className="text-sm text-slate-500">未確認件数</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {rows.filter((row) => row.displayCheckStatus !== "確認済み").length}件
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-4 py-4">
            <p className="text-sm text-slate-500">差戻し件数</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {rows.filter((row) => row.actionType.includes("差戻し")).length}件
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
