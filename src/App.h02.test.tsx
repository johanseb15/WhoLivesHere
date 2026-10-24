// @vitest-environment jsdom
import { it, expect } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import App from './App'

it('H02 shows home first and character only after reveal', async () => {
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: /empezar a jugar/i }))

  const scene = () => document.querySelector('.scene img')
  const h02Character = () => document.querySelector('img[src$="/assets/h02/character-reveal.jpg"]')

  for (let i = 0; i < 3; i++) {
    const choice = document.querySelectorAll('.option')[0]
    expect(choice).not.toBeNull()
    fireEvent.click(choice!)
    if (i < 2) await waitFor(() => expect(screen.getByText(`Pregunta ${i + 2} de 3`)).toBeTruthy())
    else await waitFor(() => expect(document.querySelector('.score-card')).not.toBeNull())
  }

  const nextFromH01 = document.querySelector('.primary-button')
  expect(nextFromH01).not.toBeNull()
  fireEvent.click(nextFromH01!)

  expect(scene()?.getAttribute('src')).toContain('/assets/h02/home.jpg')
  expect(h02Character()).toBeNull()

  for (let i = 0; i < 3; i++) {
    const choice = document.querySelectorAll('.option')[0]
    expect(choice).not.toBeNull()
    fireEvent.click(choice!)
    if (i < 2) await waitFor(() => expect(screen.getByText(`Pregunta ${i + 2} de 3`)).toBeTruthy())
    if (i < 2) expect(h02Character()).toBeNull()
  }

  await waitFor(() => expect(h02Character()).not.toBeNull())
})
