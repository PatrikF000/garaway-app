'use client'

import { useState } from 'react'
import { ItemCard, type ItemCardProps } from '@/components/ui'

// Jen pro vzorník: drží stav výběru, aby šlo zaškrtnutí vyzkoušet.
export function DevItemCard(props: Omit<ItemCardProps, 'vKosiku' | 'onToggleKosik'>) {
  const [on, setOn] = useState(false)
  return <ItemCard {...props} vKosiku={on} onToggleKosik={() => setOn((v) => !v)} />
}
