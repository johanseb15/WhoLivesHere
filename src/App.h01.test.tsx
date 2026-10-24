// @vitest-environment jsdom
import { it, expect } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import App from './App'

it('H01 shows home first and character only after reveal', async () => {
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: /empezar a jugar/i }))

  const scene = document.querySelector('.scene img')
  expect(scene?.getAttribute('src')).toContain('/assets/h01/home.jpg')

  const character = () =>
    document.querySelector('img[src$="/assets/h01/character-reveal.png"]')

  expect(character()).toBeNull()

  for (let i = 0; i < 3; i++) {
    const choice = document.querySelector<HTMLButtonElement>('.option')
    expect(choice).not.toBeNull()
    fireEvent.click(choice!)
    if (i < 2) await waitFor(() => expect(screen.getByText(`Pregunta ${i + 2} de 3`)).toBeTruthy())
    if (i < 2) expect(character()).toBeNull()
  }
  await waitFor(() => expect(character()).not.toBeNull())
})
