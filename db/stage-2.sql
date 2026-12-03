-- Korka Upp: stage 2 changes for an existing database.
-- Run the whole file ONCE in Supabase → SQL Editor. It keeps all data.
-- A new database uses db/setup.sql instead, which already has these changes.
-- Everything runs in one transaction: if one line fails, nothing is changed.

begin;

-- Wines get a stock. Most have 24 bottles, one is sold out and one has 2 left.
alter table products add column stock int not null default 0 check (stock >= 0);
update products set stock = 24;
update products set stock = 0 where slug = 'dom-perignon-2013';
update products set stock = 2 where slug = 'tignanello-2021';

-- Orders get the fields Stripe and the confirmation email need.
alter table orders add column stripe_session_id text unique;
alter table orders add column paid_at timestamptz;
alter table orders add column email_sent_at timestamptz;

-- Old orders were all placed before payment existed: they count as paid.
-- The new statuses are pending, paid and cancelled, and a new order is pending.
update orders set status = 'paid', paid_at = created_at where status = 'mottagen';
alter table orders alter column status set default 'pending';
alter table orders add constraint orders_status_check check (status in ('pending', 'paid', 'cancelled'));

-- Stripe handles the payment, so the shop no longer stores a payment method.
-- Dropping the column also drops its check.
alter table orders drop column payment_method;

commit;
