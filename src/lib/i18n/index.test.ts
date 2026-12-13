import { describe, expect, it } from 'vitest'
import { t } from './index'

describe('t', () => {
  it('vrátí překlad podle klíče', () => {
    expect(t('meta.title')).toBe('Garaway')
  })
})
