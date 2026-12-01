'use client'

import { useAuth } from '@payloadcms/ui'
import { useEffect, type ReactNode } from 'react'

import { isAdminUser, type Role } from '@/access'

interface RoleProviderProps {
  children?: ReactNode
}

export function roleOfUser(user: unknown): Role | null {
  if (!user) return null
  return isAdminUser(user) ? 'admin' : 'editor'
}

/**
 * Puts the logged-in user's role on `<html data-role="…">`, so the admin CSS (custom.scss) can hide
 * controls the editor may not use, e.g. adding or moving price lines (docs/PLAN.md "Phase 5").
 * The server enforces the same rules; this only keeps her from seeing them.
 */
export function RoleProvider({ children }: RoleProviderProps) {
  const { user } = useAuth()
  const role = roleOfUser(user)
  useEffect(() => {
    const root = document.documentElement
    if (role) root.setAttribute('data-role', role)
    else root.removeAttribute('data-role')
  }, [role])
  return <>{children}</>
}
