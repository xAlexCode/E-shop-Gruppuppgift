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
        int vintage "optional, empty = Non-vintage"
        int price "whole kronor"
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
        text payment_method
        int shipping "SEK"
        int total "SEK"
        text status
        timestamptz created_at
    }
    order_items {
        int id PK
        uuid order_id FK
        int product_id FK
        int quantity
        int unit_price "SEK, the price at purchase"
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
- `products.body`, `sweetness`, `tannin` and `acidity` are between 1 and 5 when filled in (check)
- `products.created_at` defaults to `now()`; the home page shows the four newest
- Deleting a producer that has wines is blocked (`products.producer_id` on delete restrict)
- `orders.id` defaults to `gen_random_uuid()`; `orders.order_number` is unique and counts up automatically (identity)
- `orders.payment_method` is one of `kort`, `faktura`, `swish` (check)
- `orders.postal_code` is five digits (check)
- `orders.shipping` defaults to 59 and `orders.status` to `mottagen`
- Deleting a user sets `orders.user_id` to empty; the order stays (on delete set null)
- Deleting an order deletes its order rows (`order_items.order_id` on delete cascade)
- Deleting a wine that is on an order row is blocked (`order_items.product_id` on delete restrict)
- `order_items.quantity` is between 1 and 12 (check)
- Deleting a user deletes their profile, favorites and reviews (on delete cascade)
- Deleting a wine deletes its favorites and reviews (on delete cascade)
- `favorites` has the primary key `user_id` + `product_id`, so a wine can only be a favorite once per customer
- `reviews` is unique on `user_id` + `product_id`, so a customer can only review a wine once
- `reviews.rating` is between 1 and 5 (check), and `reviews.text` is at most 1,000 characters (check)
- The stored values (`products.type`, `orders.payment_method`, `orders.status`) and the test data (countries, descriptions) are in Swedish, because the database in Supabase is set up and is not changed. The app shows English labels for them
