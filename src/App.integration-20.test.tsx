// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { homes } from './game/content'

afterEach(cleanup)

it('recorre los veinte hogares desde la portada hasta el resultado', async () => {
  const user = userEvent.setup()
  render(<App />)

  expect(screen.getByRole('heading', { name: /20 hogares,?\s*20 misterios/i })).toBeTruthy()
  expect(screen.getByText(/60 preguntas/)).toBeTruthy()
  await user.click(screen.getByRole('button', { name: /empezar a jugar/i }))

  for (const [index, home] of homes.entries()) {
    expect(screen.getByText(`Hogar ${index + 1} de 20`)).toBeTruthy()
    const progress = screen.getByRole('progressbar', { name: 'Progreso de hogares' })
    expect(progress.getAttribute('aria-valuenow')).toBe(String(index + 1))
    expect(progress.getAttribute('aria-valuemax')).toBe('20')

    for (const question of home.questions) {
      await screen.findByRole('heading', { name: question.prompt })
      const exact = question.options.find((option) => option.points === 2)!
      await user.click(screen.getByRole('button', { name: exact.label }))
    }
    const reveal = await screen.findByRole('region', { name: `Perfil de ${home.profileName}` })
    expect(within(reveal).getByRole('heading', { name: home.profileName })).toBeTruthy()
    if (index >= 5) {
      expect(within(reveal).getByRole('img', { name: home.imageAlt })).toBeTruthy()
    }
    await user.click(screen.getByRole('button', {
      name: index === homes.length - 1 ? /ver resultado final/i : /siguiente hogar/i,
    }))
  }

  expect(screen.getByRole('heading', { name: 'Resultado final' })).toBeTruthy()
  const score = screen.getByRole('progressbar', { name: 'Puntaje total de la partida' })
  expect(score.getAttribute('aria-valuenow')).toBe('120')
  expect(score.getAttribute('aria-valuemax')).toBe('120')
  expect(screen.getAllByRole('listitem').filter((item) => item.classList.contains('completed-home'))).toHaveLength(20)
}, 30_000)
