import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { PriceLineLabel } from '@/components/admin/PriceLineLabel'
import { priceLineLabel } from '@/components/admin/priceLineText'
import { RoleProvider, roleOfUser } from '@/components/admin/RoleProvider'

const ui = vi.hoisted(() => ({ useAuth: vi.fn(), useRowLabel: vi.fn() }))
vi.mock('@payloadcms/ui', () => ui)

describe('price line label', () => {
  it('joins name and unit', () => {
    expect(priceLineLabel({ name: '1× pro Woche', unit: 'pro Monat' })).toBe(
      '1× pro Woche · pro Monat',
    )
    expect(priceLineLabel({ name: ' Probestunde ', unit: '' })).toBe('Probestunde')
  })

  it('falls back to the row number', () => {
    expect(priceLineLabel(null, 2)).toBe('Block 3')
    expect(priceLineLabel({ name: null, unit: null })).toBe('Block 1')
  })

  it('renders the row data of the array field', () => {
    ui.useRowLabel.mockReturnValue({ data: { name: '2× pro Woche', unit: 'pro Monat' } })
    render(<PriceLineLabel />)
    expect(screen.getByText('2× pro Woche · pro Monat')).toBeInTheDocument()
  })
})

describe('role provider', () => {
  beforeEach(() => {
    document.documentElement.removeAttribute('data-role')
  })

  afterEach(() => {
    document.documentElement.removeAttribute('data-role')
  })

  it('names the role of a user', () => {
    expect(roleOfUser(null)).toBeNull()
    expect(roleOfUser({ role: 'admin' })).toBe('admin')
    expect(roleOfUser({ role: 'editor' })).toBe('editor')
    expect(roleOfUser({})).toBe('editor')
  })

  it('puts the role on <html> and removes it on logout', () => {
    ui.useAuth.mockReturnValue({ user: { id: 2, role: 'editor' } })
    const { rerender } = render(
      <RoleProvider>
        <p>Admin</p>
      </RoleProvider>,
    )
    expect(screen.getByText('Admin')).toBeInTheDocument()
    expect(document.documentElement.dataset.role).toBe('editor')

    ui.useAuth.mockReturnValue({ user: null })
    rerender(
      <RoleProvider>
        <p>Admin</p>
      </RoleProvider>,
    )
    expect(document.documentElement.hasAttribute('data-role')).toBe(false)
  })
})
