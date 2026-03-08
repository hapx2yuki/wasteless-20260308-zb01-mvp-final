import { jsonError, jsonSingle, learningQueueSchema, withRouteError } from "@/lib/api-helpers";

export async function POST(request: Request) {
  return withRouteError(async () => {
    const parsed = learningQueueSchema.safeParse(await request.json());

    if (!parsed.success) {
      return jsonError("INVALID_QUEUE_REQUEST", "候補 ID を確認してください。");
    }

    return jsonSingle({
      queuedId: parsed.data.recommendationId,
      status: "queued",
    });
  });
}
