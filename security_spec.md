# VS TEXTILE Security Specification

## Data Invariants
1. Public customers can read `products` and `categories` to browse the online textile catalogue, but can NEVER create, update, or delete any document.
2. Only verified authenticated admins (the bootstrapped owner `rmgrohith610@gmail.com` with `email_verified == true` or users explicitly registered in `/admins/{uid}`) can write to `products`, `categories`, or `admins`.
3. Every `Product` document must enforce strict key allowlists (`hasAll` + `hasOnly`), bounded string lengths, non-negative finite `price` (`>= 0 && <= 10000000`), safe `imageDataUrl` prefix (`data:image/` or `https://` or `/src/assets/`), `updatedBy == request.auth.uid`, immutable `createdAt`, and server-enforced `request.time` timestamps.
4. Every `Category` document must enforce strict key allowlists, bounded `name` and `slug`, numeric `sortOrder`, immutable `createdAt`, and server-enforced `request.time` timestamps.
5. `admins` documents contain PII (`email`) and are never publicly readable; only admins (or the user reading their own `/admins/{uid}` doc) may `get` them, and only admins may `list` or mutate them.
6. Document IDs on all single-document operations must match `^[a-zA-Z0-9_\-]+$` with length <= 128.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated product creation (`request.auth == null`) -> PERMISSION_DENIED.
2. Non-admin authenticated user creating a product -> PERMISSION_DENIED.
3. Unverified email matching admin address (`email_verified == false`) attempting write -> PERMISSION_DENIED.
4. Shadow field injection on product create (`extraField: "hack"`) -> PERMISSION_DENIED.
5. Negative price (`price: -500`) on product create/update -> PERMISSION_DENIED.
6. Oversized image/description payload (`description.size() > 1000` or `imageDataUrl.size() > 750000`) -> PERMISSION_DENIED.
7. Unsafe `javascript:` URL in `imageDataUrl` -> PERMISSION_DENIED.
8. Client-spoofed `createdAt` or `updatedAt` timestamp not equal to `request.time` -> PERMISSION_DENIED.
9. Mutating `createdAt` during product update -> PERMISSION_DENIED.
10. Spoofed `updatedBy` UID (`updatedBy != request.auth.uid`) -> PERMISSION_DENIED.
11. Malformed document ID (`../../etc/passwd` or 200-char ID) -> PERMISSION_DENIED.
12. Non-admin reading `/admins` collection (`list` or `get` another user's admin doc) -> PERMISSION_DENIED.
