# Punjab Fashion

Premium full-stack e-commerce website for **Punjab Fashion** with React, Express, MongoDB, JWT auth, cart/checkout, Razorpay demo payment, admin tools, chatbot, wishlist, coupons, blog, policies, PWA support, and responsive luxury UI.

## Demo Admin

- Email: `admin@punjabfashion.com`
- Password: `Admin@12345`

## Folder Structure

```txt
Punjab fashion/
  client/        React + Vite storefront and admin UI
  server/        Express API, MongoDB models, auth, payments, emails
  README.md
```

## Local Setup

1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Copy environment files:
   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```
3. Start MongoDB locally or use MongoDB Atlas, then update `server/.env`.
4. Seed demo data:
   ```bash
   npm run seed
   ```
5. Run the app:
   ```bash
   npm run dev
   ```

Frontend runs on `http://localhost:5173`, API on `http://localhost:5000`.

## Razorpay Test Setup

1. Create a Razorpay test account.
2. Copy test key id and secret into `server/.env`.
3. Copy key id into `client/.env`.
4. In checkout, choose Razorpay Demo Payment. If SDK or credentials are missing, the app falls back to a safe demo confirmation flow.

## Deployment Guide

- Backend: deploy `server` to Render, Railway, Fly.io, or VPS. Set all environment variables.
- Frontend: run `npm run build --prefix client` and deploy `client/dist` to Vercel, Netlify, or static hosting.
- Database: use MongoDB Atlas with network access restricted to your backend host.
- Emails: configure SMTP credentials in `server/.env`.
- Payments: switch Razorpay keys from test to live only after verifying order webhooks and settlement settings.

## Main Environment Variables

See `server/.env.example` and `client/.env.example`.
