# 11: The cart

**Owner:** Orders/Amanda
**Branch:** 11-cart
**Date:** 2026-12-01

## Prompts

Translated from Swedish.

1. I am responsible for Orders (O) and will now implement ticket 11 – The cart.

   Read AGENTS.md, the PRD, ticket 11 in docs/tickets/orders.md and relevant design materials. Examine the existing code structure, ProductCard, the product page, Header and the project's test setup.

   Propose a simple implementation plan and integration tests covering all acceptance criteria.

   Explain:
   - Which files need to be created or modified and why.
   - How the cart is stored in localStorage.
   - How the cart and the bottle count in the header stay synchronized.
   - How AddToCartButton is integrated into the product cards and product page.
   - What runs on the server and on the client.
   - Which existing files belong to other team members and need to be modified.

   Follow the existing project structure and AGENTS.md. Keep the solution as simple as possible and avoid unnecessary complexity.

   Consider that the cart will later be used in ticket 13 – Checkout, but do not implement checkout now.

   Do not add new libraries, read .env, run setup.sql or modify the database schema or existing shop data.

   Do not write any code yet. Wait for my approval.
   - Answer/result: The agent proposed an implementation plan using React Context, localStorage, a Route Handler and integration tests.

2. I approve the plan. I have checked with the group, and Alexandra has confirmed that her work should not affect ticket 11.

   Implement ticket 11 according to the plan and AGENTS.md.

   Follow the responsibilities defined in the PRD. Create the purchase component for the product page, but let Products integrate it. Describe how Lottie should integrate the component.

   Make sure the existing age question continues to work when CartProvider is added to the layout.

   Make sure an existing cart is not overwritten before localStorage has been read.

   Only modify the files needed for ticket 11 and do not add new libraries.

   Report the results of the tests, build and lint, and explain what I need to check manually in the browser. Identify any criteria that cannot be verified until Products has integrated the purchase component.
   - Answer/result: The agent implemented the Orders part of ticket 11 and provided instructions for integrating ProductPurchase into the product page.

3. Lottie has approved that I integrate ProductPurchase into the product page as part of ticket 11.

   Read AGENTS.md and examine app/viner/[slug]/page.tsx.

   Integrate the existing ProductPurchase component below the wine's price according to the previous plan.

   Only modify what is necessary for the integration. Preserve existing functionality, including favorites, and do not change the handling of the 404 issue.

   Check whether the integration tests for ticket 11 need to be extended.

   Report the changes and which manual tests I need to perform.
   - Answer/result: The agent integrated ProductPurchase below the wine's price and before the favorite button. The product page remains a Server Component. An additional integration test was added to verify the quantity selector and the add-to-cart button. Existing favorite functionality and 404 handling were preserved.

## What we built

- A shared cart using React Context and localStorage.
- AddToCartButton for product cards.
- ProductPurchase integrated into the product page.
- A quantity selector for choosing 1–12 bottles on the product page.
- A synchronized bottle count in the header.
- A cart page with quantity controls, removal, prices and totals.
- A maximum quantity of 12 bottles per product.
- A shipping fee of SEK 59.
- GET /api/products?ids=... to retrieve current product information.
- Five integration tests for the cart.

## Problems and how we solved them

- The database connection limit caused several integration tests to fail or be skipped.
- I updated my branch with the latest changes from main, including Alexandra's database changes.
- I used git stash to temporarily save my changes before updating my branch.
- I checked that the changes to ProductCard preserved the new favorite functionality.
- I stopped the development server, verified that it was no longer running and restarted it.
- Running the tests without file parallelism initially resulted in 32 of 33 tests passing, including all four original cart tests.
- The initial production build completed successfully with 56 of 56 pages generated.
- After integrating ProductPurchase, further database connection and authentication errors prevented the agent from completing the tests and production build.
- Alexandra updated the database connection to use the transaction pooler and updated the test account and test configuration.
- I updated my local environment variables, merged the latest changes from main into my branch and restarted the development server.
- Running npm test resulted in 45 of 46 tests passing, including all five cart tests.
- I manually verified the purchase component on the product page and the cart functionality.
- The remaining failed test concerns a missing product page returning HTTP 200 instead of 404.
- A team member investigated the issue by comparing commits before and after ticket 12. The investigation identified the Suspense boundary around the page content in app/layout.tsx as the cause.
- We decided to address the 404 issue separately as a correction to ticket 12.
- The final production build completed successfully after the latest merge, with 57 of 57 pages generated.
- The 404 regression was resolved on the separate branch `12-fix-age-gate` by moving the age confirmation cookie check into a separate AgeGate component with its own Suspense boundary.
- After the correction, I ran the full test suite locally. All 46 tests across 12 test files passed, including all five cart tests.
- The production build completed successfully with 57 of 57 pages generated.
- The missing product page was also verified to return HTTP 404 in production mode.

## Our own decisions

- Keep the implementation simple and avoid new libraries.
- Store only product IDs and quantities in localStorage.
- Retrieve current product information from the server.
- Preserve the existing age question and favorite functionality.
- Initially follow the PRD by letting Products integrate ProductPurchase into the product page.
- After receiving Lottie's approval, integrate ProductPurchase ourselves to complete and test the entire cart flow.
- Keep the correction of the age question and 404 handling separate from ticket 11.

## Check

- [x] Add products from product cards
- [x] Header bottle count updates
- [x] Cart persists after reload
- [x] Quantity controls and maximum quantity
- [x] Remove products
- [x] Prices, shipping and totals
- [x] Empty cart message and link
- [x] All five cart integration tests pass
- [x] ProductPurchase integrated and manually tested on the product page
- [x] Lint passes after ProductPurchase integration
- [x] Final production build passes after the latest merge
- [x] Full project test suite passes (46 of 46)
