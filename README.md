# YourMoments Frontend

Vue 3 + TypeScript + Vite frontend application for the **YourMoments** photo marketplace platform with face-recognition matching, creator tools, push notifications, and Midtrans payments.

## Features

- **Authentication & Onboarding**: Email/username login, email/phone/Google OAuth registration, password reset, email verification, and mandatory facecam onboarding (`has_facecam` route guard).
- **Buyer Marketplace**: Explore matched photos, photo detail modal, wishlist, favorites, shopping cart, discount-aware checkout preview, Midtrans Snap payment flow, purchase history, and reviews.
- **Creator Studio**: Creator dashboard, single & bulk photo uploads (with price, GPS coordinates, description), discount management, wallet balance & transaction history, bank account management, and buyer reviews.
- **Profile & Matching**: Profile editing, avatar/cover image uploads, and face-recognition similarity threshold settings.
- **Push Notifications**: Firebase Cloud Messaging (FCM) with background service worker (`public/firebase-messaging-sw.js`) and foreground toast notifications.

## Documentation

Detailed documentation is available in the [`docs/`](./docs/) directory:

- [Architecture Overview](./docs/architecture.md) — Tech stack, directory layout, 4-microservice setup, Pinia store, route guards, and Vercel deployment.
- [Features & User Flows](./docs/features-and-flows.md) — Complete 22-route map and end-to-end buyer & creator journeys.
- [API Integration Reference](./docs/api-integration.md) — Axios clients, interceptors, error handling, and all service endpoints.
- [Third-Party Integrations & Env Vars](./docs/integrations.md) — Environment variables, Google Sign-In, Firebase FCM, and Midtrans.
- [Components, Composables & Testing](./docs/components-and-testing.md) — Shared UI components, composables, validation, and Vitest setup.

Existing integration guides in the repository root:
- [Google Login Setup](./GOOGLE_LOGIN_SETUP.md)
- [Midtrans Integration](./MIDTRANS_INTEGRATION.md)
- [Firebase Notification Setup](./NOTIFICATION_SETUP.md)

## Getting Started

### Prerequisites
- Node.js `>= 18.0.0`
- npm

### Installation & Development
```bash
# Install dependencies
npm install

# Start development server (default: http://localhost:3000)
npm run dev
```

### Environment Variables
Create a `.env` file in the project root (see [docs/integrations.md](./docs/integrations.md) for the full reference):

```env
# Backend Microservices
VITE_USER_SERVICE_URL=http://localhost:8003
VITE_PHOTO_SERVICE_URL=http://localhost:8081
VITE_UPLOAD_SERVICE_URL=http://localhost:8082
VITE_TRANSACTION_SERVICE_URL=http://localhost:8083

# App URL
VITE_APP_URL=http://localhost:3000

# Google Sign-In
VITE_GOOGLE_CLIENT_ID=your_google_client_id

# Firebase & FCM
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your_project.firebaseio.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_VAPID_KEY=your_vapid_key

# Midtrans (Client Key only — never expose Server Key in frontend)
VITE_MIDTRANS_CLIENT_KEY=your_midtrans_client_key
VITE_MIDTRANS_IS_PRODUCTION=false
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server on port `3000` |
| `npm run build` | Type-check (`vue-tsc`) and build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run test` | Run Vitest unit tests |
| `npm run test:ui` | Run Vitest with interactive UI |
| `npm run test:coverage` | Run unit tests with coverage report |
| `npm run type-check` | Run `vue-tsc --noEmit` |
| `npm run lint` | Run ESLint with `--fix` |

## Deployment

The project includes [`vercel.json`](./vercel.json) configured with SPA rewrites, COOP/COEP headers for Google Sign-In popups, and cache/scope headers for `/firebase-messaging-sw.js`.

## License

This project is part of the YourMoments platform and follows the same licensing terms.
