"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { FileWarning, TriangleAlert } from "lucide-react";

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
import { Form, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useApiResource } from "@/components/shared/use-api-resource";
import { EmptyState, ErrorState, PageHeader } from "@/components/shared/page-primitives";
import { updateDemoStore } from "@/lib/demo-store";
import { formatYen } from "@/lib/formatters";
import type { RecommendationEditPayload, RecommendationSimulation } from "@/lib/types";

const formSchema = z.object({
  recommendedPriceYen: z.number().int().min(50).max(9999),
  reasonCode: z.string().min(1),
  note: z.string().trim().min(2).max(120),
  scheduledApplyAt: z.string().min(1),
});

type FormValues = z.infer<typeof formSchema>;

export function RecommendationEditPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [simulationOverride, setSimulationOverride] =
    useState<RecommendationSimulation | null>(null);
  const resource = useApiResource<RecommendationEditPayload>(
    `/api/recommendations/${params.id}/edit`,
    (payload) =>
      ((payload as { data?: RecommendationEditPayload }).data ??
        payload) as RecommendationEditPayload,
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onBlur",
    defaultValues: {
      recommendedPriceYen: 0,
      reasonCode: "",
      note: "",
      scheduledApplyAt: "",
    },
  });
  const watchedReasonCode = useWatch({
    control: form.control,
    name: "reasonCode",
  });

  useEffect(() => {
    if (!resource.data?.recommendation) {
      return;
    }

    form.reset({
      recommendedPriceYen: resource.data.recommendation.recommendedPriceYen,
      reasonCode: resource.data.recommendation.overrideReasonCode ?? "STANDARD",
      note: resource.data.recommendation.overrideNote ?? "売場事情を反映して調整します。",
      scheduledApplyAt: resource.data.recommendation.scheduledApplyAt.slice(0, 16),
    });
  }, [form, resource.data]);

  const recommendation = useMemo(
    () => resource.data?.recommendation ?? null,
    [resource.data],
  );
  const simulation = simulationOverride ?? resource.data?.simulation ?? null;

  async function handleSimulate(nextPrice: number) {
    const response = await fetch(`/api/recommendations/${params.id}/simulate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recommendedPriceYen: nextPrice }),
    });

    if (!response.ok) {
      return;
    }

    const payload = (await response.json()) as { data: RecommendationSimulation };
    setSimulationOverride(payload.data);
  }

  async function onSubmit(values: FormValues) {
    const response = await fetch(`/api/recommendations/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    const payload = (await response.json()) as {
      error?: { message?: string };
    };

    if (!response.ok) {
      toast.error(payload.error?.message ?? "保存に失敗しました。");
      return;
    }

    updateDemoStore((store) => ({
      ...store,
      recommendationEdits: {
        ...store.recommendationEdits,
        [params.id]: {
          recommendedPriceYen: values.recommendedPriceYen,
          scheduledApplyAt: values.scheduledApplyAt,
          reasonCode: values.reasonCode,
          note: values.note,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
    toast.success("変更を保存しました。承認キューへ戻ります。");
    router.push("/approvals");
  }

  if (resource.loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-[540px] w-full rounded-3xl" />
      </div>
    );
  }

  if (resource.error) {
    return (
      <ErrorState
        icon={TriangleAlert}
        title="保存に失敗しました"
        description="入力内容は保持されています。ネットワーク状態を確認して再試行してください。"
        onRetry={resource.reload}
      />
    );
  }

  if (!recommendation || !resource.data?.recommendation) {
    return (
      <EmptyState
        icon={FileWarning}
        title="編集対象がありません"
        description="候補一覧から対象を選択してください。"
        ctaHref="/recommendations"
        ctaLabel="候補一覧へ戻る"
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="推奨調整"
        title="推奨編集"
        description="推奨価格、適用時刻、差分理由を編集し、例外判断をログとして残します。"
        actions={
          <AlertDialog>
            <AlertDialogTrigger
              render={<Button variant="outline">変更を破棄</Button>}
            />
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>本当に削除しますか？この操作は取り消せません。</AlertDialogTitle>
                <AlertDialogDescription>
                  保存していない変更は失われます。候補一覧へ戻る場合は、変更を保存してから進めてください。
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>戻る</AlertDialogCancel>
                <AlertDialogAction nativeButton={false} render={<Link href="/recommendations" />}>
                  破棄して戻る
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card className="border-slate-200 bg-white/95 shadow-sm">
          <CardHeader>
            <CardTitle>編集フォーム</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                className="space-y-5"
                onSubmit={form.handleSubmit(onSubmit)}
              >
                <FormItem>
                  <FormLabel required>変更後価格</FormLabel>
                  <Input
                    type="number"
                    {...form.register("recommendedPriceYen", {
                      valueAsNumber: true,
                    })}
                    onBlur={(event) => {
                      void handleSimulate(Number(event.target.value));
                    }}
                  />
                  <FormMessage name="recommendedPriceYen" />
                </FormItem>
                <FormItem>
                  <FormLabel required>差分理由</FormLabel>
                  <Select
                    value={watchedReasonCode}
                    onValueChange={(value) => {
                      if (value) {
                        form.setValue("reasonCode", value);
                      }
                    }}
                  >
                    <SelectTrigger><SelectValue placeholder="差分理由" /></SelectTrigger>
                    <SelectContent>
                      {resource.data.reasonCodes.map((reason) => (
                        <SelectItem key={reason.id} value={reason.reasonCode}>
                          {reason.labelJa}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage name="reasonCode" />
                </FormItem>
                <FormItem>
                  <FormLabel required>補足メモ</FormLabel>
                  <Textarea rows={4} {...form.register("note")} />
                  <FormMessage name="note" />
                </FormItem>
                <FormItem>
                  <FormLabel required>適用時刻</FormLabel>
                  <Input type="datetime-local" {...form.register("scheduledApplyAt")} />
                  <FormMessage name="scheduledApplyAt" />
                </FormItem>
                <Alert>
                  <TriangleAlert className="size-4" />
                  <AlertTitle>入力内容を保持したまま保存できます</AlertTitle>
                  <AlertDescription>
                    原価割れや差分理由未入力はその場で日本語メッセージを表示します。
                  </AlertDescription>
                </Alert>
                <Button type="submit" className="w-full active:scale-[0.98]">
                  変更を保存
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card className="border-slate-200 bg-white/95 shadow-sm">
            <CardHeader>
              <CardTitle>価格シミュレーション</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-2xl bg-slate-50 px-4 py-4">
                <p className="text-sm text-slate-500">予測粗利影響</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">
                  {formatYen(simulation?.projectedGrossMarginImpactYen ?? 0)}円
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-4">
                <p className="text-sm text-slate-500">予測廃棄削減</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">
                  {simulation?.projectedWasteReductionPct ?? 0}%
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-4">
                <p className="text-sm text-slate-500">棚札指示</p>
                <p className="mt-1 text-sm leading-6 text-slate-700">
                  {simulation?.labelInstruction}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-slate-200 bg-white/95 shadow-sm">
            <CardHeader>
              <CardTitle>履歴要約</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">現行価格</span>
                <span className="font-medium text-slate-900">
                  {formatYen(recommendation.currentPriceYen)}円
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">推奨率</span>
                <Badge variant="secondary">{recommendation.recommendedDiscountPct}%</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">状態</span>
                <Badge variant="outline">{recommendation.latestActionType}</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
