# ER: Korka Upp

```mermaid
erDiagram
    producers ||--o{ products : "makes"
    products ||--o{ order_items : "is on"
    orders ||--|{ order_items : "has"
    users ||--o| profiles : "has"
    users ||--o{ orders : "places"
    users ||--o{ favorites : "saves"
    products ||--o{ favorites : "is saved in"
    users ||--o{ reviews : "writes"
    products ||--o{ reviews : "gets"

    users {
        uuid id PK "auth.users, Supabase Auth"
        text email
    }
    profiles {
        uuid id PK, FK "= auth.users.id"
        text name
        timestamptz created_at
    }
    producers {
        int id PK
        text name
        text country
    }
    products {
        int id PK
        text slug
        text name
        text type
        int producer_id FK
        text country
        text region "optional"
        text grape "optional"
        int vintage "optional, empty = Utan årgång"
        int price "whole kronor"
        int stock "bottles in stock, 0 = Slutsåld"
        int volume_ml
        numeric alcohol "optional"
        int body "optional, 1-5"
        int sweetness "optional, 1-5"
        int tannin "optional, 1-5"
        int acidity "optional, 1-5"
        text food_pairing "optional"
        text description
        text image_url
        timestamptz created_at
    }
    orders {
        uuid id PK
        int order_number
        uuid user_id FK "optional, empty = guest order"
        text name
        text email
        text street
        text postal_code
        text city
        int shipping "kr"
        int total "kr"
        text status "pending, paid or cancelled"
        text stripe_session_id "optional, Stripe Checkout Session"
        timestamptz paid_at "optional, set by the webhook"
        timestamptz email_sent_at "optional, last confirmation email sent"
        timestamptz created_at
    }
    order_items {
        int id PK
        uuid order_id FK
        int product_id FK
        int quantity
        int unit_price "kr, the price at purchase"
    }
    favorites {
        uuid user_id PK, FK
        int product_id PK, FK
        timestamptz created_at
    }
    reviews {
        int id PK
        uuid user_id FK
        int product_id FK
        int rating
        text text "optional"
        timestamptz created_at
    }
```

- Row level security is on with no policies on every table; all access goes through the server
- `users` is Supabase's own `auth.users` and is not created in `db/setup.sql`
- `producers.name` is unique
- `products.slug` is unique
- `products.type` is one of `rott`, `vitt`, `rose`, `mousserande`, `dessert`, `orange`, `alkoholfritt` (check)
- `products.price` and `products.volume_ml` are greater than 0 (check)
- `products.stock` defaults to 0 and is never below 0 (check); the webhook lowers it with `greatest(stock - quantity, 0)`
- `products.body`, `sweetness`, `tannin` and `acidity` are between 1 and 5 when filled in (check)
- `products.created_at` defaults to `now()`; the home page shows the four newest
- Deleting a producer that has wines is blocked (`products.producer_id` on delete restrict)
- `orders.id` defaults to `gen_random_uuid()`; `orders.order_number` is unique and counts up automatically (identity)
- `orders.status` is one of `pending`, `paid`, `cancelled` (check) and defaults to `pending`; only the webhook changes it, and only from `pending`
- `orders.stripe_session_id` is unique; it is empty only between saving the order and Stripe's answer
- `orders.postal_code` is five digits (check)
- `orders.shipping` defaults to 59
- Deleting a user sets `orders.user_id` to empty; the order stays (on delete set null)
- Deleting an order deletes its order rows (`order_items.order_id` on delete cascade); `POST /api/orders` deletes its order when Stripe doesn't answer
- Deleting a wine that is on an order row is blocked (`order_items.product_id` on delete restrict)
- `order_items.quantity` is between 1 and 12 (check)
- Deleting a user deletes their profile, favorites and reviews (on delete cascade)
- Deleting a wine deletes its favorites and reviews (on delete cascade)
- `favorites` has the primary key `user_id` + `product_id`, so a wine can only be a favorite once per customer
- `reviews` is unique on `user_id` + `product_id`, so a customer can only review a wine once
- `reviews.rating` is between 1 and 5 (check), and `reviews.text` is at most 1,000 characters (check)

Stage 2 changes an existing database with `db/stage-2.sql`, run once in Supabase's SQL editor: it adds `products.stock` (24 bottles for most wines, 0 for one and 2 for one), adds `orders.stripe_session_id`, `paid_at` and `email_sent_at`, turns the old status `mottagen` into `paid`, replaces the status check and default, and drops `orders.payment_method` with its check. `db/setup.sql` is updated to the same tables and test data, for a new database.
