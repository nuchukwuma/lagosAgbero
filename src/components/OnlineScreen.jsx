import { useEffect, useState } from 'react'
import { SKIN_TONES } from '../game/characters/look.js'
import { useGameStore } from '../game/store/gameStore.js'
import { useOnline, connect, disconnect, serverUrl } from '../game/online/net.js'
import { MAPS } from '../game/online/catalog.js'
import { useRoomIntent, setRoomIntent } from '../game/online/invite.js'
import MenuHeader from './MenuHeader.jsx'
import CharacterPreview from './CharacterPreview.jsx'

// Lagos Online: the open world shared with other players. Pick a name and a
// look (no account: this device remembers you), connect, and you're on the
// street at Iyana-Wahala.

const NAME_KEY = 'naijavice.onlineName'
const LOOK_KEY = 'naijavice.onlineLook'
const SHIRTS = ['#d8d2c4', '#c0392b', '#2c5aa0', '#2f8f5b', '#e0b400', '#8e44ad', '#1a1a1a']
const OUTFITS = [
  ['mini_male_f', 'T-shirt'],
  ['mini_male_e', 'Overalls'],
  ['mini_soldier', 'Beanie'],
  ['mini_raider', 'Ponytail'],
  ['mini_male_a', 'Glasses'],
  ['mini_female_a', 'Blouse'],
  ['mini_female_f', 'Dress'],
]

