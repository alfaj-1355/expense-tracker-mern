# Testing notes

## Automated (server): `npm test`
Integration tests with Jest + Supertest against an in-memory MongoDB.
Covers auth, validation, CRUD, filters, user isolation, summary, 404.

## Manual checklist (UI)
- [ ] Register with empty fields -> error shown
- [ ] Register with an existing email -> "That email is already registered"
- [ ] Log in with wrong password -> "Incorrect email or password"
- [ ] Refresh the page while logged in -> session restored
- [ ] Add an expense (valid) -> appears in list, total updates
- [ ] Add with amount 0 or empty title -> error, nothing saved
- [ ] Edit an expense -> form pre-fills, changes saved
- [ ] Delete an expense -> confirm dialog, row removed, total updates
- [ ] Filter by category / dates / search -> list narrows, page resets to 1
- [ ] Stop the API -> UI shows "Cannot reach the server"
- [ ] Log out -> redirected to login, `/` is blocked

## Bugs found & fixed (add your own)
- Route order: `/summary` must be declared before `/:id` or Express treats "summary" as an id.
- Regex search input is escaped to prevent regex injection / crashes.
- _Add what you find while testing._
