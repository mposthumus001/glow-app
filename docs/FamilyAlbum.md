> **January 2027 update**  Migration 0023 supersedes the member read policies in 0021. Run the historical 0021 verification before 0023 only. Members read the album through shared_album_page. Photo delivery requires verified membership on each request. Use the disposable lifecycle test after all migrations. Previously downloaded files cannot be recalled.

# Glow Family Album — Sharing and access

Owners can share individual Moments from Baby and stop sharing from either screen. Members can browse the album and leave it. Both Family and Moments flags are required for sharing. No additional database migration is required beyond 0022.

**Companion:** `docs/Moments.md`, `docs/Family.md` (earlier spec; this doc reflects implemented schema)

---

## 1. Purpose

**Family Album** is an invited sharing group for explicitly selected Moments. It is separate from the signup **household** (`public.families`), which continues to scope babies, baby events, and milestones.

Critical principle:

> **Joining a shared family never exposes existing private Moments. Sharing is explicit per Moment via `shared_family_moments`.**

---

## 2. Terminology

| Term | Database | Meaning |
|------|----------|---------|
| **Household** | `public.families` | Created at signup; scopes babies and tracking |
| **Shared family** | `shared_families` | Optional invite-based album group |
| **Owner** | `shared_families.owner_parent_id` + active `shared_family_members.role = owner` | Creates group, invites, shares/unshares |
| **Member** | `shared_family_members.role = member` | Views explicitly shared Moments only |

`parents.id = auth.uid()` throughout.

---

## 3. Schema summary

### `shared_families`

| Column | Notes |
|--------|-------|
| `owner_parent_id` | FK → `parents.id` |
| `name` | 1–80 trimmed chars |
| `status` | `active` \| `archived` |
| `archived_at` | Set when archived |

### `shared_family_members`

| Column | Notes |
|--------|-------|
| `role` | `owner` \| `member` |
| `status` | `active` \| `removed` \| `left` |
| `removed_at` | Set on remove/leave |

Unique active membership: `(shared_family_id, parent_id)` where `status = 'active'`.

### `shared_family_invites`

| Column | Notes |
|--------|-------|
| `invited_email_normalized` | `lower(trim(email))` |
| `invite_token_hash` | SHA-256 hex (64 chars) — **raw token never stored** |
| `status` | `pending` \| `accepted` \| `revoked` \| `expired` |
| `expires_at` | Default **7 days** from creation |

### `shared_family_moments`

Explicit share link. `moments.visibility` stays `private`; access is granted through this table and RLS helpers only.

Unique active share: `(shared_family_id, moment_id)` where `removed_at is null`.

---

## 4. Roles (v1)

| Action | Owner | Member |
|--------|-------|--------|
| View shared family | ✅ | ✅ |
| Rename / archive group | ✅ | ❌ |
| Invite / revoke invites | ✅ | ❌ |
| Remove members | ✅ | ❌ |
| Share / unshare own Moments | ✅ | ❌ |
| View shared Moments | ✅ | ✅ |
| Leave group | ❌ (must archive) | ✅ |

Member contribution (sharing their own Moments into the group) is **deferred** — owner-only sharing in v1.

---

## 5. Invite token strategy

1. Owner calls `create_shared_family_invite(shared_family_id, email)`.
2. Server generates 32 random bytes → hex raw token (returned **once** in RPC response).
3. Server stores `invite_token_hash = SHA-256(raw_token)` only.
4. Email delivery (future UI) sends link: `/family/invite/[token]`.
5. Invitee authenticates; `accept_shared_family_invite(raw_token)` validates:
   - token hash match
   - status `pending`
   - not expired (`expires_at > now()`)
   - `auth.users.email` normalized matches `invited_email_normalized`
   - shared family still `active`
6. Accept is **atomic** and **idempotent** for the same parent.
7. Self-invite and already-active-member email rejected at invite creation.

Beta expiry: **7 days**.

---

## 6. Shared photo access

The `moments-private` bucket remains private. No broad Storage policies for shared-family members.

The same-origin image route at `/api/family/photo` performs these checks on every request.

1. Authenticate parent (`auth.uid()`).
2. Call `shared_family_can_access_moment_media(shared_family_id, moment_id, media_id)` — returns true only when:
   - caller is active member of active shared family
   - active `shared_family_moments` link exists
   - moment and media not soft-deleted
   - `processing_status = 'ready'`
   - media belongs to the moment
