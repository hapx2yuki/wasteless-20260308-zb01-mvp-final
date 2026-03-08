create extension if not exists "pgcrypto";

create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  store_code text not null unique,
  store_name text not null,
  region text not null,
  department_focus text not null,
  manager_name text not null,
  timezone text not null default 'Asia/Tokyo',
  approval_sla_minutes integer not null,
  notification_channel text not null,
  status text not null,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  sku_code text not null unique,
  item_name text not null,
  department text not null,
  expiry_type text not null,
  expiry_date date not null,
  freshness_score integer not null,
  stock_units integer not null,
  current_price_yen integer not null,
  unit_cost_yen integer not null,
  default_discount_cap_pct integer not null,
  label_format text not null,
  supplier_name text not null,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create table if not exists public.markdown_recommendations (
  id uuid primary key default gen_random_uuid(),
  store_code text not null references public.stores (store_code),
  sku_code text not null references public.products (sku_code),
  recommendation_batch_date date not null,
  recommended_price_yen integer not null,
  recommended_discount_pct integer not null,
  priority_rank integer not null,
  rationale_summary text not null,
  demand_signal text not null,
  waste_risk_level text not null,
  approval_status text not null,
  scheduled_apply_at timestamptz not null,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create table if not exists public.approval_actions (
  id uuid primary key default gen_random_uuid(),
  recommendation_id text not null,
  store_code text not null references public.stores (store_code),
  sku_code text not null references public.products (sku_code),
  approver_name text not null,
  action_type text not null,
  override_reason_code text not null,
  override_note text not null,
  shelf_price_before_yen integer not null,
  shelf_price_after_yen integer not null,
  display_check_status text not null,
  applied_at timestamptz not null,
  rollback_required boolean not null default false,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create table if not exists public.learning_review_snapshots (
  id uuid primary key default gen_random_uuid(),
  review_week text not null,
  department text not null,
  waste_rate_pct numeric(5,2) not null,
  markdown_rate_pct numeric(5,2) not null,
  gross_margin_delta_pct numeric(5,2) not null,
  execution_time_saved_minutes integer not null,
  adopted_rule text not null,
  reviewer_name text not null,
  review_status text not null,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create table if not exists public.expiry_policy_master (
  id uuid primary key default gen_random_uuid(),
  expiry_type text not null,
  department text not null,
  start_markdown_hours integer not null,
  warning_hours integer not null,
  max_discount_pct integer not null,
  customer_copy text not null,
  shelf_label_color text not null,
  audit_required boolean not null,
  legal_note text not null,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create table if not exists public.reason_code_master (
  id uuid primary key default gen_random_uuid(),
  reason_code text not null unique,
  category text not null,
  label_ja text not null,
  guidance_ja text not null,
  severity text not null,
  requires_comment boolean not null,
  notify_hq boolean not null,
  default_owner_role text not null,
  status text not null,
  created_at timestamptz not null,
  updated_at timestamptz not null
);
