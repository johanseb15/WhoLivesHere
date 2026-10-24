// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import App from './App'

afterEach(cleanup)

function selectOption() {
  const option = document.querySelector<HTMLButtonElement>('.option')
  expect(option).not.toBeNull()
  fireEvent.click(option!)
}

async function reachHome(previousHomes: number) {
  for (let i = 0; i < previousHomes; i++) {
    for (let q = 0; q < 3; q++) {
      selectOption()
      if (q < 2) await waitFor(() => expect(screen.getByText(`Pregunta ${q + 2} de 3`)).toBeTruthy())
      else await waitFor(() => expect(document.querySelector('.score-card')).not.toBeNull())
    }
    const next = document.querySelector<HTMLButtonElement>('.primary-button')
    expect(next).not.toBeNull()
    fireEvent.click(next!)
  }
}

async function verifyHome(previousHomes: number, image: string, characterImage: string) {
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: /empezar a jugar/i }))
  await reachHome(previousHomes)
  const scene = document.querySelector('.scene img')
  expect(scene?.getAttribute('src')).toContain(image)
  const character = () => document.querySelector(`img[src$="${characterImage}"]`)
  expect(character()).toBeNull()
  for (let q = 0; q < 3; q++) {
    selectOption()
    if (q < 2) await waitFor(() => expect(screen.getByText(`Pregunta ${q + 2} de 3`)).toBeTruthy())
    if (q < 2) expect(character()).toBeNull()
  }
  await waitFor(() => expect(character()).not.toBeNull())
}

it('H03 home is shown while character remains concealed until reveal', async () => {
  await verifyHome(2, '/assets/h03/home.jpg', '/assets/h03/character-reveal.png')
})

it('H04 home is shown while character remains concealed until reveal', async () => {
  await verifyHome(3, '/assets/h04/home.jpg', '/assets/h04/character-reveal.jpg')
})
