import type { User } from '@/payload-types'

import { findOne, report, warn, type StepContext } from './context'

/**
 * Last step: the client's account becomes an editor (courses, prices, images, Yogaausbildung).
 * Her email comes from the environment; the admin running the script is never demoted.
 */
export async function makeClientEditor(
  ctx: StepContext,
  clientEmail: string | undefined,
  adminEmail: string,
): Promise<void> {
  if (!clientEmail) {
    warn(ctx, 'CONTENT_CLIENT_EMAIL is not set: the client account keeps its role')
    return
  }
  // Payload stores account emails in lower case.
  const email = clientEmail.trim().toLowerCase()
  if (email === adminEmail.trim().toLowerCase()) {
    throw new Error('CONTENT_CLIENT_EMAIL is the admin account running this script')
  }
  const user = await findOne<User>(ctx, 'users', 'email', email)
  if (!user) {
    warn(ctx, 'no account with CONTENT_CLIENT_EMAIL on this site: role not changed')
    return
  }
  // Never change the role of an account the query didn't match exactly.
  if (user.email.toLowerCase() !== email) {
    throw new Error(`The account search returned user ${user.id}, not CONTENT_CLIENT_EMAIL`)
  }
  const changes =
    user.role === 'editor'
      ? []
      : [{ path: 'role', before: user.role ?? undefined, after: 'editor' }]
  if (report(ctx, `client account (user ${user.id})`, changes) && !ctx.dryRun) {
    await ctx.client.send('PATCH', `/api/users/${user.id}`, { role: 'editor' })
  }
}
