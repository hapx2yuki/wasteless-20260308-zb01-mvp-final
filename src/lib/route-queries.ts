import { applyListQuery } from "@/lib/api-helpers";
import { getAuditLogViews, getRecommendationViews } from "@/lib/demo-data";
import type { ListQueryParams } from "@/lib/types";

export function queryRecommendations(params: ListQueryParams) {
  return applyListQuery(getRecommendationViews(), params, {
    searchKeys: ["itemName", "skuCode", "storeName", "managerName"],
    sorters: {
      createdAt: (item) => item.createdAt,
      priorityRank: (item) => item.priorityRank,
      scheduledApplyAt: (item) => item.scheduledApplyAt,
      recommendedDiscountPct: (item) => item.recommendedDiscountPct,
      grossMarginImpactYen: (item) => item.grossMarginImpactYen,
    },
    filters: {
      expiryBand: (item, value) => item.expiryBand === value,
      storeCode: (item, value) => item.storeCode === value,
      department: (item, value) => item.department === value,
      risk: (item, value) => item.wasteRiskLevel === value,
      status: (item, value) => item.approvalStatus === value,
    },
  });
}

export function queryApprovals(params: ListQueryParams) {
  return applyListQuery(
    getRecommendationViews().filter((item) => item.approvalStatus === "pending"),
    params,
    {
      searchKeys: ["itemName", "skuCode", "storeName"],
      sorters: {
        createdAt: (item) => item.createdAt,
        scheduledApplyAt: (item) => item.scheduledApplyAt,
        grossMarginImpactYen: (item) => item.grossMarginImpactYen,
        recommendedDiscountPct: (item) => item.recommendedDiscountPct,
      },
      filters: {
        department: (item, value) => item.department === value,
        deadline: (item, value) =>
          value === "urgent"
            ? item.expiryBand.includes("閉店")
            : item.scheduledApplyAt.includes("2026-03-08"),
      },
    },
  );
}

export function queryAuditLogs(params: ListQueryParams) {
  return applyListQuery(getAuditLogViews(), params, {
    searchKeys: ["itemName", "approverName", "reasonLabelJa", "storeName"],
    sorters: {
      createdAt: (item) => item.createdAt,
      appliedAt: (item) => item.appliedAt,
      deltaYen: (item) => item.deltaYen,
    },
    filters: {
      displayCheckStatus: (item, value) => item.displayCheckStatus === value,
      rollback: (item, value) =>
        value === "yes" ? item.rollbackRequired : !item.rollbackRequired,
    },
  });
}
