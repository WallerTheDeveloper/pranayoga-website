'use client'

import { useRowLabel } from '@payloadcms/ui'

import { priceLineLabel, type PriceLineData } from './priceLineText'

/** Row label for `price-groups.blocks` (admin only). */
export function PriceLineLabel() {
  const { data, rowNumber } = useRowLabel<PriceLineData>()
  return <span>{priceLineLabel(data, rowNumber)}</span>
}
