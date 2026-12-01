import type { Access, Condition, FieldAccess, PayloadRequest, Where } from 'payload'

/**
 * Access helpers. Two roles (docs/PLAN.md "Access & permissions"): `admin` (us, everything) and
 * `editor` (the client: courses, price amounts, some teacher-training fields, media). Anonymous
 * visitors read published content only. Collections and globals use these instead of inline logic.
 */

export const ROLES = ['admin', 'editor'] as const
export type Role = (typeof ROLES)[number]

export function hasUser(req: Pick<PayloadRequest, 'user'>): boolean {
  return Boolean(req.user)
}

/** A user without a known role counts as an editor: least privilege. */
export function isAdminUser(user: unknown): boolean {
  return typeof user === 'object' && user !== null && (user as { role?: unknown }).role === 'admin'
}

/** Editor or admin. */
export const isLoggedIn: Access = ({ req }) => hasUser(req)

export const isAdmin: Access = ({ req }) => hasUser(req) && isAdminUser(req.user)

/** Admins see every user; an editor sees only herself. */
export const isAdminOrSelf: Access = ({ req }) => {
  if (!req.user) return false
  if (isAdminUser(req.user)) return true
  return { id: { equals: req.user.id } }
}

export const publishedOnly: Where = { _status: { equals: 'published' } }

/** Logged-in users see drafts; everyone else gets published documents only. */
export const publishedOrLoggedIn: Access = ({ req }) => (hasUser(req) ? true : publishedOnly)

export const anyone: Access = () => true

export const nobody: Access = () => false

/** Field-level lock, e.g. course slugs after creation. */
export const nobodyField: FieldAccess = () => false

/** Field-level: only admins may set the value. Payload keeps the stored value for everyone else. */
export const isAdminField: FieldAccess = ({ req }) => hasUser(req) && isAdminUser(req.user)

/**
 * `admin.condition`: removes a field from the editor's form, so she never sees a field she can't
 * change (nothing greyed out). Without a user (seed, scripts, Local API) the field counts as shown,
 * so server-side validation still runs.
 */
export const hideFromEditor: Condition = (_data, _siblingData, { user }) =>
  !user || isAdminUser(user)

/** `admin.hidden` for collections and globals the editor never sees (nav and admin routes). */
export function hiddenFromEditor({ user }: { user: unknown }): boolean {
  return !isAdminUser(user)
}
