import { APPROVAL_STATUS_LABELS, REFERENCE_NOW } from "@/lib/constants";
import {
  approvalActions,
  expiryPolicyMaster,
  learningReviewSnapshots,
  products,
  profileSeed,
  reasonCodeMaster,
  recommendations,
  settingsSeed,
  stores,
} from "@/lib/seed-data";
import type {
  ActivityFeedItem,
  ApprovalActionRecord,
  AuditLogView,
  DashboardSummary,
  DiscountMixPoint,
  LearningReviewPayload,
  ProductRecord,
  ProfileRecord,
  RecommendationDetailPayload,
  RecommendationEditPayload,
  RecommendationSimulation,
  RecommendationView,
  SettingsRecord,
  WasteRiskLevel,
  WasteTrendPoint,
} from "@/lib/types";

const productMap = new Map(products.map((product) => [product.skuCode, product]));
const storeMap = new Map(stores.map((store) => [store.storeCode, store]));
const reasonMap = new Map(reasonCodeMaster.map((reason) => [reason.reasonCode, reason]));
const latestActionMap = new Map<string, ApprovalActionRecord>(
  approvalActions.map((action) => [action.recommendationId, action]),
);

const riskWeight: Record<WasteRiskLevel, number> = {
  高: 24,
  中: 15,
  低: 8,
};

function getExpiryBand(product: ProductRecord, scheduledApplyAt: string) {
  if (product.expiryType === "消費期限") {
    return scheduledApplyAt < `${product.expiryDate}T17:00:00+09:00`
      ? "閉店三時間前"
      : "閉店二時間前";
  }

  return "翌日午前";
}

export function getRecommendationViews(): RecommendationView[] {
  return recommendations.map((recommendation) => {
    const product = productMap.get(recommendation.skuCode);
    const store = storeMap.get(recommendation.storeCode);
    const latestAction = latestActionMap.get(recommendation.id);
    const marginUnit = Math.max(recommendation.recommendedPriceYen - (product?.unitCostYen ?? 0), 0);

    return {
      ...recommendation,
      itemName: product?.itemName ?? recommendation.skuCode,
      department: product?.department ?? "未設定",
      expiryType: product?.expiryType ?? "未設定",
      expiryDate: product?.expiryDate ?? "2026-03-08",
      freshnessScore: product?.freshnessScore ?? 0,
      stockUnits: product?.stockUnits ?? 0,
      currentPriceYen: product?.currentPriceYen ?? recommendation.recommendedPriceYen,
      unitCostYen: product?.unitCostYen ?? 0,
      labelFormat: product?.labelFormat ?? "赤ラベル",
      supplierName: product?.supplierName ?? "未設定",
      storeName: store?.storeName ?? recommendation.storeCode,
      region: store?.region ?? "未設定",
      managerName: store?.managerName ?? "未設定",
      displayCheckStatus: latestAction?.displayCheckStatus ?? "未着手",
      latestActionType: latestAction?.actionType ?? APPROVAL_STATUS_LABELS[recommendation.approvalStatus],
      latestAppliedAt: latestAction?.appliedAt ?? null,
      overrideReasonCode: latestAction?.overrideReasonCode ?? null,
      overrideNote: latestAction?.overrideNote ?? null,
      expectedWasteReductionPct: riskWeight[recommendation.wasteRiskLevel],
      grossMarginImpactYen: marginUnit * Math.max((product?.stockUnits ?? 1) - 2, 1),
      expiryBand: getExpiryBand(product ?? products[0], recommendation.scheduledApplyAt),
    };
  });
}

export function getRecommendationStats() {
  const views = getRecommendationViews();

  return {
    total: views.length,
    pending: views.filter((view) => view.approvalStatus === "pending").length,
    approved: views.filter((view) => view.approvalStatus === "approved").length,
    rejected: views.filter((view) => view.approvalStatus === "rejected").length,
    highRisk: views.filter((view) => view.wasteRiskLevel === "高").length,
  };
}

export function getDashboardSummary(): DashboardSummary {
  const views = getRecommendationViews();
  const pending = views.filter((view) => view.approvalStatus === "pending");
  const heroRiskYen = pending.reduce(
    (sum, view) => sum + Math.max(view.currentPriceYen - view.recommendedPriceYen, 0) * view.stockUnits,
    0,
  );
  const approvedActions = approvalActions.filter((action) => action.actionType.includes("承認"));
  const totalSavingsYen = approvedActions.reduce(
    (sum, action) => sum + Math.max(action.shelfPriceBeforeYen - action.shelfPriceAfterYen, 0) * 2,
    0,
  );
  const grossMarginImpactYen = views
    .filter((view) => view.approvalStatus !== "rejected")
    .reduce((sum, view) => sum + view.grossMarginImpactYen, 0);
  const unresolvedDisplayChecks = approvalActions.filter(
    (action) => action.displayCheckStatus !== "確認済み",
  ).length;

  return {
    heroRiskYen,
    heroTrendText: "前週比 12.6% 改善",
    queueCount: pending.length,
    totalSavingsYen,
    grossMarginImpactYen,
    unresolvedDisplayChecks,
    kpis: [
      {
        id: "pending",
        title: "承認待ち件数",
        value: pending.length,
        unit: "件",
        trendText: "前日比 -2件",
        sparkline: [10, 9, 8, 7, 7, 6, 5],
      },
      {
        id: "executed",
        title: "実行済み件数",
        value: approvedActions.length,
        unit: "件",
        trendText: "前日比 +3件",
        sparkline: [4, 5, 5, 6, 6, 7, 8],
      },
      {
        id: "margin",
        title: "粗利影響額",
        value: grossMarginImpactYen,
        unit: "円",
        trendText: "前週比 +1.1pt",
        sparkline: [7200, 7600, 7900, 8400, 9000, 9400, 9800],
      },
      {
        id: "label",
        title: "棚札未確認件数",
        value: unresolvedDisplayChecks,
        unit: "件",
        trendText: "前日比 -1件",
        sparkline: [8, 7, 7, 6, 5, 4, 3],
      },
    ],
  };
}

