import { jsonError, jsonSingle, profileSchema, withRouteError } from "@/lib/api-helpers";
import { getProfile } from "@/lib/demo-data";

export function GET() {
  return withRouteError(() => jsonSingle(getProfile()));
}

export async function PATCH(request: Request) {
  return withRouteError(async () => {
    const parsed = profileSchema.safeParse(await request.json());

    if (!parsed.success) {
      return jsonError("INVALID_PROFILE", "プロフィール内容を確認してください。");
    }

    return jsonSingle({
      ...getProfile(),
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    });
  });
}
