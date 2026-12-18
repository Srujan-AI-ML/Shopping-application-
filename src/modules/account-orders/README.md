# Account & Orders Module

## Scope
Owns user authentication UI, profile settings, saved addresses, wishlist view, and order history tracking.

## Ownership & Editing Rules
All edits for this feature must remain strictly inside `src/modules/account-orders/`. Shared UI primitives, tokens, and store state live in `src/shared/`.

## Implemented Components & Exports (`index.js`)
- `AccountOrders` (default & named) — Top-level module container switching between `AuthForms` and `AccountDashboard` based on `StoreContext.isAuthenticated`.
- `AuthForms`, `SignInForm`, `CreateAccountForm` — Client-side validated Sign-In and Create Account forms wired to `StoreContext.login`.
- `AccountDashboard` — Authenticated header summary, stats tiles, and section navigation (`Overview`, `Profile Details`, `Saved Addresses`, `Saved Wishlist`, `Past Orders`).
- `ProfileDetails` — View and inline-edit user profile information connected to `StoreContext`.
- `AddressManager` — Full add, edit, set-default, and inline-confirmed delete UI for shipping addresses.
- `WishlistGrid` — Responsive wishlist cards with variant selectors, **Move to Cart**, **Move All to Cart**, **Remove**, and quick-add catalog suggestions connected to `StoreContext`.
- `OrdersHistory`, `OrderTrackingStepper` — Filterable past orders list (`All`, `Ordered`, `Shipped`, `Out for Delivery`, `Delivered`), search, expandable tracking/receipt details, **Buy Again** / **Reorder All**, and 4-stage visual tracking stepper.
