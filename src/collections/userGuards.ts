import {
  APIError,
  ValidationError,
  type CollectionBeforeChangeHook,
  type CollectionBeforeDeleteHook,
  type PayloadRequest,
  type Where,
} from 'payload'

import { isAdminUser } from '@/access'

/**
 * Guards on the users collection: there is always at least one admin, so nobody gets locked out
 * (docs/PLAN.md "Phase 5").
 */

const LAST_USER_MESSAGE =
  'Der letzte Benutzer kann nicht gelöscht werden. Legen Sie zuerst einen weiteren an.'
const LAST_ADMIN_DELETE_MESSAGE =
  'Der letzte Administrator kann nicht gelöscht werden. Machen Sie zuerst einen anderen Benutzer zum Administrator.'
const LAST_ADMIN_DEMOTE_MESSAGE =
  'Der letzte Administrator behält seine Rolle. Machen Sie zuerst einen anderen Benutzer zum Administrator.'

const ADMINS: Where = { role: { equals: 'admin' } }

async function countUsers(req: PayloadRequest, where?: Where): Promise<number> {
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    where,
    req,
    overrideAccess: true,
  })
  return totalDocs
}

/** The very first account (create-first-user, first seed) is always an admin. */
export const firstUserIsAdmin: CollectionBeforeChangeHook = async ({ data, operation, req }) => {
  if (operation !== 'create') return data
  if ((await countUsers(req)) > 0) return data
  return { ...data, role: 'admin' }
}

/** The last admin can't be switched to another role. */
export const preventDemotingLastAdmin: CollectionBeforeChangeHook = async ({
  data,
  operation,
  originalDoc,
  req,
}) => {
  if (operation !== 'update' || !isAdminUser(originalDoc)) return data
  if (data.role === undefined || data.role === 'admin') return data
  if ((await countUsers(req, ADMINS)) > 1) return data
  throw new ValidationError({
    collection: 'users',
    errors: [{ path: 'role', message: LAST_ADMIN_DEMOTE_MESSAGE }],
    req,
  })
}

/** Neither the last user nor the last admin can be deleted. */
export const preventDeletingLastUser: CollectionBeforeDeleteHook = async ({ id, req }) => {
  if ((await countUsers(req)) <= 1) {
    throw new APIError(LAST_USER_MESSAGE, 400, undefined, true)
  }
  const target = await req.payload.findByID({
    collection: 'users',
    id,
    depth: 0,
    req,
    overrideAccess: true,
    disableErrors: true,
  })
  if (isAdminUser(target) && (await countUsers(req, ADMINS)) <= 1) {
    throw new APIError(LAST_ADMIN_DELETE_MESSAGE, 400, undefined, true)
  }
}
