// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import RevealPortrait from './RevealPortrait'

afterEach(cleanup)

it('muestra la escena existente cuando el personaje no tiene retrato aprobado', () => {
  render(<RevealPortrait fallback={{ src: '/homes/h06.svg', alt: 'Observatorio de Alma' }} />)
  expect(screen.getByRole('img', { name: 'Observatorio de Alma' }).getAttribute('src')).toBe('/homes/h06.svg')
})
