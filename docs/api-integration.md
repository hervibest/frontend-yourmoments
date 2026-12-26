# API Integration Reference

All HTTP communication is centralized in `src/services/api.ts`, with TypeScript request/response contracts in `src/types/apiContracts.ts`.

## Service Clients

| Client | Env Variable | Default Base URL | Timeout | Default Content-Type |
| --- | --- | --- | --- | --- |
| `userApi` | `VITE_USER_SERVICE_URL` | `http://localhost:8003` | 10s | `application/json` |
| `photoApi` | `VITE_PHOTO_SERVICE_URL` | `http://localhost:8081` | 10s | `application/json` |
| `uploadApi` | `VITE_UPLOAD_SERVICE_URL` | `http://localhost:8082` | 30s | `multipart/form-data` |
| `transactionApi` | `VITE_TRANSACTION_SERVICE_URL` | `http://localhost:8083` | 15s | `application/json` |

### Interceptors & Error Handling
- **Request**: Automatically injects `Authorization: Bearer <access_token>` when `localStorage.getItem('access_token')` is present.
- **Response**: On HTTP `401`, clears `access_token` and `refresh_token` and redirects to `/login`.
- **Error Wrapper**: `apiCall<T>()` unwraps `response.data` and normalizes Axios errors into `ApiException(message, status, data)`.

---

## Endpoints by Service

### User Service (`apiService.user`, `auth`, `passwordReset`, `emailVerification`, `profile`)

| Method | Endpoint | Wrapper Method |
| --- | --- | --- |
| `POST` | `/api/user/register/email` | `apiService.user.registerByEmail` |
| `POST` | `/api/user/register/phone` | `apiService.user.registerByPhone` |
| `POST` | `/api/user/register/google` | `apiService.user.registerByGoogle` / `apiService.auth.googleLogin` |
| `POST` | `/api/user/login` | `apiService.auth.login` |
| `DELETE` | `/api/users/logout` | `apiService.auth.logout` |
| `GET` | `/api/users/current` | `apiService.auth.getCurrentUser` |
| `POST` | `/api/user/device-token` | `apiService.auth.createDeviceToken` |
| `POST` | `/api/user/reset-password/request` | `apiService.passwordReset.requestResetPassword` |
| `POST` | `/api/user/reset-password/validate` | `apiService.passwordReset.validateResetPassword` |
| `POST` | `/api/user/reset-password/reset/:token` | `apiService.passwordReset.resetPassword` |
| `POST` | `/api/user/request-resend-email` | `apiService.emailVerification.resendEmailVerification` |
| `POST` | `/api/user/verify/:token` | `apiService.emailVerification.verifyEmail` |
| `GET` | `/api/users/profile` | `apiService.profile.getProfile` |
| `PUT` | `/api/users/profile` | `apiService.profile.updateProfile` |
| `PUT` | `/api/users/similarity` | `apiService.profile.updateSimilarity` |
| `POST` | `/api/users/profile/upload-profile-image` | `apiService.profile.uploadProfileImage` |
| `POST` | `/api/users/profile/upload-profile-cover` | `apiService.profile.uploadCoverImage` |

### Photo Service (`apiService.photo`)

| Method | Endpoint | Wrapper Method |
| --- | --- | --- |
| `GET` | `/api/explore` | `getExplore(params?)` |
| `GET` | `/api/explore/wishlist` | `getWishlist()` |
| `PATCH` | `/api/explore/wishlist` | `addWishlist(data)` |
| `DELETE` | `/api/explore/wishlist/delete` | `deleteWishlist(data)` |
| `GET` | `/api/explore/favorite` | `getFavorite()` |
| `PATCH` | `/api/explore/favorite` | `addFavorite(data)` |
| `DELETE` | `/api/explore/favorite/delete` | `deleteFavorite(data)` |
| `GET` | `/api/explore/cart` | `getCart()` |
| `PATCH` | `/api/explore/cart` | `addCart(data)` |
| `DELETE` | `/api/explore/cart/delete` | `deleteCart(data)` |
| `POST` | `/api/checkout/preview` | `checkoutPreview(data)` |
| `POST` | `/api/discount/create` | `createDiscount(data)` |
| `GET` | `/api/discount` | `getDiscounts()` |
| `GET` | `/api/discount/:discountId` | `getDiscount(discountId)` |
| `PUT` | `/api/discount/activate/:discountId` | `activateDiscount(discountId)` |
| `PUT` | `/api/discount/deactivate/:discountId` | `deactivateDiscount(discountId)` |
| `GET` | `/api/photo/:bulkPhotoId` | `getBulkPhotoDetail(bulkPhotoId)` |

### Upload Service (`apiService.upload`)

| Method | Endpoint | Wrapper Method | FormData Fields |
| --- | --- | --- | --- |
| `POST` | `/api/upload/single` | `uploadSinglePhoto` | `photo`, `price`, `latitude`, `longitude`, `description` |
| `POST` | `/api/upload/bulk` | `uploadBulkPhoto` | `photo` (repeated), `price`, `latitude`, `longitude`, `description` |
| `POST` | `/api/upload/facecam/single` | `uploadFacecam` | `facecam`, `userId` |

### Transaction Service (`apiService.transaction`)

| Method | Endpoint | Wrapper Method |
| --- | --- | --- |
| `GET` | `/api/transaction` | `getTransactions(params?)` |
| `GET` | `/api/transaction/:transactionId` | `getTransactionDetail(transactionId)` |
| `POST` | `/api/v2/transaction/create` | `createTransaction(data)` |
| `POST` | `/api/review/create` | `createReview(data)` |
| `GET` | `/api/review` | `getReviews()` |
| `GET` | `/api/wallet` | `getWallet()` |
| `POST` | `/api/wallet/bank/add` | `addBank(data)` |
| `GET` | `/api/wallet/bank` | `getBanks()` |
| `GET` | `/api/bank` | `getBankList()` |
| `DELETE` | `/api/wallet/bank/delete/:bankWalletId` | `deleteBank(bankWalletId)` |
| `GET` | `/api/wallet/transaction` | `getWalletTransactions(params?)` |
