# ShopDemo

A full-stack e-commerce web app — product catalog, cart, authentication, and a multi-step checkout with a simulated payment flow. Built as a portfolio/learning project.

**Stack:** Node.js · Express · MongoDB · Mongoose · vanilla HTML/CSS/JS (no frontend framework)

---

## Features

- Product catalog with search, category filter, and pagination
- Product detail pages with quantity selection
- Server-side cart (persists across devices/sessions, not localStorage)
- JWT authentication (httpOnly cookies) — register, login, logout
- 3-step checkout wizard: address → payment → review, with a simulated payment gateway
- Order history and order detail / confirmation pages
- Responsive, dark-themed UI with animated transitions and hover interactions
- Input validation, rate limiting, and security headers on the API (Helmet, CORS, express-validator)

## Tech stack

| Layer    | Technology                                   |
|----------|-----------------------------------------------|
| Frontend | HTML5, CSS3 (custom properties, no framework), vanilla JavaScript |
| Backend  | Node.js, Express.js                           |
| Database | MongoDB (Atlas or local), Mongoose ODM        |
| Auth     | JSON Web Tokens (httpOnly cookie), bcrypt     |

---

## Getting started

### 1. Prerequisites

- [Node.js](https://nodejs.org) 18 or later
- A MongoDB database — either:
  - [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) (free tier, cloud-hosted — recommended, no local install needed), or
  - MongoDB running locally (`mongod`, default `mongodb://127.0.0.1:27017`)

### 2. Install dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and set:

| Variable      | Description                                                                 |
|---------------|-------------------------------------------------------------------------------|
| `MONGO_URI`   | Your connection string (Atlas `mongodb+srv://...` or local `mongodb://127.0.0.1:27017/ecommerce`) |
| `JWT_SECRET`  | Any long, random string                                                       |
| `PORT`        | Defaults to `5000`                                                            |

> **Atlas users:** if `npm run seed` or the server fails with `querySrv ECONNREFUSED`, your machine's default DNS resolver isn't handling the SRV lookup Atlas requires. This is already worked around in `config/db.js` and `seed/seedProducts.js`, which pin DNS resolution to `8.8.8.8` / `1.1.1.1` — no action needed, but worth knowing if you fork this and see the same error elsewhere in your own scripts.

### 4. Seed sample products

```bash
npm run seed
```

Inserts 8 sample products. Run `npm run seed:destroy` to remove them.

### 5. Run the app

```bash
npm run dev     # with nodemon, auto-restarts on change
# or
npm start
```

Open **http://localhost:5000** — Express serves both the API (`/api/*`) and the static frontend from the same origin, so there's no CORS setup needed locally.

---

## Simulated checkout

There is no real payment provider wired in — this is intentional, so the project can be run and demoed without any external account or real card data.

- Any 13–19 digit card number that passes a Luhn checksum is accepted (e.g. `4242 4242 4242 4242`).
- A card number **ending in `0002`** deliberately simulates a declined payment, to exercise the failure path (order not created, cart untouched).
- Expiry must be a future date in `MM/YY` format.

## Project structure

```
backend/
  config/       MongoDB connection
  controllers/  Route handler logic
  middleware/   Auth guard, error handler, validation runner
  models/       Mongoose schemas (User, Product, Cart, Order)
  routes/       Express routers
  services/     Simulated payment logic
  seed/         Product seed script
  utils/        JWT helper
  validators/   express-validator rule sets
  server.js     App entry point

frontend/
  css/styles.css
  js/           One file per page, plus shared api.js / main.js
  *.html        One page per route
```

## Design notes

- **No multi-document transactions.** To keep the project runnable against either a local standalone `mongod` or Atlas without extra configuration, checkout uses atomic per-item stock decrements (`findOneAndUpdate` with a stock guard) and manually rolls back any already-decremented items if a later item fails or payment is declined.
- **Cart and orders are server-side**, keyed to the logged-in user, so a cart persists across devices and sessions.
- **Stock and prices are always re-validated server-side** at checkout — the client's displayed totals are never trusted.

## Known limitations

- No admin UI for managing products — use the seed script, or call the admin-protected `POST` / `PUT` / `DELETE /api/products` routes directly (requires manually setting `isAdmin: true` on a user document in MongoDB).
- No email verification or password reset flow.
- No automated test suite yet.

## License

[MIT](LICENSE) — free to use, modify, and learn from.
