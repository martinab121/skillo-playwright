# BookNest – final project test framework

A Playwright + TypeScript test framework for **BookNest**, the online bookstore in [`app/`](app/).
It contains **30 UI tests**, run in both Chrome and Firefox, and **27 API tests**. Together they
cover all 7 business areas (A–G). The suite starts the app by itself, runs fully in parallel and
can be split into shards.

> Task description: [TASK.md](TASK.md) · Grading: [GRADING.md](GRADING.md) · The app under
> test is in [`app/`](app/) and is **not modified**.

## Install

From the repository root:

```bash
npm ci
npx playwright install --with-deps chromium firefox
```

## Run

All commands run from the **repository root**. BookNest is started automatically through
`webServer` on <http://localhost:3003>, and a server that is already running is reused.

| What | Command |
| ---- | ------- |
| Everything (API + Chrome + Firefox) | `npm run test:final` |
| Chrome only | `npm run test:final -- --project=chrome` (or `npm run test:final:chrome`) |
| Firefox only | `npm run test:final -- --project=firefox` (or `npm run test:final:firefox`) |
| API only | `npm run test:final -- --project=api` (or `npm run test:final:api`) |
| Shard 1 of 2 | `npm run test:final -- --shard=1/2` (or `npm run test:final:shard1`) |
| Shard 2 of 2 | `npm run test:final -- --shard=2/2` (or `npm run test:final:shard2`) |
| Headed | `npm run test:final -- --project=chrome --headed` |
| Debug one test | `npm run test:final -- --project=chrome -g "D4" --debug` |
| UI mode | `npm run test:final -- --ui` |
| Stability check | `npm run test:final -- --workers=4 --repeat-each=3` |
| List tests per project | `npm run test:final -- --list` |
| HTML report | `npm run report:final` |
| Type check | `npx tsc --noEmit -p .` |

### Environment

| Variable | Default | Purpose |
| -------- | ------- | ------- |
| `PORT` | `3003` | Port for the local BookNest server that Playwright starts |
| `BASE_URL` | `http://localhost:$PORT` | Point the suite at an already running server. Playwright then starts nothing. |
| `BOOKNEST_ADMIN_EMAIL` / `_PASSWORD` | demo admin | Admin account on another environment |
| `BOOKNEST_CUSTOMER_EMAIL` / `_PASSWORD` | demo customer | Existing customer on another environment |
| `CI` | – | Enables `retries: 2`, `forbidOnly`, blob reports and GitHub annotations |

## Project structure

```
lectures/07-final-project/
├── app/                      # system under test (unchanged)
├── playwright.config.ts      # projects: api, chrome, firefox; webServer; reporters
├── config/
│   └── env.ts                # BASE_URL, PORT, CI – the only place that knows the environment
├── api/
│   ├── types.ts              # typed request/response models (User, Book, Cart, Order, …)
│   ├── clients/              # ApiClient base + AuthApi, BooksApi, CartApi, OrdersApi, PromoApi
│   ├── BookNestApi.ts        # all clients for one caller: api.withToken(token).cart.add(...)
│   ├── Session.ts            # a logged-in user + setup shortcuts: addToCart, buy, cleanUp
│   └── response.ts           # expectBody<T>(): status check + typed body for setup steps
├── pages/
│   ├── components/Header.ts  # cart badge, greeting, log out (on every page)
│   ├── BasePage.ts           # header, <h1>, status message, confirm() dialog handling
│   ├── CatalogPage.ts  BookPage.ts  LoginPage.ts  RegisterPage.ts
│   ├── CartPage.ts  CheckoutPage.ts  OrdersPage.ts  OrderPage.ts  AdminPage.ts
│   └── BookNestApp.ts        # every page object for one browser tab
├── fixtures/
│   ├── test.ts               # custom `test`: api, adminApi, books, customers, customer,
│   │                         #   guestApp, customerApp, adminApp
│   └── BookFactory.ts        # creates books through the admin API, deletes them afterwards
├── test-data/
│   ├── constants.ts          # business rules: shipping fee, threshold, promo codes, genres
│   ├── users.ts              # demo accounts (overridable through env variables)
│   ├── factories.ts          # buildUser / buildBook / buildShipping with randomUUID()
│   ├── registration-cases.ts # data set: invalid registrations (UI + API)
│   └── shipping-cases.ts     # data set: free-shipping boundary 49.99 / 50.00 / 50.01
└── tests/
    ├── ui/                   # accounts, catalog, cart, checkout, orders, admin
    └── api/                  # auth, books, cart, orders
```

## Design decisions

- **Page Object Model.** Each page is a class with locators and business-level actions, such as
  `catalog.addToCart(title)`, `checkout.placeOrder(shipping)` and `admin.setStock(title, 0)`.
  `BookNestApp` bundles them per browser tab. Tests contain no selectors, and page objects
  contain no assertions. Locators are role-, label- and test-id based (`getByRole`,
  `getByLabel`, `getByTestId`), scoped to their form or row, with no CSS chains and no `nth()`.
- **Typed API layer.** Every endpoint goes through a client (`AuthApi`, `BooksApi`, `CartApi`,
  `OrdersApi`, `PromoApi`) that returns the raw `APIResponse`. That lets negative tests check
  status codes and error bodies. API tests and UI-test setup use the same clients.
