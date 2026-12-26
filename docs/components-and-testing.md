# Components, Composables & Testing

## Reusable Components (`src/components/`)

| Component | Purpose |
| --- | --- |
| `AppNavigation.vue` | Sticky top navigation bar (shown when logged in) with Explore, Creator, Pembelian, Profile links, live cart count badge, and user dropdown menu. |
| `BaseButton.vue` | Standard button with variants and loading state. |
| `BaseInput.vue` | Form input with label, validation state, and error display. |
| `BaseForm.vue` | Form wrapper handling submission, loading, and error presentation. |
| `BaseFileUpload.vue` | File picker / upload component with preview support. |
| `PhotoDetailModal.vue` | Modal displaying photo details, pricing, and cart/wishlist/favorite actions. |
| `DiscountModal.vue` | Modal for creators to create new photo discounts. |
| `ReviewModal.vue` | Modal for buyers to submit a rating and review on purchased photos. |
| `NotificationContainer.vue` | Fixed container rendering active toast notifications from `useNotification`. |
| `NotificationPopup.vue` | Individual toast notification card (`success`, `error`, `warning`, `info`). |

## Composables (`src/composables/`)

- **`useGoogleLogin.ts`**: Manages Google Identity Services script loading, initialization, button rendering (`renderGoogleButton`), JWT decoding, FCM token retrieval, and cleanup.
- **`useNotification.ts`**: Reactive singleton notification queue (`notifications`) with `showSuccess`, `showError`, `showWarning`, `showInfo`, and `removeNotification` (auto-dismiss defaults to 5000ms).

## Validation (`src/utils/validation.ts`)

Provides reusable client-side validation rules and helpers for email, password strength, username, phone number, and birth date, typed via `src/types/validation.ts`.

## Testing

Tests are powered by **Vitest** with `jsdom` and `@vue/test-utils`, configured in `vite.config.ts` with setup in `src/test/setup.ts`.

### Existing Test Suites
- `src/stores/__tests__/user.test.ts` — Unit tests for `useUserStore` authentication and profile actions.
- `src/utils/__tests__/validation.test.ts` — Unit tests for validation utilities.

### Commands

```bash
# Run unit tests
npm run test

# Run tests with Vitest UI
npm run test:ui

# Generate coverage report
npm run test:coverage

# Type-check with vue-tsc
npm run type-check

# Lint and auto-fix
npm run lint
```
