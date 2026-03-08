import { approvalSchema, jsonError, jsonSingle, withRouteError } from "@/lib/api-helpers";

export async function POST(request: Request) {
  return withRouteError(async () => {
    const parsed = approvalSchema.safeParse(await request.json());

    if (!parsed.success) {
      return jsonError("INVALID_APPROVAL", "承認内容を確認してください。");
    }

    return jsonSingle({
      approvedIds: parsed.data.ids,
      approverName: parsed.data.approverName,
    });
  });
}