function remembered(key, fallback) {
  try {
    const v = window.localStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch {
    return fallback
  }
}
function remember(key, v) {
  try {
    window.localStorage.setItem(key, JSON.stringify(v))
  } catch {
    // storage blocked: fine
  }
}

export default function OnlineScreen({ onBack, onNavigate }) {
  const status = useOnline((s) => s.status)
  const error = useOnline((s) => s.error)
  const me = useOnline((s) => s.me)
  const [name, setName] = useState(() => remembered(NAME_KEY, ''))
  const saved = remembered(LOOK_KEY, {})
  const [skin, setSkin] = useState(saved.skin || SKIN_TONES[2])
  const [shirt, setShirt] = useState(saved.shirt || SHIRTS[1])
  const [body, setBody] = useState(saved.body || OUTFITS[0][0])
  const [going, setGoing] = useState(false)
  const [nameError, setNameError] = useState(null)
  // a private room: made here, or joined with a code (from the landing page or an invite link)
  const intent = useRoomIntent((s) => s.intent)
  const [codeInput, setCodeInput] = useState(intent?.code || '')
  const [roomMode, setRoomMode] = useState(() => (intent?.create ? 'create' : intent?.code ? 'join' : 'public'))
  const clean = name.trim().slice(0, 16)
  const look = { trousers: '#2c3e50', shoes: '#1e1e1e', accessories: [], body, skin, shirt }

  // connected and the server knows us: onto the street
  const lobby = useOnline((s) => s.lobby)
  const missing = useOnline((s) => s.lobbyMissing)
  const [roomError, setRoomError] = useState(null)
  useEffect(() => {
    if (intent?.create) setRoomMode('create')
    if (intent?.code) {
      setRoomMode('join')
      setCodeInput(intent.code)
    }
  }, [intent])
  useEffect(() => {
    if (!going || status !== 'online' || !me) return
    // a room was asked for: wait until we're in it (or hear that the code is wrong)
    if (intent && !lobby) {
      if (missing) {
        setGoing(false)
        setRoomError(`No room ${missing} is open. Check the code with your friend, or open a new room.`)
        disconnect()
      }
      return
    }
    setGoing(false)
    setRoomIntent(null)
    useGameStore.getState().startOnline({ name: me.name, look: { ...look, ...(me.look || {}) } })
  }, [going, status, me, lobby, missing]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="screen online-screen menu-screen">
      <MenuHeader active="online" onNavigate={onNavigate} />
      <main className="online-layout">
        <aside className="online-preview-panel">
          <div className="online-preview-art">
            <CharacterPreview look={look} className="hero-preview" />
          </div>
          <p className="menu-kicker">Your street look</p>
          <strong>{clean || 'New arrival'}</strong>
          <small>Customize your player before joining.</small>
        </aside>
        <section className="online-form-panel">
          <p className="menu-kicker">Lagos Online</p>
          <h1>{roomMode === 'create' ? 'Open a private room' : roomMode === 'join' ? 'Join a room' : 'Enter the street'}</h1>
          <p className="online-intro">
            Explore {Object.values(MAPS).map((map) => map.name).join(', ')} with other players. Meet up, join a group, and take quests. All money is game money.
          </p>
          <div className="room-pick" role="group" aria-label="Choose where to play">
            <button
              type="button"
              className={`room-mode-btn ${roomMode === 'public' ? 'on' : ''}`}
              aria-pressed={roomMode === 'public'}
              onClick={() => {
                setRoomMode('public')
                setRoomIntent(null)
                setRoomError(null)
              }}
            >
              <strong>Public street</strong>
              <small>Meet players in the open world</small>
            </button>
            <button
              type="button"
              className={`room-mode-btn ${roomMode === 'create' ? 'on' : ''}`}
              aria-pressed={roomMode === 'create'}
              onClick={() => {
                setRoomMode('create')
                setRoomIntent({ create: true })
                setRoomError(null)
              }}
            >
              <strong>New private room</strong>
              <small>Start a street for your friends</small>
            </button>
            <div className={`room-mode-btn room-join-mode ${roomMode === 'join' ? 'on' : ''}`}>
              <label htmlFor="online-room-code">
                <strong>Join with a code</strong>
                <small>Enter your friend's room code</small>
              </label>
              <input
                id="online-room-code"
                value={codeInput}
                maxLength={4}
                placeholder="CODE"
                aria-label="Room code"
                aria-invalid={roomMode === 'join' && codeInput.length !== 4}
                onFocus={() => setRoomMode('join')}
                onChange={(e) => {
                  const value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4)
                  setCodeInput(value)
                  setRoomMode('join')
                  setRoomError(null)
                  setRoomIntent(value.length === 4 ? { code: value } : null)
                }}
              />
            </div>
          </div>
          <form
            className="menu online-menu"
            onSubmit={(e) => {
              e.preventDefault()
              if (clean.length < 2) {
                setNameError('Enter a street name with at least 2 characters.')
                return
              }
              if (roomMode === 'join' && codeInput.length !== 4) {
                setRoomError('Enter the 4-letter room code before joining.')
                return
              }
              const room = roomMode === 'public' ? null : roomMode === 'create' ? { create: true } : { code: codeInput }
              setNameError(null)
              remember(NAME_KEY, clean)
              remember(LOOK_KEY, { skin, shirt, body })
              setRoomError(null)
              setGoing(true)
              connect({ name: clean, look, room })
            }}
          >
            <label className="menu-field-label" htmlFor="online-player-name">Your street name</label>
            <input
              id="online-player-name"
              className="text-input"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (e.target.value.trim().length >= 2) setNameError(null)
              }}
              placeholder="Choose a name"
              maxLength={16}
              autoFocus
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? 'online-name-error' : undefined}
            />
            {nameError && <p id="online-name-error" className="warn" role="alert">{nameError}</p>}
            <div className="online-customization">
              <div className="swatch-row" role="radiogroup" aria-label="Skin tone">
                <span>Skin</span>
                {SKIN_TONES.map((color) => (
                  <button type="button" key={color} className={`swatch ${skin === color ? 'on' : ''}`} style={{ background: color }} onClick={() => setSkin(color)} aria-label={`Skin tone ${color}`} aria-pressed={skin === color} />
                ))}
              </div>
              <div className="swatch-row" role="radiogroup" aria-label="Outfit">
                <span>Outfit</span>
                {OUTFITS.map(([id, label]) => (
                  <button type="button" key={id} className={`chip ${body === id ? 'on' : ''}`} onClick={() => setBody(id)} aria-pressed={body === id}>
                    {label}
                  </button>
                ))}
              </div>
              <div className="swatch-row" role="radiogroup" aria-label="Shirt colour">
                <span>Shirt</span>
                {SHIRTS.map((color) => (
                  <button type="button" key={color} className={`swatch ${shirt === color ? 'on' : ''}`} style={{ background: color }} onClick={() => setShirt(color)} aria-label={`Shirt ${color}`} aria-pressed={shirt === color} />
                ))}
              </div>
            </div>
            <button className="btn btn-primary btn-lux btn-room" type="submit" disabled={going && status === 'connecting'}>
              {going && status === 'connecting' ? 'Connecting…' : roomMode === 'create' ? 'Create private room' : roomMode === 'join' ? 'Join private room' : 'Go online'}
            </button>
            {roomError && <p className="warn" role="alert">{roomError}</p>}
            {status === 'error' && (
              <>
                <p className="warn" role="alert">
                  {error} <small>({serverUrl()})</small>
                </p>
                <p className="muted">
                  Lagos Online needs a separate WebSocket server. For local play, run <code>npm run server</code> and <code>npm run dev</code> in two terminals. A published app needs a hosted <code>wss://</code> server.
                </p>
              </>
            )}
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                setGoing(false)
                disconnect()
                onBack()
              }}
            >
              Back home
            </button>
          </form>
        </section>
      </main>
    </div>
  )
}
