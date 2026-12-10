# Prompts: Products

**Role:** Products   **Name:** Lottie

Products covers the wines: the list on /viner, filters, sorting and search, the product page, the home page, reviews, stock, the Algolia search, and the shop's design. Each ticket and fix has its own prompt log in `docs/prompt-log/products/`, with the prompts in order, what we built, our own decisions and how it was checked. They are listed below in the order they were made.

## Stage 1
- **04: See all wines**: /viner shows every wine as a card, and the ProductCard touchpoint. [Log](../prompt-log/products/04-see-all-wines.md)
- **06: Filter, sort and search**: filter /viner by type, country, grape and price, sort by price, and search. [Log](../prompt-log/products/06-filter-sort-search.md)
- **07: The product page**: a page for each wine, /viner/[slug]. [Log](../prompt-log/products/07-product-page.md)
- **08: The home page**: the hero, the wine types and the collections on /. [Log](../prompt-log/products/08-home-page.md)
- **09: Review a wine**: a logged-in customer reviews a wine on its page. [Log](../prompt-log/products/09-review-wine.md)
- **10: My reviews**: a customer sees their own reviews. [Log](../prompt-log/products/10-my-reviews.md)

## Stage 2
- **20: Stock check and decrease**: checkStock and decreaseStock: an order can't take more bottles than are in stock, and the stock goes down when it is paid. [Log](../prompt-log/products/20-stock-check-and-decrease.md)
- **23: Algolia sync and admin route**: lib/search.ts sends the wines and their stock to Algolia, and searches there. [Log](../prompt-log/products/23-algolia-sync.md)
- **28: Sold out**: sold-out wines are marked on the cards and the product page. [Log](../prompt-log/products/28-sold-out.md)
- **29: Search page with pages**: /sok shows the search results, in pages. [Log](../prompt-log/products/29-search-page.md)

## Design
- **Design tickets**: the design tickets D1–D4 and the bottle illustrations. [Log](../prompt-log/products/design/00-design-tickets.md)
- **D1: New typography**. [Log](../prompt-log/products/design/d1-typography.md)
- **D2: Our own bottle images**. [Log](../prompt-log/products/design/d2-bottle-images.md)
- **D5: Two typefaces**: Unica One and Atkinson Hyperlegible Next. [Log](../prompt-log/products/design/d5-two-typefaces.md)
- **D6: Warm paper background**. [Log](../prompt-log/products/design/d6-warm-paper-background.md)
- **Fix: font fallback**: Atkinson's fallback font and the sign-in headings. [Log](../prompt-log/products/design/fix-font-fallback.md)
- **D7: Hero with an illustration**: the still life in the hero, later the miniature scene with speech bubbles. [Log](../prompt-log/products/design/d7-hero-illustration.md)
- **D3: Consistent buttons and forms**. [Log](../prompt-log/products/design/d3-buttons-and-forms.md)
- **Fix: favicon and share images**: the corkscrew favicon and the images shown when a link is shared. [Log](../prompt-log/products/design/fix-favicon-and-share-images.md)
- **Fix: accent by type**: the accent colour follows the wine type. [Log](../prompt-log/products/design/fix-accent-by-type.md)
- **Fix: remove extra texts**: fewer texts, the footer headings, a lighter background and the logo without a period. [Log](../prompt-log/products/design/fix-remove-extra-texts.md)

## Fixes
- **Fix: filter form reset**: the filter fields kept the old choice. [Log](../prompt-log/products/fix-filter-form-reset.md)
- **Fix: /sok connection**: /sok warned about `crypto.getRandomValues()`. [Log](../prompt-log/products/fix-sok-connection.md)
- **Fix: paginate wines**: /viner in pages of 12. [Log](../prompt-log/products/fix-paginate-wines.md)
- **Fix: low stock**: the price row on the cards, "Bara X kvar", the cart's row total and the collection bottles. [Log](../prompt-log/products/fix-low-stock.md)
- **Fix: cart stock**: the cart gets the stock from `GET /api/products`, so `+` stops at the stock, and shows "Bara X kvar" when the stock has fallen below the quantity. [Log](../prompt-log/products/fix-cart-stock.md)
