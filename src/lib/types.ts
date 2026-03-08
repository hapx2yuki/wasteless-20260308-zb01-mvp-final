export type ApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "override-approved";

export type WasteRiskLevel = "高" | "中" | "低";
export type DisplayCheckStatus = "確認済み" | "確認待ち" | "未着手";
export type SortOrder = "asc" | "desc";

export interface StoreRecord {
  id: string;
  storeCode: string;
  storeName: string;
  region: string;
  departmentFocus: string;
  managerName: string;
  timezone: string;
  approvalSlaMinutes: number;
  notificationChannel: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductRecord {
  id: string;
  skuCode: string;
  itemName: string;
  department: string;
  expiryType: string;
  expiryDate: string;
  freshnessScore: number;
  stockUnits: number;
  currentPriceYen: number;
  unitCostYen: number;
  defaultDiscountCapPct: number;
  labelFormat: string;
  supplierName: string;
  createdAt: string;
  updatedAt: string;
}

export interface RecommendationRecord {
  id: string;
  storeCode: string;
  skuCode: string;
  recommendationBatchDate: string;
  recommendedPriceYen: number;
  recommendedDiscountPct: number;
  priorityRank: number;
  rationaleSummary: string;
  demandSignal: string;
  wasteRiskLevel: WasteRiskLevel;
  approvalStatus: ApprovalStatus;
  scheduledApplyAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalActionRecord {
  id: string;
  recommendationId: string;
  storeCode: string;
  skuCode: string;
  approverName: string;
  actionType: string;
  overrideReasonCode: string;
  overrideNote: string;
  shelfPriceBeforeYen: number;
  shelfPriceAfterYen: number;
  displayCheckStatus: DisplayCheckStatus;
  appliedAt: string;
  rollbackRequired: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LearningReviewSnapshotRecord {
  id: string;
  reviewWeek: string;
  department: string;
  wasteRatePct: number;
  markdownRatePct: number;
  grossMarginDeltaPct: number;
  executionTimeSavedMinutes: number;
  adoptedRule: string;
  reviewerName: string;
  reviewStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpiryPolicyRecord {
  id: string;
  expiryType: string;
  department: string;
  startMarkdownHours: number;
  warningHours: number;
  maxDiscountPct: number;
  customerCopy: string;
  shelfLabelColor: string;
  auditRequired: boolean;
  legalNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReasonCodeRecord {
  id: string;
  reasonCode: string;
  category: string;
  labelJa: string;
  guidanceJa: string;
  severity: string;
  requiresComment: boolean;
  notifyHq: boolean;
  defaultOwnerRole: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface SettingsRecord {
  notificationUrgent: boolean;
  notificationMail: boolean;
  notificationSlack: boolean;
  approvalSlaMinutes: number;
  defaultDepartment: string;
  autoQueueThresholdPct: number;
  riskEscalationLevel: string;
  displayAuditRequired: boolean;
  updatedAt: string;
}

export interface ProfileRecord {
  id: string;
  name: string;
  role: string;
  storeCode: string;
  areaName: string;
  email: string;
  slackId: string;
  phone: string;
  avatarFallback: string;
  updatedAt: string;
}

export interface RecommendationView extends RecommendationRecord {
  itemName: string;
  department: string;
  expiryType: string;
  expiryDate: string;
  freshnessScore: number;
  stockUnits: number;
  currentPriceYen: number;
  unitCostYen: number;
  labelFormat: string;
  supplierName: string;
  storeName: string;
  region: string;
  managerName: string;
  displayCheckStatus: DisplayCheckStatus;
  latestActionType: string;
  latestAppliedAt: string | null;
  overrideReasonCode: string | null;
  overrideNote: string | null;
  expectedWasteReductionPct: number;
  grossMarginImpactYen: number;
  expiryBand: string;
}

export interface AuditLogView extends ApprovalActionRecord {
  itemName: string;
  storeName: string;
  department: string;
  reasonLabelJa: string;
  deltaYen: number;
  approvalStatus: ApprovalStatus;
}

export interface ActivityFeedItem {
  id: string;
  title: string;
  description: string;
  actor: string;
  happenedAt: string;
  tone: "info" | "success" | "warning";
}

export interface DashboardKpiCard {
  id: string;
  title: string;
  value: number;
  unit: string;
  trendText: string;
  sparkline: number[];
}

export interface DashboardSummary {
  heroRiskYen: number;
  heroTrendText: string;
  queueCount: number;
  totalSavingsYen: number;
  grossMarginImpactYen: number;
  unresolvedDisplayChecks: number;
  kpis: DashboardKpiCard[];
}

export interface WasteTrendPoint {
  week: string;
  実績: number;
  目標: number;
}

export interface DiscountMixPoint {
  name: string;
  value: number;
}

export interface RecommendationDetailPayload {
  recommendation: RecommendationView | null;
  history: AuditLogView[];
  relatedRecommendations: RecommendationView[];
  expiryPolicies: ExpiryPolicyRecord[];
}

export interface RecommendationEditPayload {
  recommendation: RecommendationView | null;
  reasonCodes: ReasonCodeRecord[];
  simulation: RecommendationSimulation;
}

export interface RecommendationSimulation {
  recommendedPriceYen: number;
  projectedWasteReductionPct: number;
  projectedGrossMarginImpactYen: number;
  labelInstruction: string;
}

export interface LearningReviewPayload {
  snapshots: LearningReviewSnapshotRecord[];
  weeklyHighlights: {
    wasteRateDeltaPct: number;
    markdownRateDeltaPct: number;
    grossMarginDeltaPct: number;
    executionTimeSavedMinutes: number;
  };
}

export interface ListMeta {
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface ApiListResponse<T> {
  data: T[];
  meta: ListMeta;
}

export interface ApiSingleResponse<T> {
  data: T;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
  };
}

export interface ListQueryParams {
  page: number;
  perPage: number;
  q: string;
  sortBy: string;
  order: SortOrder;
  filters: Record<string, string>;
}

export interface Database {
  public: {
    Tables: {
      stores: { Row: StoreRecord };
      products: { Row: ProductRecord };
      markdown_recommendations: { Row: RecommendationRecord };
      approval_actions: { Row: ApprovalActionRecord };
      learning_review_snapshots: { Row: LearningReviewSnapshotRecord };
      expiry_policy_master: { Row: ExpiryPolicyRecord };
      reason_code_master: { Row: ReasonCodeRecord };
    };
  };
}
