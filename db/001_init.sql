create table if not exists categories (
  slug text primary key,
  name text not null unique,
  blurb text not null default '',
  position int not null default 0
);

create table if not exists brands (
  slug text primary key,
  name text not null unique,
  authorised_dealer boolean not null default false,
  logo jsonb
);

create table if not exists products (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  legacy_slug text unique,
  name text not null,
  title text not null,
  variant text,
  group_key text,
  brand text references brands(name) on update cascade on delete restrict,
  category text not null references categories(slug) on update cascade on delete restrict,
  type text not null default '',
  sku text,
  description text not null default '',
  price int check (price > 0),
  mrp int check (mrp > 0),
  mrp_verified boolean not null default false,
  availability text not null default 'enquire' check (availability in ('in_stock','out_of_stock','enquire','in_store')),
  stock int check (stock >= 0),
  highlights jsonb not null default '[]',
  specs jsonb not null default '[]',
  facets jsonb not null default '{}',
  images jsonb not null default '[]',
  fitments jsonb not null default '[]',
  fitment_note text,
  featured int,
  status text not null default 'draft' check (status in ('published','draft')),
  country_of_origin text,
  manufacturer text,
  warranty text,
  notes jsonb not null default '[]',
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_category_idx on products(category);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  status text not null default 'received' check (status in ('received','confirmed','shipped','delivered','cancelled')),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed','refunded')),
  items jsonb not null,
  total int not null check (total > 0),
  customer_name text not null,
  phone text not null,
  email text not null,
  address jsonb not null,
  vehicle text,
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  courier text,
  tracking_number text,
  tracking_url text,
  admin_note text,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  updated_at timestamptz not null default now()
);
create index if not exists orders_created_idx on orders(created_at desc);

create table if not exists enquiries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('product','service','callback','return','general')),
  name text not null,
  phone text not null,
  email text,
  vehicle text,
  subject text,
  message text not null default '',
  status text not null default 'new' check (status in ('new','in_progress','closed')),
  admin_note text,
  created_at timestamptz not null default now()
);
create index if not exists enquiries_created_idx on enquiries(created_at desc);

-- Photos uploaded in the admin. Resized before storage and served with a year-long cache.
create table if not exists media (
  id uuid primary key default gen_random_uuid(),
  mime text not null,
  bytes bytea not null,
  width int not null,
  height int not null,
  created_at timestamptz not null default now()
);

create table if not exists content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists rate_limits (
  key text primary key,
  count int not null,
  resets_at timestamptz not null
);