- **Fixtures tell the story.** A test asks for what it needs: `customer` (a brand-new account),
  `customerApp` (a browser tab where that customer is already logged in), `books.create({ price: 49.99 })`,
  `adminApp` and so on. Fixtures are created only when a test asks for them.
- **Login through the API, not the form.** The app keeps its session in `localStorage`. The
  fixtures log in through `POST /api/auth/login` and start a browser context with that
  `storageState`, so only tests that are *about* login or registration use the form.
- **Fast setup through the API.** Carts, orders and books are seeded through the API (for
  example `customer.addToCart(book.id, 2)` or `customer.buy([...])`). The UI then tests only
  the behaviour under test: checkout, cancelling, the admin form and so on.
- **Data isolation.** Every test registers its **own customer** and creates its **own books**
  with unique `randomUUID()` names. Tests never count all books or touch the stock of seeded
  books. They search for their own data, so parallel tests can't interfere. This is why the
  suite passes with `--workers=4 --repeat-each=3`.
- **Cleanup.** Fixture teardown runs even when a test fails. It cancels the customer's placed
  orders (which restores stock), empties the cart, logs out, and deletes every book the test
  created, including books added through the admin UI (tracked by title). Accounts and orders
  can't be deleted through the API, so they are unique per test and are dropped when the
  server restarts.
- **Money is exact.** Prices are compared as the exact strings the customer sees (`€42.49`,
  `FREE`). Expected values are worked out by hand from the pricing rules, and the comments show
  the calculation. They are not recomputed with the app's own formula.
- **Data-driven tests.** Registration validation (4 cases, UI and API), the free-shipping
  boundary (3 cases), cart quantity limits (4 cases) and the guest/customer permission matrix (2 cases).
- **Dialogs on purpose.** "Cancel order" and "Delete" open a native `confirm()`. The page
  object registers `page.once('dialog', accept)` right before the click.
- **Execution.** `fullyParallel: true`. API tests run once in their own `api` project, without
  a browser. UI tests run in the `chrome` and `firefox` projects. Traces, screenshots and
  videos are kept on failure. `retries` and `forbidOnly` are on only in CI.
- **CI.** [`.github/workflows/playwright.yml`](../../.github/workflows/playwright.yml) runs
  the two shards in a matrix and merges their blob reports into one HTML report.

## Business cases covered

Test titles start with the IDs from [TASK.md](TASK.md#4-business-cases-to-cover).

| Area | Case | UI test | API test |
| ---- | ---- | :-----: | :------: |
| **A** Accounts | A1 Register, then log in | ✅ | ✅ |
| | A2 Registration rejects invalid input (data-driven) | ✅ ×4 | ✅ ×4 (G3) |
| | A3 An email can be registered only once (case-insensitive) | | ✅ |
| | A4 Wrong credentials are rejected with a message | ✅ | ✅ |
| | A5 Logout protects the cart and invalidates the token | ✅ | ✅ |
| | A6 Guest → login → back to the requested page | ✅ | |
| **B** Finding books | B1 Search by part of the title or author | ✅ | |
| | B2 Filter by genre | ✅ | ✅ |
| | B3 Sort by price (both directions) | ✅ | ✅ |
| | B4 No matches → "No books match your search." | ✅ | |
| | B5 Filters in the URL are applied | ✅ | |
| | B6 Out of stock is marked and cannot be bought | ✅ | |
| **C** Cart | C1 Add books, the badge counts copies, the same book adds up | ✅ | ✅ |
| | C2 Changing a quantity updates the line total, subtotal and total | ✅ | |
| | C3 Remove books, empty-cart message | ✅ | |
| | C4 Stock limit and per-book limit of 10 (data-driven) | ✅ | ✅ ×5 |
| | C5 Each customer has their own cart | | ✅ |
| **D** Checkout & pricing | D1 End-to-end purchase with confirmation | ✅ | ✅ |
| | D2 Free-shipping boundary 49.99 / 50.00 / 50.01 (data-driven) | ✅ ×3 | |
| | D3 Valid and invalid promo codes, rounding to the cent | ✅ | ✅ |
| | D4 A promo moves the order from free back to paid shipping | ✅ | |
| | D5 Missing or invalid shipping details, empty cart | ✅ | ✅ |
| | D6 The cart is emptied and stock goes down after an order | ✅ | ✅ |
| **E** Orders | E1 The order is listed in "My orders" with status and total | ✅ | |
| | E2 Cancelling changes the status and restores stock | ✅ | ✅ |
| | E3 A cancelled order cannot be cancelled again (409) | ✅ | ✅ |
| | E4 Another customer's order → 404 | | ✅ |
| **F** Administration | F1 Admin adds a book, a customer finds it and buys it | ✅ | ✅ |
| | F2 Invalid book data is rejected with every message | ✅ | ✅ |
| | F3 Stock set to 0 → "Out of stock" in the catalog | ✅ | |
| | F4 A deleted book disappears from the catalog | ✅ | |
| | F5 Customers and guests cannot manage books | ✅ | ✅ ×2 |
| **G** API contract | G1 Status code, shape, `Location`, fetch after create | | ✅ |
| | G2 401 without a token, 403 for the wrong role | | ✅ |
| | G3 400 with a helpful message, 409 for conflicts | | ✅ |
| | G4 404 for unknown books and orders | | ✅ |
| | G5 Passwords are never returned | | ✅ |
