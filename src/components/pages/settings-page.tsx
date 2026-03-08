"use client";

import { useState } from "react";
import { toast } from "sonner";
import { TriangleAlert } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useApiResource } from "@/components/shared/use-api-resource";
import { ErrorState, PageHeader } from "@/components/shared/page-primitives";
import { mergeSettings, updateDemoStore } from "@/lib/demo-store";
import type { SettingsRecord } from "@/lib/types";

export function SettingsPage() {
  const resource = useApiResource<SettingsRecord>("/api/settings");
  const [overrides, setOverrides] = useState<Partial<SettingsRecord>>({});
  const settings = resource.data ? { ...mergeSettings(resource.data), ...overrides } : null;

  async function handleSave() {
    if (!settings) {
      return;
    }

    const response = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });

    if (!response.ok) {
      toast.error("設定の保存に失敗しました。");
      return;
    }

    updateDemoStore((store) => ({
      ...store,
      settings,
    }));
    toast.success("設定を保存しました。");
  }

  if (resource.error) {
    return (
      <ErrorState
        icon={TriangleAlert}
        title="設定の取得に失敗しました"
        description="通信状態を確認して再試行してください。"
        onRetry={resource.reload}
      />
    );
  }

  if (resource.loading || !settings) {
    return <Skeleton className="h-[540px] w-full rounded-3xl" />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="運用設定"
        title="設定"
        description="通知条件、承認権限、表示ルールを管理します。"
        actions={<Button onClick={handleSave}>設定を保存</Button>}
      />
      <Tabs defaultValue="notifications">
        <TabsList>
          <TabsTrigger value="notifications">通知</TabsTrigger>
          <TabsTrigger value="permissions">権限</TabsTrigger>
          <TabsTrigger value="display">表示ルール</TabsTrigger>
        </TabsList>
        <TabsContent value="notifications">
          <Card className="border-slate-200 bg-white/95 shadow-sm">
            <CardHeader><CardTitle>通知設定</CardTitle></CardHeader>
            <CardContent className="grid gap-4">
              <ToggleRow title="高リスク候補を即通知" checked={settings.notificationUrgent} onChange={(value) => setOverrides({ ...overrides, notificationUrgent: value })} />
              <ToggleRow title="店長メール通知" checked={settings.notificationMail} onChange={(value) => setOverrides({ ...overrides, notificationMail: value })} />
              <ToggleRow title="Slack / Teams 通知" checked={settings.notificationSlack} onChange={(value) => setOverrides({ ...overrides, notificationSlack: value })} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="permissions">
          <Card className="border-slate-200 bg-white/95 shadow-sm">
            <CardHeader><CardTitle>承認ルール</CardTitle></CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <Select
                value={String(settings.approvalSlaMinutes)}
                onValueChange={(value) => value && setOverrides({ ...overrides, approvalSlaMinutes: Number(value) })}
              >
                <SelectTrigger><SelectValue placeholder="SLA" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="20">20分</SelectItem>
                  <SelectItem value="30">30分</SelectItem>
                  <SelectItem value="40">40分</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={settings.defaultDepartment}
                onValueChange={(value) => value && setOverrides({ ...overrides, defaultDepartment: value })}
              >
                <SelectTrigger><SelectValue placeholder="対象部門" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="惣菜">惣菜</SelectItem>
                  <SelectItem value="日配">日配</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="display">
          <Card className="border-slate-200 bg-white/95 shadow-sm">
            <CardHeader><CardTitle>表示ルール</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <TriangleAlert className="size-4" />
                <AlertTitle>表示監査ルール</AlertTitle>
                <AlertDescription>
                  棚札更新が完了するまでは監査対象として残します。
                </AlertDescription>
              </Alert>
              <ToggleRow title="表示監査を必須にする" checked={settings.displayAuditRequired} onChange={(value) => setOverrides({ ...overrides, displayAuditRequired: value })} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ToggleRow({
  title,
  checked,
  onChange,
}: {
  title: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-4">
      <p className="font-medium text-slate-900">{title}</p>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
