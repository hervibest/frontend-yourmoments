# Third-Party Integrations & Environment Variables

## Environment Variables Reference

Create a `.env` file in the repository root with the following variables:

```env
# Backend Microservices
VITE_USER_SERVICE_URL=http://localhost:8003
VITE_PHOTO_SERVICE_URL=http://localhost:8081
VITE_UPLOAD_SERVICE_URL=http://localhost:8082
VITE_TRANSACTION_SERVICE_URL=http://localhost:8083

# App URL (used for Midtrans callback URLs)
VITE_APP_URL=http://localhost:3000

# Google Sign-In (OAuth 2.0 Web Client ID)
VITE_GOOGLE_CLIENT_ID=your_google_client_id

# Firebase & Cloud Messaging (FCM)
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your_project.firebaseio.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_VAPID_KEY=your_vapid_key

# Midtrans (Client Key ONLY — NEVER put Server Key in frontend)
VITE_MIDTRANS_CLIENT_KEY=your_midtrans_client_key
VITE_MIDTRANS_IS_PRODUCTION=false
```

---

## 1. Google Sign-In (GSI)

- **Script**: Loaded in `index.html` (`https://accounts.google.com/gsi/client`) and lazily ensured in `src/composables/useGoogleLogin.ts`.
- **Flow**:
  1. `useGoogleLogin` initializes `window.google.accounts.id` with `VITE_GOOGLE_CLIENT_ID` (`use_fedcm_for_prompt: false` to avoid COOP issues).
  2. On credential callback, it decodes the JWT, requests notification permission and FCM token, detects platform (`WEB` / `ANDROID` / `IOS`), and passes `{ token, device_token, platform }` to `userStore.googleLogin()`.
- **Detailed Guide**: See [GOOGLE_LOGIN_SETUP.md](../GOOGLE_LOGIN_SETUP.md).

## 2. Firebase Cloud Messaging (FCM)

- **Config**: `src/config/firebase.ts` initializes Firebase and exports `requestNotificationPermission`, `getFcmToken`, and `setupMessageListener`.
- **Service Worker**: `public/firebase-messaging-sw.js` handles background push messages (`onBackgroundMessage`) and notification clicks.
  - Note: Service workers cannot read Vite `import.meta.env` directly, so `public/firebase-messaging-sw.js` contains its own `firebaseConfig` object that must be kept in sync with your Firebase project.
- **Foreground Messages**: Handled in `src/main.ts` and displayed via `useNotification().showInfo(...)`.
- **Detailed Guide**: See [NOTIFICATION_SETUP.md](../NOTIFICATION_SETUP.md).

## 3. Midtrans Payment Integration

- **Config**: `src/config/midtrans.ts` configures `clientKey`, `isProduction`, and callback URLs (`/checkout/success`, `/checkout/failure`, `/checkout/pending`).
- **Utility**: `src/utils/midtrans.ts` (`MidtransRedirect` singleton) validates that redirect URLs match Midtrans sandbox (`app.sandbox.midtrans.com`) or production (`app.midtrans.com`) origins, stores return state in `sessionStorage`/`localStorage`, and parses payment return statuses (`settlement`, `pending`, `deny`, `expire`, `cancel`).
- **Security**: Never expose the Midtrans Server Key in frontend code or `.env` files.
- **Detailed Guide**: See [MIDTRANS_INTEGRATION.md](../MIDTRANS_INTEGRATION.md).
