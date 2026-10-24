import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { homes } from './content'
import { createInitialState, transition } from './machine'
import { scoreGame } from './scoring'

describe('integración de los veinte hogares', () => {
  it('conserva el arte aprobado y hace jugables las escenas adicionales', () => {
    expect(homes).toHaveLength(20)
    expect(homes.map((home) => home.id)).toEqual(
      Array.from({ length: 20 }, (_, index) => `H${String(index + 1).padStart(2, '0')}`),
    )

    for (const [index, home] of homes.entries()) {
      expect(home.questions).toHaveLength(3)
      expect(home.profileName).toBeTruthy()
      expect(home.profile).toBeTruthy()
      expect(home.reveal).toBeTruthy()
      expect(existsSync(resolve('public', home.imageSrc.replace(/^\/+/, '')))).toBe(true)
      if (index < 5) {
        expect(home.imageSrc).toBe(`/assets/${home.id.toLowerCase()}/home.jpg`)
        expect(home.revealPortrait?.src).toMatch(/^\/assets\/h0[1-5]\/character-reveal\.(png|jpg)$/)
      } else {
        expect(home.imageSrc).toBe(`/homes/${home.id.toLowerCase()}.svg`)
        expect(home.revealPortrait).toBeUndefined()
      }
    }
  })

  it('permite completar sesenta respuestas y obtener 120 puntos', () => {
    let state = createInitialState()
    for (const [index, home] of homes.entries()) {
      expect(state.homeIndex).toBe(index)
      for (const question of home.questions) {
        const exact = question.options.find((option) => option.points === 2)
        expect(exact).toBeDefined()
        state = transition(state, { type: 'RESPONDER', optionId: exact!.id }, homes)
      }
      expect(state.phase).toBe('revelacion')
      state = transition(state, { type: index === homes.length - 1 ? 'VER_RESULTADO' : 'SIGUIENTE' }, homes)
    }
    expect(state.phase).toBe('resultado')
    expect(Object.keys(state.answers)).toHaveLength(60)
    expect(scoreGame(homes, state.answers)).toBe(120)
  })
})
