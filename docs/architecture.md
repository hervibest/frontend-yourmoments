# Architecture Overview

YourMoments Frontend is a Single Page Application (SPA) built with **Vue 3**, **TypeScript**, **Vite**, **Pinia**, and **Vue Router**. It connects to four backend microservices and integrates with Google Sign-In, Firebase Cloud Messaging (FCM), and Midtrans for payments.

## Tech Stack

| Category | Technology |
| --- | --- |
| Framework | Vue 3 (`<script setup>`, Composition API) |
| Language | TypeScript (~5.3) |
| Build Tool | Vite 5 |
| Routing | Vue Router 4 (HTML5 history mode, lazy-loaded routes) |
| State Management | Pinia |
| HTTP Client | Axios (4 service-specific instances with interceptors) |
| Push Notifications | Firebase Cloud Messaging (FCM) + Service Worker |
| Authentication | JWT (Bearer token) + Google Identity Services (GSI) |
| Payments | Midtrans Snap Redirect |
| Testing | Vitest, Vue Test Utils, jsdom, c8 |
| Linting & Formatting | ESLint, Prettier, `vue-tsc` |
| Hosting / Deployment | Vercel (`vercel.json`) |

## Project Structure

```text
frontend-yourmoments/
├── public/
│   └── firebase-messaging-sw.js   # FCM background push service worker
├── src/
│   ├── components/                # Shared UI components & modals
│   ├── composables/               # Reusable Composition API logic
│   │   ├── useGoogleLogin.ts      # Google Sign-In GSI integration
│   │   └── useNotification.ts     # Global toast notification state
│   ├── config/
│   │   ├── firebase.ts            # Firebase app & FCM helpers
│   │   └── midtrans.ts            # Midtrans client config & endpoints
│   ├── pages/                     # 22 route-level page components
│   ├── router/
│   │   └── index.ts               # Routes & navigation guards
│   ├── services/
│   │   └── api.ts                 # Axios clients & typed API wrappers
│   ├── stores/
│   │   ├── user.ts                # Pinia auth & profile store
│   │   └── __tests__/user.test.ts # Store unit tests
│   ├── test/
│   │   └── setup.ts               # Vitest test setup
│   ├── types/
│   │   ├── apiContracts.ts        # Request/response TypeScript interfaces
│   │   ├── store.ts               # Pinia store types
│   │   └── validation.ts          # Form validation types
│   ├── utils/
│   │   ├── midtrans.ts            # Midtrans redirect & return-URL helper
│   │   ├── validation.ts          # Input validation rules
│   │   └── __tests__/validation.test.ts
│   ├── App.vue                    # Root layout (AppNavigation + router-view + NotificationContainer)
│   └── main.ts                    # App bootstrap & Service Worker / FCM registration
├── index.html                     # Entry HTML (loads Google GSI script)
├── vercel.json                    # SPA rewrites, COOP/COEP headers, SW headers
└── vite.config.ts                 # Vite & Vitest configuration (port 3000, `@` alias)
```

## Microservices Communication

The frontend communicates directly with four backend services via separate Axios instances configured in `src/services/api.ts`:

```mermaid
flowchart LR
    FE["YourMoments Frontend\n(Vue 3 + Pinia)"]
    US["User Service\n(VITE_USER_SERVICE_URL)\ndefault :8003"]
    PS["Photo Service\n(VITE_PHOTO_SERVICE_URL)\ndefault :8081"]
    UPS["Upload Service\n(VITE_UPLOAD_SERVICE_URL)\ndefault :8082"]
    TS["Transaction Service\n(VITE_TRANSACTION_SERVICE_URL)\ndefault :8083"]

    FE --> US
    FE --> PS
    FE --> UPS
    FE --> TS
```

- **Auth Injection**: Every Axios instance attaches `Authorization: Bearer <access_token>` from `localStorage`.
- **401 Handling**: Any `401 Unauthorized` response clears `access_token` and `refresh_token` from `localStorage` and redirects to `/login`.

## State Management

Global state is managed by Pinia in `src/stores/user.ts` (`useUserStore`):

- **State**: `user` (profile data), `currentUser` (auth user info including `has_facecam`), `token` (`access_token` & `refresh_token`), `isAuthenticated`, `isLoading`, `error`.
- **Persistence**: Tokens are persisted in `localStorage` (`access_token`, `refresh_token`) and restored via `initializeAuth()` on every route navigation.
- **Actions**: Login (email/username & Google), logout, registration (email/phone/Google), password reset, email verification, profile CRUD, similarity threshold updates, profile/cover image uploads, and fetching current user.

## Routing & Navigation Guards

All 22 routes in `src/router/index.ts` are lazy-loaded for code splitting. The global `router.beforeEach` guard enforces three rules:

1. **Guest-only routes** (`/login`, `/register`, `/reset-password`): Authenticated users are redirected to `/profile`.
2. **Protected routes** (`meta.requiresAuth: true`): Unauthenticated users are redirected to `/login`.
3. **Mandatory Facecam onboarding**: For authenticated users accessing any protected route other than `/upload/facecam`, the guard ensures `currentUser` is loaded and checks `currentUser.has_facecam`. If `false`, the user is redirected to `/upload/facecam` so face-recognition matching can work.

## Application Bootstrap & Notifications

In `src/main.ts`:
1. Mounts Vue with Pinia and Vue Router.
2. On `window.load`, registers `/firebase-messaging-sw.js` with scope `/`.
3. Requests browser notification permission, retrieves the FCM token, and attaches `setupMessageListener` to display foreground push messages via `useNotification().showInfo(...)`.

## Deployment (Vercel)

`vercel.json` configures:
- **SPA fallback rewrite**: All paths rewrite to `/index.html`.
- **COOP / COEP headers**: `Cross-Origin-Opener-Policy: same-origin-allow-popups` and `Cross-Origin-Embedder-Policy: unsafe-none` to support Google Sign-In popups.
- **Service Worker headers**: `/firebase-messaging-sw.js` is served with `Content-Type: application/javascript`, `Service-Worker-Allowed: /`, and `Cache-Control: no-cache`.
