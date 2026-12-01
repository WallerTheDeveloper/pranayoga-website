import {
  APIError,
  type CollectionBeforeOperationHook,
  type GlobalBeforeOperationHook,
  type PayloadRequest,
} from 'payload'

import { isAdminUser } from './index'

/**
 * Restoring an old version writes every field of that version, including the fields the editor
 * can't change (for globals Payload even skips field access and hooks). So on documents where she
 * may change only some fields, only admins restore versions.
 */

export const RESTORE_FOR_ADMINS_MESSAGE =
  'Ältere Versionen kann nur der Administrator wiederherstellen. Bitte ändern Sie die Werte direkt.'

function assertMayRestore(
  operation: string,
  req: PayloadRequest,
  overrideAccess: boolean | undefined,
): void {
  if (operation !== 'restoreVersion' || overrideAccess === true || isAdminUser(req.user)) return
  throw new APIError(RESTORE_FOR_ADMINS_MESSAGE, 403, undefined, true)
}

export const restoreForAdminsOnly: CollectionBeforeOperationHook = ({
  args,
  operation,
  overrideAccess,
  req,
}) => {
  assertMayRestore(operation, req, overrideAccess)
  return args
}

export const globalRestoreForAdminsOnly: GlobalBeforeOperationHook = ({
  args,
  operation,
  overrideAccess,
  req,
}) => {
  assertMayRestore(operation, req, overrideAccess)
  return args
}
