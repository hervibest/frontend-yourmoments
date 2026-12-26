# Features & User Flows

YourMoments is a photo marketplace platform with face-recognition matching, supporting both **buyers** (users discovering and purchasing photos of themselves) and **creators** (photographers uploading photos, configuring discounts, and managing earnings).

## Route Map

| Route | Page Component | Access | Purpose |
| --- | --- | --- | --- |
| `/` | `HomePage.vue` | Public | Landing page |
| `/login` | `LoginPage.vue` | Guest only | Email/username & Google Sign-In |
| `/register` | `RegisterPage.vue` | Guest only | User registration |
| `/reset-password` | `ResetPasswordPage.vue` | Guest only | Request, validate, and reset password |
| `/verify-user/:token` | `VerifyUserPage.vue` | Public | Email verification callback |
| `/upload/facecam` | `UploadFacecamPage.vue` | Auth | Facecam photo upload for face matching |
| `/explore` | `ExplorePage.vue` | Auth + Facecam | Browse matched photos, wishlist, favorites, cart |
| `/checkout` | `CheckoutPage.vue` | Auth + Facecam | Cart review, discount calculation, Midtrans checkout |
| `/purchase/confirm` | `PurchaseConfirmationPage.vue` | Auth + Facecam | Purchase confirmation step |
| `/checkout/success` | `CheckoutSuccessPage.vue` | Auth + Facecam | Midtrans payment success return |
| `/checkout/pending` | `CheckoutPendingPage.vue` | Auth + Facecam | Midtrans payment pending return |
| `/checkout/failure` | `CheckoutFailurePage.vue` | Auth + Facecam | Midtrans payment failure return |
| `/transaction/success` | `TransactionSuccessPage.vue` | Public | Public transaction success callback |
| `/transactions` | `TransactionsPage.vue` | Auth + Facecam | Buyer purchase history |
| `/transactions/:id` | `TransactionDetailPage.vue` | Auth + Facecam | Single transaction detail & photo download/review |
| `/profile` | `ProfilePage.vue` | Auth + Facecam | Profile info, avatar/cover upload, similarity setting |
| `/creator/dashboard` | `CreatorDashboardPage.vue` | Auth + Facecam | Creator hub & navigation to creator tools |
| `/upload/single` | `UploadSinglePhotoPage.vue` | Auth + Facecam | Upload a single photo with price, GPS & description |
| `/upload/bulk` | `UploadBulkPhotoPage.vue` | Auth + Facecam | Upload multiple photos in one batch |
| `/creator/discounts` | `CreatorDiscountPage.vue` | Auth + Facecam | Create, activate, and deactivate photo discounts |
| `/creator/reviews` | `CreatorReviewsPage.vue` | Auth + Facecam | View buyer reviews |
| `/creator/wallet` | `CreatorWalletPage.vue` | Auth + Facecam | Wallet balance, bank accounts, and wallet transactions |

## Core User Flows

### 1. Authentication & Facecam Onboarding
1. Users sign up via email, phone, or Google OAuth (`/register`), or sign in at `/login`.
2. Google Sign-In (`useGoogleLogin`) decodes the Google JWT, requests FCM notification permission, registers the device token (`POST /api/user/device-token`), and authenticates via `POST /api/user/register/google`.
3. After login, `router.beforeEach` checks `currentUser.has_facecam`. If `false`, the user is redirected to `/upload/facecam` to upload a facecam reference image (`POST /api/upload/facecam/single`) before accessing the rest of the app.

### 2. Photo Discovery & Cart (Buyer)
1. On `/explore`, users browse photos matched to their face (or general explore feed).
2. Users can inspect photo details in `PhotoDetailModal`, add/remove items from **Wishlist**, **Favorites**, or **Cart**.
3. `AppNavigation` displays a live cart count badge linking to `/checkout`.

### 3. Checkout & Midtrans Payment
1. `/checkout` calls `POST /api/checkout/preview` to calculate item prices and applicable creator discounts.
2. Submitting checkout calls `POST /api/v2/transaction/create`, which returns `transaction_id`, `snap_token`, and `redirect_url`.
3. `midtransRedirect.redirectToPayment(redirect_url)` validates the Midtrans origin and redirects the browser to Midtrans Snap.
4. Midtrans redirects back to `/checkout/success`, `/checkout/pending`, `/checkout/failure`, or `/transaction/success`.

### 4. Transactions & Reviews
1. `/transactions` lists paginated buyer transactions (`GET /api/transaction`).
2. `/transactions/:id` displays transaction details (`GET /api/transaction/:id`) and lets buyers submit reviews using `ReviewModal` (`POST /api/review/create`).

### 5. Creator Workflows
- **Uploads**: Creators upload single photos (`/upload/single`) or bulk batches (`/upload/bulk`) with price, latitude/longitude, and description.
- **Discounts**: `/creator/discounts` uses `DiscountModal` to create percentage/fixed discounts with minimum quantities, and toggle active/inactive status.
- **Wallet & Banking**: `/creator/wallet` displays wallet balance (`GET /api/wallet`), transaction history (`GET /api/wallet/transaction`), and manages linked bank accounts (`GET /api/bank`, `GET /api/wallet/bank`, `POST /api/wallet/bank/add`, `DELETE /api/wallet/bank/delete/:id`).
- **Reviews**: `/creator/reviews` lists reviews received (`GET /api/review`).

### 6. Profile & Similarity Settings
On `/profile`, users can edit profile details, upload profile and cover images, and adjust their face-recognition **similarity** threshold (`PUT /api/users/similarity`).
