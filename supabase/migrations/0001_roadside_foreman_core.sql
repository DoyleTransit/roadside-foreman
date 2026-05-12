create extension if not exists "pgcrypto";

create type public.user_role as enum ('user', 'mechanic', 'admin', 'owner');
create type public.case_status as enum (
  'active',
  'needs_mechanic_review',
  'mechanic_joined',
  'resolved_by_user',
  'resolved_by_mechanic',
  'follow_up_needed',
  'closed_no_response',
  'archived'
);
create type public.safety_label as enum (
  'check_before_moving',
  'shop_move_only',
  'park_and_inspect',
  'stop_now_risk'
);
create type public.message_author_type as enum ('user', 'assistant', 'mechanic', 'admin');
create type public.knowledge_status as enum ('draft', 'needs_review', 'published', 'archived');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role public.user_role not null default 'user',
  skill_level text,
  accepted_terms_at timestamptz,
  accepted_terms_version text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.trucks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete cascade,
  nickname text,
  unit_number text,
  year integer,
  make text,
  model text,
  engine text,
  transmission text,
  mileage integer,
  vin_last_6 text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.cases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  guest_session_id text,
  truck_id uuid references public.trucks(id) on delete set null,
  status public.case_status not null default 'active',
  system_category text,
  symptom_summary text,
  safety_label public.safety_label,
  escalation_recommended boolean not null default false,
  mechanic_flagged boolean not null default false,
  ai_internal_confidence numeric(4,3),
  last_user_activity_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.case_messages (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  author_type public.message_author_type not null,
  author_name text,
  content text not null,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table public.case_escalations (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  recommended_by_ai boolean not null default false,
  user_accepted boolean not null default false,
  credit_transaction_id uuid,
  mechanic_id uuid references public.profiles(id) on delete set null,
  status text not null default 'internal_flagged',
  created_at timestamptz not null default now(),
  joined_at timestamptz,
  resolved_at timestamptz
);

create table public.case_outcomes (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  user_note text not null,
  extracted_cause text,
  extracted_fix text,
  temporary_or_permanent text,
  recurrence_flag boolean,
  created_at timestamptz not null default now()
);

create table public.admin_case_notes (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  note text not null,
  training_value boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.credit_accounts (
  id uuid primary key default gen_random_uuid(),
  owner_type text not null default 'user',
  user_id uuid references public.profiles(id) on delete cascade,
  balance integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  credit_account_id uuid not null references public.credit_accounts(id) on delete cascade,
  case_id uuid references public.cases(id) on delete set null,
  amount integer not null,
  reason text not null,
  admin_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.case_escalations
  add constraint case_escalations_credit_transaction_id_fkey
  foreign key (credit_transaction_id) references public.credit_transactions(id) on delete set null;

create table public.purchase_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  requested_credits integer not null,
  status text not null default 'pending',
  contact_note text,
  admin_note text,
  created_at timestamptz not null default now(),
  fulfilled_at timestamptz
);

create table public.knowledge_items (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null,
  format text not null default 'troubleshooting_card',
  safety_label public.safety_label,
  summary text,
  body text,
  status public.knowledge_status not null default 'draft',
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.knowledge_tags (
  id uuid primary key default gen_random_uuid(),
  name text unique not null
);

create table public.knowledge_item_tags (
  knowledge_item_id uuid references public.knowledge_items(id) on delete cascade,
  knowledge_tag_id uuid references public.knowledge_tags(id) on delete cascade,
  primary key (knowledge_item_id, knowledge_tag_id)
);

alter table public.profiles enable row level security;
alter table public.trucks enable row level security;
alter table public.cases enable row level security;
alter table public.case_messages enable row level security;
alter table public.case_escalations enable row level security;
alter table public.case_outcomes enable row level security;
alter table public.admin_case_notes enable row level security;
alter table public.credit_accounts enable row level security;
alter table public.credit_transactions enable row level security;
alter table public.purchase_requests enable row level security;
alter table public.knowledge_items enable row level security;
alter table public.knowledge_tags enable row level security;
alter table public.knowledge_item_tags enable row level security;

create index cases_user_id_idx on public.cases(user_id);
create index cases_status_activity_idx on public.cases(status, last_user_activity_at desc);
create index case_messages_case_id_created_idx on public.case_messages(case_id, created_at);
create index trucks_owner_id_idx on public.trucks(owner_id);
create index knowledge_items_status_category_idx on public.knowledge_items(status, category);

