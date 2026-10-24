// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

afterEach(cleanup)

it('Design 007 conserva las respuestas por teclado y permite revisar la escena en revelación', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.click(screen.getByRole('button', { name: /empezar a jugar/i }))

  expect(screen.getByRole('group', { name: 'Opciones' }).querySelectorAll('button')).toHaveLength(3)
  expect(screen.queryByRole('button', { name: 'Revisar escena ampliada' })).toBeNull()
  expect(screen.queryByRole('img', { name: /retrato .* vera/i })).toBeNull()

  for (let question = 0; question < 3; question += 1) {
    const firstOption = within(screen.getByRole('group', { name: 'Opciones' })).getAllByRole('button')[0]
    firstOption.focus()
    await user.keyboard('{Enter}')
    if (question < 2) await screen.findByText(`Pregunta ${question + 2} de 3`)
    else await screen.findByRole('status', { name: /puntuación de la ronda/i })
  }

  expect(screen.getByRole('img', { name: /retrato .* vera/i })).toBeTruthy()
  const toggle = screen.getByRole('button', { name: 'Revisar escena ampliada' })
  expect(toggle.getAttribute('aria-expanded')).toBe('false')
  expect(document.querySelector('.primary-scene.scene-expanded')).toBeNull()

  toggle.focus()
  await user.keyboard('{Enter}')
  const expanded = screen.getByRole('button', { name: 'Ocultar escena ampliada' })
  expect(expanded.getAttribute('aria-expanded')).toBe('true')
  expect(document.querySelector('.primary-scene.scene-expanded .scene img')).not.toBeNull()
  expect(screen.getByRole('status', { name: /puntuación de la ronda/i })).toBeTruthy()
  expect(document.querySelector('.answer-review')).not.toBeNull()

  expanded.focus()
  await user.keyboard(' ')
  expect(screen.getByRole('button', { name: 'Revisar escena ampliada' }).getAttribute('aria-expanded')).toBe('false')
  await user.click(screen.getByRole('button', { name: 'Siguiente hogar' }))
  expect(screen.getByText('Hogar 2 de 20')).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Revisar escena ampliada' })).toBeNull()
}, 10_000)
