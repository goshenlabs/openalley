create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  wallet_address text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists wallet_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  wallet_address text not null unique,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists skills (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  onchain_skill_id bigint not null,
  publisher_address text not null,
  metadata_cid text not null,
  package_cid text not null,
  category text not null,
  runtime_type text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists licenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  wallet_address text not null,
  skill_slug text not null,
  onchain_skill_id bigint not null,
  owned boolean not null,
  checked_at timestamptz not null default now(),
  unique (wallet_address, skill_slug)
);

create table if not exists integrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  wallet_address text not null,
  provider text not null,
  product text not null,
  connected boolean not null default false,
  scopes text[] not null default '{}',
  send_scope_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, provider, product)
);

create table if not exists oauth_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  provider text not null,
  product text not null,
  access_token_encrypted text not null,
  refresh_token_encrypted text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, provider, product)
);

create table if not exists wallet_nonces (
  id uuid primary key default gen_random_uuid(),
  wallet_address text not null,
  nonce text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists skill_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  wallet_address text not null,
  skill_slug text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists skill_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references skill_conversations(id) on delete cascade,
  role text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists skill_actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  wallet_address text not null,
  skill_slug text not null,
  conversation_id uuid not null references skill_conversations(id) on delete cascade,
  action_type text not null,
  summary text not null,
  risk_level text not null,
  requires_confirmation boolean not null default false,
  status text not null,
  input_payload jsonb not null default '{}'::jsonb,
  output_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists confirmations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  wallet_address text not null,
  skill_slug text not null,
  action_payload jsonb not null,
  status text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists automations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  wallet_address text not null,
  skill_slug text not null,
  skill_id bigint not null,
  name text not null,
  trigger_type text not null,
  schedule text,
  event_condition text,
  instruction text not null,
  required_confirmation boolean not null default true,
  status text not null default 'active',
  last_run_at timestamptz,
  next_run_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists automation_runs (
  id uuid primary key default gen_random_uuid(),
  automation_id uuid not null references automations(id) on delete cascade,
  run_time timestamptz not null default now(),
  result_summary text not null,
  status text not null,
  actions_proposed integer not null default 0,
  actions_executed integer not null default 0,
  confirmations_required integer not null default 0
);
