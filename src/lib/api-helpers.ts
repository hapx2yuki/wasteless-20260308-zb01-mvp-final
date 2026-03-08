import { NextResponse } from "next/server";
import { z } from "zod";

import type { ApiListResponse, ListQueryParams, SortOrder } from "@/lib/types";

export const idsPayloadSchema = z.object({
  ids: z.array(z.string()).min(1, "対象を一件以上選択してください。"),
});

export const recommendationPatchSchema = z.object({
  recommendedPriceYen: z
    .number({ error: "変更後価格を入力してください。" })
    .int("価格は整数で入力してください。")
    .min(50, "価格は50円以上で入力してください。")
    .max(9999, "価格は9999円以下で入力してください。"),
  reasonCode: z.string().min(1, "差分理由を選択してください。"),
  note: z
    .string()
    .trim()
    .min(2, "補足メモを2文字以上入力してください。")
    .max(120, "補足メモは120文字以内で入力してください。"),
  scheduledApplyAt: z.string().min(1, "適用時刻を入力してください。"),
});

export const simulateSchema = z.object({
  recommendedPriceYen: z
    .number({ error: "シミュレーション価格を入力してください。" })
    .int("価格は整数で入力してください。")
    .min(50)
    .max(9999),
});

export const approvalSchema = idsPayloadSchema.extend({
  approverName: z.string().min(1, "承認者名を入力してください。"),
  note: z.string().trim().min(1, "承認メモを入力してください。").max(80),
});

export const rejectionSchema = idsPayloadSchema.extend({
  approverName: z.string().min(1, "差戻し担当者名を入力してください。"),
  reasonCode: z.string().min(1, "差戻し理由を選択してください。"),
  note: z.string().trim().min(2, "差戻しメモを入力してください。").max(120),
});

export const learningQueueSchema = z.object({
  recommendationId: z.string().min(1, "候補 ID が必要です。"),
});

export const learningAdoptSchema = idsPayloadSchema.extend({
  reviewerName: z.string().min(1, "レビュー担当者名を入力してください。"),
});

export const displayCheckSchema = z.object({
  displayCheckStatus: z.enum(["確認済み", "確認待ち", "未着手"]),
});

export const settingsSchema = z.object({
  notificationUrgent: z.boolean(),
  notificationMail: z.boolean(),
  notificationSlack: z.boolean(),
  approvalSlaMinutes: z
    .number()
    .int("SLA は整数分で入力してください。")
    .min(10)
    .max(90),
  defaultDepartment: z.string().min(1),
  autoQueueThresholdPct: z.number().min(5).max(50),
  riskEscalationLevel: z.string().min(1),
  displayAuditRequired: z.boolean(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "氏名を入力してください。").max(32),
  email: z.string().email("メールアドレスの形式を確認してください。"),
  slackId: z.string().trim().min(2).max(32),
  phone: z
    .string()
    .trim()
    .regex(/^0\d{1,4}-\d{1,4}-\d{4}$/, "電話番号の形式を確認してください。"),
});

export function jsonSingle<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ data }, init);
}

export function jsonList<T>(payload: ApiListResponse<T>, init?: ResponseInit) {
  return NextResponse.json(payload, init);
}

export function jsonError(code: string, message: string, status = 400) {
  return NextResponse.json(
    {
      error: {
        code,
        message,
      },
    },
    { status },
  );
}

export function parseJsonBody<T>(value: unknown, schema: z.ZodSchema<T>) {
  return schema.safeParse(value);
}

function getPositiveInt(value: string | null, fallback: number, max = 100) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric < 1) {
    return fallback;
  }

  return Math.min(Math.trunc(numeric), max);
}

export function parseListQuery(url: URL): ListQueryParams {
  return {
    page: getPositiveInt(url.searchParams.get("page"), 1, 999),
    perPage: getPositiveInt(url.searchParams.get("per_page"), 10, 100),
    q: (url.searchParams.get("q") ?? "").trim(),
    sortBy: (url.searchParams.get("sort_by") ?? "createdAt").trim(),
    order: (url.searchParams.get("order") ?? "desc") === "asc" ? "asc" : "desc",
    filters: Object.fromEntries(
      [...url.searchParams.entries()].filter(([key]) =>
        !["page", "per_page", "q", "sort_by", "order"].includes(key),
      ),
    ),
  };
}

type QueryConfig<T> = {
  searchKeys: Array<keyof T>;
  sorters: Record<string, (item: T) => string | number>;
  filters?: Record<string, (item: T, value: string) => boolean>;
};

export function applyListQuery<T>(
  items: T[],
  params: ListQueryParams,
  config: QueryConfig<T>,
) {
  const loweredQuery = params.q.toLowerCase();
  let result = [...items];

  if (loweredQuery) {
    result = result.filter((item) =>
      config.searchKeys.some((key) =>
        String(item[key] ?? "")
          .toLowerCase()
          .includes(loweredQuery),
      ),
    );
  }

  if (config.filters) {
    Object.entries(params.filters).forEach(([key, value]) => {
      if (!value || value === "all") {
        return;
      }

      const predicate = config.filters?.[key];
      if (predicate) {
        result = result.filter((item) => predicate(item, value));
      }
    });
  }

  const sortAccessor =
    config.sorters[params.sortBy] ?? config.sorters.createdAt ?? (() => 0);
  const direction = params.order === "asc" ? 1 : -1;

  result.sort((left, right) => {
    const leftValue = sortAccessor(left);
    const rightValue = sortAccessor(right);

    if (leftValue === rightValue) {
      return 0;
    }

    return leftValue > rightValue ? direction : -direction;
  });

  const total = result.length;
  const totalPages = Math.max(1, Math.ceil(total / params.perPage));
  const page = Math.min(params.page, totalPages);
  const start = (page - 1) * params.perPage;
  const data = result.slice(start, start + params.perPage);

  return {
    data,
    meta: {
      total,
      page,
      per_page: params.perPage,
      total_pages: totalPages,
    },
  };
}

export async function withRouteError(
  handler: () => Promise<NextResponse> | NextResponse,
) {
  try {
    return await handler();
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "予期しないエラーが発生しました。時間をおいて再試行してください。";

    return jsonError("UNEXPECTED_ERROR", message, 500);
  }
}

export function parseOrder(value: string | null): SortOrder {
  return value === "asc" ? "asc" : "desc";
}
