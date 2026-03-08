import { jsonError, jsonSingle, learningAdoptSchema, withRouteError } from "@/lib/api-helpers";

export async function POST(request: Request) {
  return withRouteError(async () => {
    const parsed = learningAdoptSchema.safeParse(await request.json());

    if (!parsed.success) {
      return jsonError("INVALID_ADOPTION", "採択対象を確認してください。");
    }

    return jsonSingle({
      adoptedIds: parsed.data.ids,
      reviewerName: parsed.data.reviewerName,
    });
  });
}
