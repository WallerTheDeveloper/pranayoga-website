import type { CollectionConfig } from 'payload'

import { hasUser, hiddenFromEditor, isAdmin, isAdminOrSelf, ROLES, type Role } from '@/access'
import { adminOnly } from '@/fields/adminOnly'
import { ADMIN_GROUPS, label, type Label } from '@/fields/labels'
import { getServerEnv } from '@/lib/env'

import { firstUserIsAdmin, preventDeletingLastUser, preventDemotingLastAdmin } from './userGuards'

function isHttpsSite(): boolean {
  return new URL(getServerEnv().NEXT_PUBLIC_SERVER_URL).protocol === 'https:'
}

const ROLE_LABELS: Readonly<Record<Role, Label>> = {
  admin: label('Administration', 'Admin'),
  editor: label('Redaktion', 'Editor'),
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: label('Benutzer', 'User'),
    plural: label('Benutzer', 'Users'),
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    // Payload's default is not Secure: over HTTPS the session cookie must never go out over HTTP.
    cookies: {
      secure: isHttpsSite(),
      sameSite: 'Lax',
    },
  },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role'],
    group: ADMIN_GROUPS.technical,
    // The editor manages her own account through the Account view, not the users list.
    hidden: hiddenFromEditor,
    description: label(
      'Technisch: Zugänge zum Admin-Bereich.',
      'Technical: accounts for the admin panel.',
    ),
  },
  access: {
    read: isAdminOrSelf,
    create: isAdmin,
    update: isAdminOrSelf,
    delete: isAdmin,
    admin: ({ req }) => hasUser(req),
  },
  hooks: {
    beforeChange: [firstUserIsAdmin, preventDemotingLastAdmin],
    beforeDelete: [preventDeletingLastUser],
  },
  fields: [
    { name: 'name', type: 'text', label: label('Name', 'Name'), maxLength: 80 },
    adminOnly({
      name: 'role',
      type: 'select',
      label: label('Rolle', 'Role'),
      required: true,
      defaultValue: 'editor',
      options: ROLES.map((value) => ({ value, label: ROLE_LABELS[value] })),
      admin: {
        position: 'sidebar',
        description: label(
          'Redaktion: Kurse, Preise, Yogaausbildung und einzelne Seitenbilder; Bilder nur über die Bildfelder. Administration: alles.',
          'Editor: courses, prices, teacher training and some page images; images only through the image fields. Admin: everything.',
        ),
      },
    }),
  ],
}
