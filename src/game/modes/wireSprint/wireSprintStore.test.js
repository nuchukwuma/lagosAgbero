import { afterEach, describe, expect, it, vi } from 'vitest'
import { TRACKS } from './wireSprintLogic.js'
import { useSprint } from './wireSprintStore.js'

afterEach(() => {
  useSprint.getState().reset()
  vi.restoreAllMocks()
})

describe('Wire Sprint track selection', () => {
  it('picks a random course on a new run and again on retry', () => {
    vi.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(0.5)

    useSprint.getState().start({})
    expect(useSprint.getState().params.track).toBe(TRACKS[0].id)

    useSprint.getState().retry()
    expect(useSprint.getState().params.track).toBe(TRACKS[1].id)
  })
})
