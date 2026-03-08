"use client";

import { useState } from "react";
import { toast } from "sonner";
import { TriangleAlert } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiResource } from "@/components/shared/use-api-resource";
import { ErrorState, PageHeader } from "@/components/shared/page-primitives";
import { mergeProfile, updateDemoStore } from "@/lib/demo-store";
import type { ProfileRecord } from "@/lib/types";

export function ProfilePage() {
  const resource = useApiResource<ProfileRecord>("/api/profile");
  const [overrides, setOverrides] = useState<Partial<ProfileRecord>>({});
  const profile = resource.data ? { ...mergeProfile(resource.data), ...overrides } : null;

  async function handleSave() {
    if (!profile) {
      return;
    }

    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });

    if (!response.ok) {
      toast.error("プロフィール更新に失敗しました。");
      return;
    }

    updateDemoStore((store) => ({
      ...store,
      profile,
    }));
    toast.success("内容を更新しました。");
  }

  if (resource.error) {
    return (
      <ErrorState
        icon={TriangleAlert}
        title="プロフィールの取得に失敗しました"
        description="更新失敗を防ぐため、再読み込みしてください。"
        onRetry={resource.reload}
      />
    );
  }

  if (resource.loading || !profile) {
    return <Skeleton className="h-[420px] w-full rounded-3xl" />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="担当者情報"
        title="アカウント"
        description="担当店舗、ロール、通知先を確認し、基本情報を更新します。"
        actions={<Button onClick={handleSave}>内容を更新</Button>}
      />
      <Card className="border-slate-200 bg-white/95 shadow-sm">
        <CardContent className="grid gap-6 px-6 py-6 lg:grid-cols-[220px_1fr]">
          <div className="flex flex-col items-center gap-4">
            <Avatar size="lg">
              <AvatarFallback>{profile.avatarFallback}</AvatarFallback>
            </Avatar>
            <div className="text-center">
              <p className="font-medium text-slate-900">{profile.name}</p>
              <p className="text-sm text-slate-500">{profile.role}</p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Input value={profile.name} onChange={(event) => setOverrides({ ...overrides, name: event.target.value })} />
            <Input value={profile.email} onChange={(event) => setOverrides({ ...overrides, email: event.target.value })} />
            <Input value={profile.slackId} onChange={(event) => setOverrides({ ...overrides, slackId: event.target.value })} />
            <Input value={profile.phone} onChange={(event) => setOverrides({ ...overrides, phone: event.target.value })} />
            <Input value={profile.areaName} onChange={(event) => setOverrides({ ...overrides, areaName: event.target.value })} />
            <Input value={profile.storeCode} onChange={(event) => setOverrides({ ...overrides, storeCode: event.target.value })} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
