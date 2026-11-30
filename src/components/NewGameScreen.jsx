import { useState } from 'react'
import { SKIN_TONES, LEGACY_BODIES } from '../game/characters/look.js'
import { CAMPAIGNS, isPublicCampaign } from '../game/narrative/campaigns.js'
import { endingsFound } from '../game/store/saveSystem.js'
import { storyCtx } from '../game/narrative/storyData.js'
import { ASSET_ROOT } from '../assets/assetManifest.js'
import MenuHeader from './MenuHeader.jsx'
import CharacterPreview from './CharacterPreview.jsx'

// Pick your name and a first look. The street gives you "JJC" until you earn
// a real nickname. Full customisation (outfits, accessories) comes later.

const SHIRTS = ['#d8d2c4', '#c0392b', '#2c5aa0', '#2f8f5b', '#e0b400', '#1a1a1a']
const OUTFITS = [
  ['mini_male_f', 'T-shirt'],
  ['mini_male_e', 'Overalls'],
  ['mini_soldier', 'Beanie'],
  ['mini_raider', 'Ponytail'],
  ['mini_male_a', 'Glasses'],
]

// Step 1: pick a story. Each campaign is its own branching story.
function StorySelect({ onPick, onBack, onNavigate }) {
  const found = new Set(endingsFound())
  return (
    <div className="screen new-game-screen story-select">
      <MenuHeader active="newGame" onNavigate={onNavigate} />
      <header className="story-page-heading">
        <div>
          <p className="menu-kicker">Stories</p>
          <h1>Choose a story</h1>
          <p>Select a storyline and step into its world.</p>
        </div>
        <button className="btn btn-ghost" onClick={onBack}>
          ← Home
        </button>
      </header>
      <div className="story-cards">
        {CAMPAIGNS.map((c) => {
          const endings = Object.entries(storyCtx.endings).filter(([k, e]) => !k.startsWith('_') && (e.campaign || 'areaBoy') === c.id)
          return (
            <button key={c.id} className={`story-card ${c.comingSoon ? 'is-coming' : ''}`} onClick={() => onPick(c)} disabled={c.comingSoon} style={c.art ? { '--art': `url(${ASSET_ROOT}/${c.art})` } : undefined}>
              <strong>{c.title}</strong>
              <span>{c.tagline}</span>
              {c.comingSoon ? <small className="coming-label">Coming soon</small> : <small>
                {endings.length} endings · found {endings.filter(([k]) => found.has(k)).length}
              </small>}
            </button>
          )
        })}
      </div>
      <p className="footnote">Every choice is remembered. Different choices open different scenes and endings.</p>
    </div>
  )
}

// the landing page's archetype cards open a story straight at its hero screen
let preset = null
export const presetStory = (id) => (preset = isPublicCampaign(id) ? id : null)

export default function NewGameScreen({ onStart, onBack, onNavigate }) {
  const [campaign, setCampaign] = useState(() => {
    const c = preset && CAMPAIGNS.find((x) => x.id === preset)
    preset = null
    return c && isPublicCampaign(c.id) ? c : null
  })
  if (!campaign) return <StorySelect onPick={setCampaign} onBack={onBack} onNavigate={onNavigate} />
  return <HeroScreen key={campaign.id} campaign={campaign} onStart={onStart} onBack={() => setCampaign(null)} onNavigate={onNavigate} />
}

// Step 2: the hero's name and look.
function HeroScreen({ campaign, onStart, onBack, onNavigate }) {
  const hero = campaign.hero || {}
  const [name, setName] = useState(hero.name || '')
  // each story dresses its hero its own way (campaigns.json hero.outfits / shirts / style)
  const outfits = hero.outfits || OUTFITS.map(([id, label]) => [id, label, {}])
  const shirts = hero.shirts || SHIRTS
  const [skin, setSkin] = useState(hero.look?.skin || SKIN_TONES[2])
  const [shirt, setShirt] = useState(hero.look?.shirt || shirts[0])
  const [body, setBody] = useState(LEGACY_BODIES[hero.look?.body] || hero.look?.body || outfits[0][0])
  const clean = name.trim().slice(0, 20)
  const areaBoy = campaign.id === 'areaBoy'
  const extra = outfits.find(([id]) => id === body)?.[2] || {}
  const look = { trousers: '#2c3e50', shoes: '#1e1e1e', ...(hero.look || {}), accessories: [], ...extra, body, skin, shirt }

  return (
    <div className="screen new-game-screen hero-screen menu-screen">
      <MenuHeader active="newGame" onNavigate={onNavigate} />
      <div className="hero-layout">
        <div className="hero-preview-panel">
          <CharacterPreview look={look} className="hero-preview" />
          <strong>{clean || hero.name || 'Your player'}</strong>
          <small>{campaign.title}</small>
        </div>
        <div className="hero-form">
          <p className="menu-kicker">{campaign.title}</p>
          <h1>{areaBoy ? 'Who you be?' : `You are ${hero.name}`}</h1>
          <p className="muted">
            {areaBoy ? (
              <>
                Your government name. The street go call you <strong>"JJC"</strong> until you earn your own name.
              </>
            ) : (
              campaign.tagline
            )}
            {hero.styleNote && <span className="hero-style"> {hero.styleNote}</span>}
          </p>
          <form
            className="menu"
            onSubmit={(e) => {
              e.preventDefault()
              if (clean) onStart({ name: clean, nickname: hero.nickname || 'JJC', campaign: campaign.id, look })
            }}
          >
            <label className="menu-field-label" htmlFor="story-player-name">Your name</label>
            <input
              id="story-player-name"
              className="text-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={hero.placeholder || 'Your name'}
              maxLength={20}
              autoFocus
            />
            <div className="swatch-row" role="radiogroup" aria-label="Skin tone">
              <span>Skin</span>
              {SKIN_TONES.map((c) => (
                <button type="button" key={c} className={`swatch ${skin === c ? 'on' : ''}`} style={{ background: c }} onClick={() => setSkin(c)} aria-label={`Skin tone ${c}`} aria-pressed={skin === c} />
              ))}
            </div>
            <div className="swatch-row" role="radiogroup" aria-label="Outfit">
              <span>Outfit</span>
              {outfits.map(([id, label]) => (
                <button type="button" key={id} className={`chip ${body === id ? 'on' : ''}`} onClick={() => setBody(id)} aria-pressed={body === id}>
                  {label}
                </button>
              ))}
            </div>
            <div className="swatch-row" role="radiogroup" aria-label="Shirt colour">
              <span>Shirt</span>
              {shirts.map((c) => (
                <button type="button" key={c} className={`swatch ${shirt === c ? 'on' : ''}`} style={{ background: c }} onClick={() => setShirt(c)} aria-label={`Shirt ${c}`} aria-pressed={shirt === c} />
              ))}
            </div>
            <div className="hero-form-actions">
              <button className="btn btn-primary btn-lux" type="submit" disabled={!clean}>
                Start story
              </button>
              <button className="btn btn-ghost" type="button" onClick={onBack}>
                Choose another story
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
