import type { Condition, Field } from 'payload'

import { hideFromEditor, isAdminField } from '@/access'

/**
 * The hide-and-lock pattern (docs/PLAN.md "Access & permissions"): only admins may set the field,
 * and the editor's form doesn't show it at all. Read access is untouched, so the site and Live
 * Preview still get the value, and Payload keeps the stored value when an editor saves.
 *
 * Layout fields (row, collapsible) have no value of their own: the row is hidden and each child
 * is locked. Don't use it where a field hook computes the value (e.g. the course slug): field
 * access runs after `beforeValidate` hooks and would discard the hook's result.
 */
export function adminOnly<T extends Field>(field: T): T {
  const original = field.admin?.condition
  const condition: Condition = original
    ? (data, siblingData, context) =>
        hideFromEditor(data, siblingData, context) && original(data, siblingData, context)
    : hideFromEditor
  const admin = { ...field.admin, condition }

  if ('name' in field && field.name) {
    const access = 'access' in field ? field.access : undefined
    return {
      ...field,
      access: { ...access, create: isAdminField, update: isAdminField },
      admin,
    }
  }
  if (field.type === 'row' || field.type === 'collapsible') {
    return { ...field, admin, fields: field.fields.map((child) => adminOnly(child)) }
  }
  return { ...field, admin }
}
