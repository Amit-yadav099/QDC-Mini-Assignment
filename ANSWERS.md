## 1. Data access layer changes for production

- So, for a production system with thousands of orders and concurrent users, the in‑memory array should be replaced with a real database like PostgreSQL using TypeORM or Prisma.
- I would like to add pagination to `findAll()` and  add indexes on frequently queried fields (such as.. `customerName`, `status`).
- The services should be split into a repository pattern in order separate data access logic. 
- For concurrency, I would use database transactions (e.g., when updating garment statuses) and connection pooling.
- finally A caching layer (Redis) could be added for the summary endpoint to reduce database load.

## 2. Error handling tradeoffs for `GET /api/orders/:id`

- firstly Returning `{ error: string }` with a 200 OK status is misleading because it uses a success HTTP code for an error. It also forces clients to check the body shape instead of relying on status codes. 
- A better approach is to throw a `NotFoundException` (NestJS built‑in), which automatically returns a 404 status with a standard JSON error body. 
- For a real POS API, I would also add a global exception filter to format all errors consistently and log them.

## 3. Frontend structure for a more complex dashboard

- So, Currently `fetch` is called directly inside `useEffect`. For filters, pagination, and multiple API calls, I would move data fetching into a custom hook (e.g., `useOrders`) or use React Query for caching and background updates.
-  I would create an API service module to centralize all endpoints. State management (useReducer or Zustand) would handle filters and pagination. 
- The dropdown and orders list would become separate presentational components, and loading/error states would be handled more granularly.

## 4. Missing fields and edge cases in the domain model

- The current `Order` and `Garment` lack: timestamps for status changes, pricing, payment status, delivery address, customer phone, special instructions, and discount/prepaid package tracking. 
- The real laundry operations also need `expectedCompletionDate`, `assignedStaff`, and a barcode ID for each garment. I would add `updatedAt` to `Order`, a `history` array on `Garment` to track status transitions, and an `isPaid` flag. Status transitions should be validated (e.g., cannot go from `received` to `delivered` without `cleaning` and `ready`).

## 5. Risks of AI-generated code and review practices

- The risks  can include subtle logic errors (e.g., wrong status mapping), security issues (lack of input validation, SQL injection if raw queries were used), poor error handling, inconsistent naming, and missing edge cases (e.g., empty orders).
- For the review practices: write unit tests covering normal and edge cases; run TpeScript in strict mode; use ESLint with security plugins; manually review business logic; add runtime validation with `class-validator`; perform load testing for concurrent scenarios. 
-  We should Never trust completely on AI output – treat it as a first draft that must be verified.

## 6. Adding real‑time updates for garment status board

- With the current REST architecture, I would add WebSockets (Socket.io) or Server‑Sent Events (SSE). A new endpoint `PATCH /api/garments/:id/status` can update the status and broadcast the change to all connected clients. The frontend would listen for these events and update the local state (e.g., refetch or mutate the orders array). 

**Tradeoffs**:
-  WebSockets add complexity and require persistent connections, but they are efficient for frequent updates.
-  SSE is simpler for one‑way updates but harder to scale horizontally. For a B2B POS, WebSockets are acceptable up to a few hundred concurrent users.