"use client";

import type {
  AuditLogView,
  DisplayCheckStatus,
  LearningReviewSnapshotRecord,
  ProfileRecord,
  RecommendationView,
  SettingsRecord,
} from "@/lib/types";

const STORAGE_KEY = "wasteless-demo-state";

export type DemoStore = {
  recommendationEdits: Record<
    string,
    {
      recommendedPriceYen: number;
      scheduledApplyAt: string;
      reasonCode: string;
      note: string;
      updatedAt: string;
    }
  >;
  approvalStatuses: Record<
    string,
    {
      approvalStatus: RecommendationView["approvalStatus"];
      reasonCode: string;
      note: string;
      approverName: string;
      updatedAt: string;
    }
  >;
  displayChecks: Record<string, DisplayCheckStatus>;
  learningQueue: string[];
  adoptedLearningIds: string[];
  settings: Partial<SettingsRecord>;
  profile: Partial<ProfileRecord>;
};

const defaultStore: DemoStore = {
  recommendationEdits: {},
  approvalStatuses: {},
  displayChecks: {},
  learningQueue: [],
  adoptedLearningIds: [],
  settings: {},
  profile: {},
};

export function readDemoStore(): DemoStore {
  if (typeof window === "undefined") {
    return defaultStore;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return defaultStore;
  }

  try {
    const parsed = JSON.parse(raw) as DemoStore;
    return {
      ...defaultStore,
      ...parsed,
    };
  } catch {
    return defaultStore;
  }
}

export function updateDemoStore(updater: (store: DemoStore) => DemoStore) {
  const next = updater(readDemoStore());
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function mergeRecommendationViews(views: RecommendationView[]) {
  const store = readDemoStore();

  return views.map((view) => {
    const edit = store.recommendationEdits[view.id];
    const approval = store.approvalStatuses[view.id];

    const recommendedPriceYen = edit?.recommendedPriceYen ?? view.recommendedPriceYen;
    const currentPriceYen = view.currentPriceYen;

    return {
      ...view,
      recommendedPriceYen,
      recommendedDiscountPct: Math.max(
        0,
        Math.round(((currentPriceYen - recommendedPriceYen) / currentPriceYen) * 100),
      ),
      scheduledApplyAt: edit?.scheduledApplyAt ?? view.scheduledApplyAt,
      overrideReasonCode: approval?.reasonCode ?? edit?.reasonCode ?? view.overrideReasonCode,
      overrideNote: approval?.note ?? edit?.note ?? view.overrideNote,
      approvalStatus: approval?.approvalStatus ?? view.approvalStatus,
    };
  });
}

export function mergeAuditLogViews(logs: AuditLogView[]) {
  const store = readDemoStore();

  return logs.map((log) => ({
    ...log,
    displayCheckStatus: store.displayChecks[log.id] ?? log.displayCheckStatus,
  }));
}

export function mergeLearningSnapshots(items: LearningReviewSnapshotRecord[]) {
  const store = readDemoStore();

  return items.map((item) => ({
    ...item,
    reviewStatus: store.adoptedLearningIds.includes(item.id)
      ? "採択済み"
      : item.reviewStatus,
  }));
}

export function mergeSettings(settings: SettingsRecord): SettingsRecord {
  return {
    ...settings,
    ...readDemoStore().settings,
  };
}

export function mergeProfile(profile: ProfileRecord): ProfileRecord {
  return {
    ...profile,
    ...readDemoStore().profile,
  };
}