3. Read the media row using the viewer’s database client. Compare the recorded path with the expected processed thumbnail or display path before reading that single object with the server client. Serve WebP with private, no-store caching.
4. Members never receive permanent or bucket-listing access.

RLS on `moment_media` adds `moment_media_select_shared_family_member` for direct Supabase reads where needed; the shared gallery never receives a Storage URL. Removing a share or leaving an album blocks subsequent requests. Previously viewed or saved copies cannot be recalled.

---

## 7. RPC summary

| RPC | Caller | Purpose |
|-----|--------|---------|
| `create_shared_family(name)` | Authenticated | Create group + owner membership |
| `create_shared_family_invite(id, email)` | Owner | Pending invite + one-time raw token |
| `accept_shared_family_invite(token)` | Authenticated invitee | Atomic accept / idempotent retry |
| `revoke_shared_family_invite(invite_id)` | Owner | Revoke pending invite |
| `remove_shared_family_member(member_id)` | Owner | Mark member `removed` |
| `leave_shared_family(shared_family_id)` | Member | Mark self `left` |
| `share_private_moment(family_id, moment_id)` | Owner | Explicit share link |
| `unshare_private_moment(family_id, moment_id)` | Owner | Set `removed_at` |
| `archive_shared_family(shared_family_id)` | Owner | Archive group |
| `rename_shared_family(shared_family_id, name)` | Owner | Rename active group |

All user RPCs: `SECURITY DEFINER`, explicit `search_path`, `anon` revoked.

Direct INSERT on shared-family tables blocked by RLS (`with check (false)`); mutations go through RPCs or scoped UPDATE policies.

---

## 8. Routes

| Route | Purpose | Status |
|-------|---------|--------|
| `/family` | List shared families the parent belongs to | ✅ 9.4A |
| `/family/new` | Create a new shared family | ✅ 9.4A |
| `/family/[sharedFamilyId]` | Gallery, photo viewer, stop sharing, leave album | Implemented |
| `/family/invite/[token]` | Accept invitation landing | ✅ 9.4B |
| `/family/[sharedFamilyId]/members` | Members + pending invites (owner) | ✅ 9.4B |
| `/baby/[babyId]/moments/[momentId]` | Confirm sharing or stop sharing per album | Implemented |

Family Album nav entry is separate from Baby Moments (`/baby/[babyId]/moments`).

### Feature flag

```env
NEXT_PUBLIC_FAMILY_ALBUM_ENABLED=true
NEXT_PUBLIC_MOMENTS_ENABLED=true
```

- Defaults **off** when missing (must be exactly `"true"`).
- Hides Family from primary nav when off.
- `/family*` routes call `notFound()` when off.
- Documented in `.env.example`.

---

## 9. Privacy (v1)

- No public profiles or searchable directory
- Email invites only (no phone)
- No comments, reactions, bulk download, or notifications beyond invite delivery groundwork
- No automatic sharing; no whole-baby-album share
- No child profile / tracking access beyond metadata on explicitly shared Moments
- Processed images strip EXIF (existing Moments pipeline)

---

## 10. Verification

After applying migration `0021` in Supabase SQL editor:

```sql
-- Run contents of:
-- supabase/ops/shared-family-verify-0021.sql
```

Summary row should read **ALL PASS**.

Contract tests: `src/features/family/sharedFamilyContract.test.ts` (23 scenarios).

---

## 11. Production rollout order

1. Apply `supabase/migrations/0021_shared_family_album_foundation.sql`
2. Run `supabase/ops/shared-family-verify-0021.sql` — confirm ALL PASS
3. Regenerate Supabase types if your workflow requires it
4. Confirm 0022 and its invite verification pass. Run `npm run check` and `bash scripts/rehearse-database.sh`.
5. Test with two isolated accounts and a non-personal test image. Verify the owner can cancel, share, unshare and share again. Verify the member sees only the shared Moment and cannot load the image again after leaving. Check both role views and mobile layouts before release.
6. Verify the server-only Storage key belongs to the same project as the public client. Keep the private bucket private.

Do **not** modify `public.families` or existing private Moments during migration.

---

## 12. Unresolved decisions

1. Should household co-parents (`same families.id`) get implicit read access to each other's private Moments?
2. Email delivery provider for invites (Supabase Auth vs transactional provider)?
3. Maximum members per shared family?
4. Child name visibility on shared Moments for members?
5. Owner account deletion — transfer ownership vs auto-archive?
6. Future member-contributed Moments into a shared family?

See `docs/DECISIONS.md` Sprint 9.3 entry.
