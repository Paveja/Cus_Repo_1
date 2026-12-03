import { describe, expect, it } from 'vitest'
import { products } from './data/products'

describe('catalog', () => {
  it('contains a broad personalized collection with valid pricing', () => {
    expect(products.length).toBeGreaterThanOrEqual(15)
    expect(products.every((product) => product.price > 0 && product.personalization.length > 0)).toBe(true)
  })
})
