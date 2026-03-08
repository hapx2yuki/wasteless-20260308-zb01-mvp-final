export const APP_NAME = "旬値運用クラウド";
export const SITE_DESCRIPTION =
  "スーパーの惣菜・日配向けに、期限起点の値引推奨、承認、監査、学習をひとつの日本語業務 UI で回すデモ MVP。";
export const DEMO_BANNER_TEXT =
  "デモ版です — 実際の店舗データではありません。";
export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;
export const REFERENCE_NOW = "2026-03-08T15:00:00+09:00";

export const SACRED_CORE_ELEMENTS = [
  "期限起点の価格最適化",
  "現場実行の低摩擦化",
  "廃棄学習の閉ループ",
] as const;

export const APPROVAL_STATUS_LABELS = {
  pending: "承認待ち",
  approved: "承認済み",
  rejected: "差戻し",
  "override-approved": "上書き承認",
} as const;

export const RISK_LABEL_STYLES = {
  高: "destructive",
  中: "secondary",
  低: "outline",
} as const;

export const DISPLAY_CHECK_OPTIONS = ["確認済み", "確認待ち", "未着手"] as const;

export const DEFAULT_SUCCESS_MESSAGES = {
  recommendations: "三件を承認キューへ追加しました。",
  approvals: "五件を承認しました。棚札確認対象二件があります。",
  audit: "表示確認を更新しました。未確認件数が一件減りました。",
  learning: "改善ルールを採択しました。次週の候補生成へ反映します。",
  edit: "変更を保存しました。承認キューへ戻ります。",
} as const;
