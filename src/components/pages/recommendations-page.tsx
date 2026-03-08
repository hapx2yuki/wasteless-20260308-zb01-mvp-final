"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Funnel,
  ListFilter,
  SearchX,
  TriangleAlert,
} from "lucide-react";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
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
import { DEFAULT_SUCCESS_MESSAGES, PAGE_SIZE_OPTIONS } from "@/lib/constants";
import { mergeRecommendationViews, updateDemoStore } from "@/lib/demo-store";
import { formatDateTime, formatYen } from "@/lib/formatters";
import type { ApiListResponse, RecommendationView } from "@/lib/types";

const savedViews = [
  { id: "urgent", label: "期限が近い候補", query: "期限帯: 閉店三時間前" },
  { id: "display", label: "棚札確認が必要", query: "表示監査: 確認待ち" },
  { id: "high", label: "高リスク候補", query: "リスク: 高" },
];

export function RecommendationsPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [expiryBand, setExpiryBand] = useState("all");
  const [storeCode, setStoreCode] = useState("all");
  const [department, setDepartment] = useState("all");
  const [risk, setRisk] = useState("all");
  const [sortBy, setSortBy] = useState("priorityRank");
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const deferredQuery = useDeferredValue(query);

  const url = useMemo(() => {
    const params = new URLSearchParams({
      page: String(page),
      per_page: String(perPage),
      q: deferredQuery,
      sort_by: sortBy,
      order,
      expiryBand,
      storeCode,
      department,
      risk,
    });

    return `/api/recommendations?${params.toString()}`;
  }, [deferredQuery, department, expiryBand, order, page, perPage, risk, sortBy, storeCode]);

  const resource = useApiResource<ApiListResponse<RecommendationView>>(
    url,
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

  async function handleBulkSelect() {
    if (selectedIds.length === 0) {
      toast.error("候補を一件以上選択してください。");
      return;
    }

    const response = await fetch("/api/recommendations/bulk-select", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ids: selectedIds }),
    });
    const payload = (await response.json()) as {
      error?: { message?: string };
    };

    if (!response.ok) {
      toast.error(payload.error?.message ?? "承認キューへの追加に失敗しました。");
      return;
    }

    updateDemoStore((store) => ({
      ...store,
      learningQueue: store.learningQueue,
    }));
    toast.success(DEFAULT_SUCCESS_MESSAGES.recommendations);
    setSelectedIds([]);
    router.push("/approvals");
  }

  function toggleSelection(id: string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  const items = merged?.data ?? [];
  const meta = merged?.meta;

  if (resource.loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="候補選定"
          title="値引候補一覧"
          description="期限帯、店舗、部門、リスクで候補を絞り込み、承認キューへ送る対象を選定します。"
        />
        <Card className="border-slate-200 bg-white/95 shadow-sm">
          <CardContent className="grid gap-4 px-6 py-6 lg:grid-cols-[2fr_repeat(4,1fr)]">
            <Skeleton className="h-10 w-full" />
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </CardContent>
        </Card>
        <Card className="border-slate-200 bg-white/95 shadow-sm">
          <CardContent className="space-y-4 px-6 py-6">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="grid gap-4 lg:grid-cols-[auto_2fr_repeat(6,1fr)]">
                <Skeleton className="h-6 w-6" />
                {Array.from({ length: 7 }).map((__, innerIndex) => (
                  <Skeleton key={innerIndex} className="h-6 w-full" />
                ))}
              </div>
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
        title="候補の取得に失敗しました"
        description="条件を保持したまま再試行します。ネットワーク状態と API 応答を確認してください。"
        onRetry={resource.reload}
      />
    );
  }

  if (!merged || items.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title="候補がありません"
        description="期限帯か店舗条件を見直してください。現在の条件では対象 SKU が見つかりません。"
        ctaHref="/recommendations"
        ctaLabel="条件をリセットする"
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="候補選定"
        title="値引候補一覧"
        description="当日処理すべき SKU を期限帯、優先度、部門条件で探索し、承認対象を選定します。"
        actions={
          <Button className="active:scale-[0.98]" onClick={handleBulkSelect}>
            承認へ進む
          </Button>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Card className="border-slate-200 bg-white/95 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>検索と条件</CardTitle>
              <p className="mt-1 text-sm text-slate-500">
                期限帯、店舗、部門、リスク区分の四軸で候補を絞り込みます。
              </p>
            </div>
            <Sheet>
              <SheetTrigger
                render={
                  <Button variant="outline" className="md:hidden">
                    <Funnel data-icon="inline-start" />
                    絞り込み
                  </Button>
                }
              />
              <SheetContent side="bottom" className="rounded-t-3xl">
                <SheetHeader>
                  <SheetTitle>絞り込み条件</SheetTitle>
                </SheetHeader>
                <div className="grid gap-3 px-4 pb-6">
                  <Input
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setPage(1);
                    }}
                    placeholder="商品名、SKU、店舗名で検索"
                  />
                  <FilterControls
                    expiryBand={expiryBand}
                    storeCode={storeCode}
                    department={department}
                    risk={risk}
                    sortBy={sortBy}
                    order={order}
                    perPage={perPage}
                    onExpiryBandChange={(value) => value && setExpiryBand(value)}
                    onStoreCodeChange={(value) => value && setStoreCode(value)}
                    onDepartmentChange={(value) => value && setDepartment(value)}
                    onRiskChange={(value) => value && setRisk(value)}
                    onSortByChange={(value) => value && setSortBy(value)}
                    onOrderChange={(value) => value && setOrder(value)}
                    onPerPageChange={(value) => setPerPage(Number(value))}
                  />
                </div>
              </SheetContent>
            </Sheet>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="hidden grid-cols-[2fr_repeat(6,1fr)] gap-3 md:grid">
              <Input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
                placeholder="商品名、SKU、店舗名で検索"
              />
              <FilterControls
                expiryBand={expiryBand}
                storeCode={storeCode}
                department={department}
                risk={risk}
                sortBy={sortBy}
                order={order}
                perPage={perPage}
                onExpiryBandChange={(value) => value && setExpiryBand(value)}
                onStoreCodeChange={(value) => value && setStoreCode(value)}
                onDepartmentChange={(value) => value && setDepartment(value)}
                onRiskChange={(value) => value && setRisk(value)}
                onSortByChange={(value) => value && setSortBy(value)}
                onOrderChange={(value) => value && setOrder(value)}
                onPerPageChange={(value) => setPerPage(Number(value))}
              />
            </div>
            <div className="flex items-center justify-between">
              <ResultCount total={meta?.total ?? 0} page={meta?.page ?? 1} perPage={meta?.per_page ?? 10} />
              <Badge variant="outline">{selectedIds.length}件選択中</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white/95 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ListFilter className="size-4" />
              最近使った条件
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Command className="border border-slate-200 bg-slate-50">
              <CommandInput placeholder="条件名で検索" />
              <CommandList>
                <CommandEmpty>保存済み条件はありません。</CommandEmpty>
                <CommandGroup heading="おすすめ条件">
                  {savedViews.map((view) => (
                    <CommandItem
                      key={view.id}
                      value={view.label}
                      onSelect={() => {
                        if (view.id === "high") {
                          setRisk("高");
                        }
                        if (view.id === "urgent") {
                          setExpiryBand("閉店三時間前");
                        }
                        if (view.id === "display") {
                          setSortBy("scheduledApplyAt");
                          setOrder("asc");
                        }
                        setPage(1);
                      }}
                    >
                      <div>
                        <p className="font-medium text-slate-900">{view.label}</p>
                        <p className="text-xs text-slate-500">{view.query}</p>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200 bg-white/95 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>本日の値引候補</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              優先度、期限、推奨率、粗利影響を横断して確認できます。
            </p>
          </div>
          <Badge variant="secondary">検索 / フィルタ / ソート / ページネーション対応</Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>選択</TableHead>
                  <TableHead>商品</TableHead>
                  <TableHead>店舗</TableHead>
                  <TableHead>期限帯</TableHead>
                  <TableHead>優先度</TableHead>
                  <TableHead>推奨率</TableHead>
                  <TableHead>棚札</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id} className="hover:bg-muted/50">
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.includes(item.id)}
                        onCheckedChange={() => toggleSelection(item.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="font-medium text-slate-900">{item.itemName}</p>
                        <p className="text-sm text-slate-500">
                          {item.skuCode} / {item.department}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p>{item.storeName}</p>
                        <p className="text-sm text-slate-500">{item.managerName}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={item.wasteRiskLevel === "高" ? "destructive" : "secondary"}>
                        {item.expiryBand}
                      </Badge>
                    </TableCell>
                    <TableCell>{item.priorityRank}</TableCell>
                    <TableCell>{item.recommendedDiscountPct}%</TableCell>
                    <TableCell>{item.displayCheckStatus}</TableCell>
                    <TableCell>
                      <Button
                        nativeButton={false}
                        render={<Link href={`/recommendations/${item.id}`} />}
                        variant="outline"
                        size="sm"
                      >
                        詳細を見る
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="grid gap-3 md:hidden">
            {items.map((item) => (
              <Card
                key={item.id}
                className="border-slate-200 bg-slate-50/80 shadow-sm transition-shadow duration-150 hover:shadow-md"
              >
                <CardContent className="space-y-3 px-4 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-slate-900">{item.itemName}</p>
                      <p className="text-sm text-slate-500">{item.skuCode}</p>
                    </div>
                    <Checkbox
                      checked={selectedIds.includes(item.id)}
                      onCheckedChange={() => toggleSelection(item.id)}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant={item.wasteRiskLevel === "高" ? "destructive" : "secondary"}>
                      {item.wasteRiskLevel}
                    </Badge>
                    <Badge variant="outline">{item.expiryBand}</Badge>
                    <Badge variant="outline">{item.storeName}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm text-slate-600">
                    <div>
                      <p className="text-slate-400">推奨価格</p>
                      <p className="font-medium text-slate-900">
                        {formatYen(item.recommendedPriceYen)}円
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">適用予定</p>
                      <p className="font-medium text-slate-900">
                        {formatDateTime(item.scheduledApplyAt)}
                      </p>
                    </div>
                  </div>
                  <Button
                    nativeButton={false}
                    render={<Link href={`/recommendations/${item.id}`} />}
                    variant="outline"
                    className="w-full"
                  >
                    詳細を見る
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <AppPagination page={meta?.page ?? 1} totalPages={meta?.total_pages ?? 1} onPageChange={setPage} />
        </CardContent>
      </Card>
    </div>
  );
}

function FilterControls(props: {
  expiryBand: string;
  storeCode: string;
  department: string;
  risk: string;
  sortBy: string;
  order: "asc" | "desc";
  perPage: number;
  onExpiryBandChange: (value: string | null) => void;
  onStoreCodeChange: (value: string | null) => void;
  onDepartmentChange: (value: string | null) => void;
  onRiskChange: (value: string | null) => void;
  onSortByChange: (value: string | null) => void;
  onOrderChange: (value: "asc" | "desc" | null) => void;
  onPerPageChange: (value: string | null) => void;
}) {
  return (
    <>
      <Select value={props.expiryBand} onValueChange={props.onExpiryBandChange}>
        <SelectTrigger><SelectValue placeholder="期限帯" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">期限帯</SelectItem>
          <SelectItem value="閉店三時間前">閉店三時間前</SelectItem>
          <SelectItem value="閉店二時間前">閉店二時間前</SelectItem>
          <SelectItem value="翌日午前">翌日午前</SelectItem>
        </SelectContent>
      </Select>
      <Select value={props.storeCode} onValueChange={props.onStoreCodeChange}>
        <SelectTrigger><SelectValue placeholder="店舗" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">店舗</SelectItem>
          <SelectItem value="TK001">新宿中央店</SelectItem>
          <SelectItem value="TK002">池袋西口店</SelectItem>
          <SelectItem value="OS001">梅田東店</SelectItem>
          <SelectItem value="ST001">札幌大通店</SelectItem>
        </SelectContent>
      </Select>
      <Select value={props.department} onValueChange={props.onDepartmentChange}>
        <SelectTrigger><SelectValue placeholder="部門" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">部門</SelectItem>
          <SelectItem value="惣菜">惣菜</SelectItem>
          <SelectItem value="日配">日配</SelectItem>
        </SelectContent>
      </Select>
      <Select value={props.risk} onValueChange={props.onRiskChange}>
        <SelectTrigger><SelectValue placeholder="リスク" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">リスク</SelectItem>
          <SelectItem value="高">高</SelectItem>
          <SelectItem value="中">中</SelectItem>
          <SelectItem value="低">低</SelectItem>
        </SelectContent>
      </Select>
      <Select value={props.sortBy} onValueChange={props.onSortByChange}>
        <SelectTrigger><SelectValue placeholder="ソート" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="priorityRank">優先度</SelectItem>
          <SelectItem value="scheduledApplyAt">適用予定</SelectItem>
          <SelectItem value="recommendedDiscountPct">推奨率</SelectItem>
          <SelectItem value="grossMarginImpactYen">粗利影響</SelectItem>
        </SelectContent>
      </Select>
      <Select value={props.order} onValueChange={props.onOrderChange}>
        <SelectTrigger><SelectValue placeholder="順序" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="asc">昇順</SelectItem>
          <SelectItem value="desc">降順</SelectItem>
        </SelectContent>
      </Select>
      <Select value={String(props.perPage)} onValueChange={props.onPerPageChange}>
        <SelectTrigger><SelectValue placeholder="件数" /></SelectTrigger>
        <SelectContent>
          {PAGE_SIZE_OPTIONS.map((option) => (
            <SelectItem key={option} value={String(option)}>
              {option}件
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}
