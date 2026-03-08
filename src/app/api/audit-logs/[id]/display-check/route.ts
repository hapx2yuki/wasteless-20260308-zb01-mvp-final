import {
  displayCheckSchema,
  jsonError,
  jsonSingle,
  withRouteError,
} from "@/lib/api-helpers";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  return withRouteError(async () => {
    const { id } = await context.params;
    const parsed = displayCheckSchema.safeParse(await request.json());

    if (!parsed.success) {
      return jsonError("INVALID_DISPLAY_CHECK", "表示確認状態を選択してください。");
    }

    return jsonSingle({
      id,
      displayCheckStatus: parsed.data.displayCheckStatus,
    });
  });
}