export function getWasteTrend(): WasteTrendPoint[] {
  return learningReviewSnapshots.map((snapshot) => ({
    week: snapshot.reviewWeek.replace("2026-", ""),
    実績: snapshot.wasteRatePct,
    目標: Number((snapshot.wasteRatePct - 0.8).toFixed(1)),
  }));
}

export function getDiscountMix(): DiscountMixPoint[] {
  const buckets = [
    { name: "10%帯", value: 0 },
    { name: "20%帯", value: 0 },
    { name: "30%帯", value: 0 },
  ];

  recommendations.forEach((recommendation) => {
    if (recommendation.recommendedDiscountPct < 10) {
      buckets[0].value += 1;
    } else if (recommendation.recommendedDiscountPct < 25) {
      buckets[1].value += 1;
    } else {
      buckets[2].value += 1;
    }
  });

  return buckets;
}

export function getActivityFeed(): ActivityFeedItem[] {
  return [...approvalActions]
    .sort((left, right) => right.appliedAt.localeCompare(left.appliedAt))
    .slice(0, 5)
    .map((action) => {
      const reason = reasonMap.get(action.overrideReasonCode);
      const product = productMap.get(action.skuCode);
      const store = storeMap.get(action.storeCode);

      return {
        id: action.id,
        title: `${product?.itemName ?? action.skuCode} を${action.actionType}`,
        description: `${store?.storeName ?? action.storeCode} / ${reason?.labelJa ?? action.overrideReasonCode}`,
        actor: action.approverName,
        happenedAt: action.appliedAt,
        tone: action.actionType.includes("差戻し") ? "warning" : "success",
      };
    });
}

export function getAuditLogViews(): AuditLogView[] {
  const recommendationMap = new Map(getRecommendationViews().map((view) => [view.id, view]));

  return approvalActions.map((action) => {
    const recommendation = recommendationMap.get(action.recommendationId);
    const reason = reasonMap.get(action.overrideReasonCode);

    return {
      ...action,
      itemName: recommendation?.itemName ?? action.skuCode,
      storeName: recommendation?.storeName ?? action.storeCode,
      department: recommendation?.department ?? "未設定",
      reasonLabelJa: reason?.labelJa ?? action.overrideReasonCode,
      deltaYen: action.shelfPriceBeforeYen - action.shelfPriceAfterYen,
      approvalStatus: recommendation?.approvalStatus ?? "pending",
    };
  });
}

export function getRecommendationDetail(id: string): RecommendationDetailPayload {
  const views = getRecommendationViews();
  const recommendation = views.find((view) => view.id === id) ?? null;

  return {
    recommendation,
    history: getAuditLogViews().filter((action) => action.recommendationId === id),
    relatedRecommendations: recommendation
      ? views
          .filter(
            (view) =>
              view.id !== recommendation.id &&
              view.department === recommendation.department,
          )
          .slice(0, 3)
      : [],
    expiryPolicies: recommendation
      ? expiryPolicyMaster.filter(
          (policy) =>
            policy.department === recommendation.department ||
            policy.expiryType === recommendation.expiryType,
        )
      : [],
  };
}

export function simulateRecommendation(
  id: string,
  newPriceYen?: number,
): RecommendationSimulation {
  const recommendation = getRecommendationViews().find((view) => view.id === id);
  const targetPrice = newPriceYen ?? recommendation?.recommendedPriceYen ?? 0;
  const current = recommendation?.currentPriceYen ?? targetPrice;
  const projectedWasteReductionPct = recommendation
    ? Math.max(
        6,
        recommendation.expectedWasteReductionPct +
          Math.round((current - targetPrice) / 12),
      )
    : 10;

  return {
    recommendedPriceYen: targetPrice,
    projectedWasteReductionPct,
    projectedGrossMarginImpactYen:
      Math.max(targetPrice - (recommendation?.unitCostYen ?? 0), 0) *
      Math.max((recommendation?.stockUnits ?? 1) - 1, 1),
    labelInstruction:
      targetPrice < current
        ? "赤ラベルへ切替え、17時台の棚札確認を推奨"
        : "黄ラベル維持、監査メモのみ更新",
  };
}

export function getRecommendationEditPayload(id: string): RecommendationEditPayload {
  return {
    recommendation: getRecommendationViews().find((view) => view.id === id) ?? null,
    reasonCodes: reasonCodeMaster,
    simulation: simulateRecommendation(id),
  };
}

export function getLearningReviewPayload(): LearningReviewPayload {
  const [latest, previous] = [...learningReviewSnapshots].reverse();

  return {
    snapshots: learningReviewSnapshots,
    weeklyHighlights: {
      wasteRateDeltaPct: Number((previous.wasteRatePct - latest.wasteRatePct).toFixed(1)),
      markdownRateDeltaPct: Number(
        (previous.markdownRatePct - latest.markdownRatePct).toFixed(1),
      ),
      grossMarginDeltaPct: Number(
        (latest.grossMarginDeltaPct - previous.grossMarginDeltaPct).toFixed(1),
      ),
      executionTimeSavedMinutes:
        latest.executionTimeSavedMinutes - previous.executionTimeSavedMinutes,
    },
  };
}

export function getSettings(): SettingsRecord {
  return { ...settingsSeed };
}

export function getProfile(): ProfileRecord {
  return { ...profileSeed };
}

export function getNowIso() {
  return REFERENCE_NOW;
}
