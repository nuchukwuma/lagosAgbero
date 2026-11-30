import { describe, it, expect } from 'vitest'
import { CAMPAIGNS, PUBLIC_CAMPAIGNS, isPublicCampaign } from './campaigns.js'
import { storyCtx } from './storyData.js'
import * as engine from './storyEngine.js'
import { useGameStore } from '../store/gameStore.js'

const addedCampaigns = ['abujaMirage', 'creekConfraternity', 'forbesTrap', 'ogaApprentice', 'sortOrCarryover']

function advanceToChoice(state) {
  for (let i = 0; i < 50; i++) {
    const view = engine.renderView(storyCtx, state)
    if (view.type === 'choice') return { state, view }
    if (view.type === 'ending' || view.type === 'finished') throw new Error('story ended before its next choice')
    state = engine.advance(storyCtx, state).state
  }
  throw new Error('story did not reach a choice')
}

describe('new story campaigns', () => {
  it('registers every requested campaign and connects it to a valid first chapter', () => {
    for (const id of addedCampaigns) {
      const campaign = CAMPAIGNS.find((c) => c.id === id)
      expect(campaign, id).toBeTruthy()
      expect(campaign.comingSoon).toBe(true)
      expect(isPublicCampaign(id)).toBe(false)
      expect(campaign.art, `${id} story artwork`).toBeTruthy()
      expect(storyCtx.chapters[campaign.firstChapter]?.campaign).toBe(id)
      expect(storyCtx.chapters[campaign.firstChapter]?.world).toBe(campaign.world)
    }
  })

  it('keeps only the five released stories publicly startable', () => {
    expect(PUBLIC_CAMPAIGNS).toHaveLength(5)
    expect(PUBLIC_CAMPAIGNS.every((campaign) => !addedCampaigns.includes(campaign.id))).toBe(true)
  })

  it('rejects coming-soon campaigns from the public new-game action', () => {
    useGameStore.getState().newGame({ name: 'Tester', campaign: addedCampaigns[0] })
    expect(useGameStore.getState().game).toBeNull()
    expect(useGameStore.getState().error).toBe('That story is coming soon.')
    useGameStore.setState({ error: null })
  })

  it('lets both opening approaches reach each of the chapter endings', () => {
    for (const id of addedCampaigns) {
      const campaign = CAMPAIGNS.find((c) => c.id === id)
      for (const openingChoice of [0, 1]) {
        let state = engine.newGameState({ name: 'Tester', campaign: id, stats: campaign.startStats })
        state = engine.startChapter(storyCtx, state, campaign.firstChapter).state
        let first = advanceToChoice(state)
        expect(first.view.options).toHaveLength(2)
        state = engine.choose(storyCtx, first.state, openingChoice).state
        const final = advanceToChoice(state)
        expect(final.view.options).toHaveLength(3)

        for (const option of final.view.options) {
          const ended = engine.choose(storyCtx, final.state, option.index).state
          const view = engine.renderView(storyCtx, ended)
          expect(view.type).toBe('ending')
          expect(storyCtx.endings[view.id].campaign).toBe(id)
        }
      }
    }
  })
})
