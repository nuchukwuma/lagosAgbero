import { useState } from 'react'
import { useGameStore } from '../game/store/gameStore.js'

// Games: the games on their own, for fun (no story): the endless runner, the
// platformer, street fights, the dance battle, the danfo drive, the board and
// card games and the arcade games, at Easy, Normal or Hard. Story events
// (bluffs, exams, the fee run and so on) stay in the stories. Each game runs
// in the sandbox street, comes back here when it's done, and keeps your best
// score; practice makes each one a little harder.
import { bestScore, fightRecord } from '../game/systems/records.js'
import { bestDistance } from '../game/modes/runner/runnerStore.js'
import Icon from './Icon.jsx'

const LEVELS = [
  ['Easy', 0.1],
  ['Normal', 0.45],
  ['Hard', 0.85],
]
const CATEGORIES = [
  ['all', 'All games'],
  ['action', 'Action'],
  ['board', 'Board & card'],
  ['arcade', 'Arcade'],
  ['story', 'Story events'],
]

// street-fight opponents for a quick fight (no story characters' big moments)
const FIGHTERS = ['kpakpa', 'scatter', 'thug', 'passenger', 'angryDriver', 'conductor', 'giggles', 'spike', 'taskForce']
const pick = (list) => list[Math.floor(Math.random() * list.length)]

const ACTION = [
  { id: 'runner', mode: 'runner', label: 'Endless Runner', blurb: 'Run from the Task Force as far as you can', icon: 'run', params: () => ({ chaser: 'taskForce', endless: true, difficulty: 1 }), best: () => (bestDistance() ? `${bestDistance()} m` : null) },
  { id: 'escape', mode: 'escape', label: 'Rooftop Escape', blurb: 'Platformer: jump, roll, fight, get away', icon: 'dodge', params: () => ({ metres: 700, difficulty: 1, to: 'the Motor Park' }) },
  { id: 'fight', mode: 'fight', label: 'Street Fight', blurb: 'A new opponent every time', icon: 'fist', params: () => ({ opponent: pick(FIGHTERS), difficulty: 1 }), best: () => (fightRecord().won ? `${fightRecord().won} won` : null) },
  { id: 'dance', mode: 'dance', label: 'Dance Battle', blurb: 'Hit the arrows on the beat', icon: 'music', params: () => ({ name: pick(['Sweet Mother', 'DJ Jollof', 'Shaku Queen', 'Azonto Kid']), prize: 5000 }) },
  { id: 'wireSprint', mode: 'wireSprint', label: 'Beat-the-Bet Wire Sprint', blurb: '3D race across Wuse: three drops before the bet closes', icon: 'wheel', params: () => ({}) },
  { id: 'turfBrawl', mode: 'turfBrawl', label: 'Turf Flag Brawl', blurb: '3D: three flags on a creek yard; shove their crew into the water', icon: 'shield', params: () => ({ seed: Math.floor(Math.random() * 1000) }) },
  { id: 'creekRun', mode: 'creekRun', label: 'Creek Skiff Run', blurb: '3D: a speedboat down the Port Harcourt creeks, rivals behind', icon: 'map', params: () => ({ seed: Math.floor(Math.random() * 1000) }) },
  { id: 'customsBreakout', mode: 'customsBreakout', label: 'Customs Checkpoint Breakout', blurb: '3D: a container truck through the customs lines', icon: 'bus', params: () => ({ seed: Math.floor(Math.random() * 1000) }) },
  { id: 'cartDash', mode: 'cartDash', label: 'Market Cart Dash', blurb: '3D: push the loaded cart through the market, keep the crates', icon: 'buy', params: () => ({ seed: Math.floor(Math.random() * 1000) }) },
  { id: 'convoyEscort', mode: 'convoyEscort', label: 'Convoy Escort', blurb: '3D: ram the blockers off the road before the convoy gets there', icon: 'bus', params: () => ({ seed: Math.floor(Math.random() * 1000) }) },
  { id: 'penthouseRaid', mode: 'penthouseRaid', label: 'Penthouse Raid', blurb: '3D: crack a Maitama safe past guards and cameras', icon: 'camera', params: () => ({}) },
  { id: 'warehouseHeist', mode: 'warehouseHeist', label: 'Warehouse Stock Heist', blurb: '3D: container aisles, night watchmen, the loading dock', icon: 'hand', params: () => ({}) },
  { id: 'examSneak', mode: 'examSneak', label: 'Exam-Hall Sneak', blurb: '3D: never move in an invigilator’s sightline', icon: 'map', params: () => ({}) },
  { id: 'droneDodge', mode: 'droneDodge', label: 'Estate Gate & Drone Dodge', blurb: '3D: into a Lekki estate past the gate, security and drones', icon: 'bolt', params: () => ({}) },
  { id: 'serverBreak', mode: 'serverBreak', label: 'Server-Room Breakers', blurb: '3D: breakers and drives before the lockdown', icon: 'bolt', params: () => ({}) },
  { id: 'hostelDash', mode: 'hostelDash', label: 'Midnight Hostel Dash', blurb: '3D: across campus to your bunk before roll call', icon: 'door', params: () => ({}) },
  { id: 'paperRelay', mode: 'paperRelay', label: 'Paper-Drop Relay', blurb: '3D: three sealed packets, three drop zones, one bell', icon: 'people', params: () => ({}) },
  { id: 'shrineHeist', mode: 'shrineHeist', label: 'Steal Untouched', blurb: '3D stealth: take a rival shrine’s regalia, unseen', icon: 'star', params: () => ({}) },
  { id: 'raidEscape', mode: 'raidEscape', label: 'EFCC Raid Escape', blurb: '3D: grab the drive, the laptop and the cash, out the back', icon: 'run', params: () => ({}) },
  { id: 'sneak3d', mode: 'sneak', label: 'Back Gate', blurb: '3D stealth: out of campus before dawn', icon: 'door', params: () => ({}) },
  { id: 'drive', mode: 'drive', label: 'Danfo Drive', blurb: 'Load passengers, mind the fuel and the checkpoint', icon: 'bus', params: () => ({ length: 1600, stops: 3, fuel: 60, checkpoints: 1, slogan: 'NO TELLING' }) },
]
const BOARD = [
  { id: 'draughts', label: 'Draughts', blurb: 'International rules, 10×10', icon: 'map' },
  { id: 'ayo', label: 'Ayò', blurb: 'Sow, capture twos and threes', icon: 'people' },
  { id: 'whot', label: 'Whot!', blurb: 'Match shape or number', icon: 'star' },
]
const ARCADE = [
  { id: 'traffic', label: 'Go-Slow', blurb: 'Weave through Lagos traffic.', icon: 'bus' },
  { id: 'change', label: 'Exact Change', blurb: 'Give each passenger the right change.', icon: 'naira' },
  { id: 'palmClimb', label: 'Palm Climb', blurb: 'Climb high and dodge the falling coconuts.', icon: 'up' },
  { id: 'fakeParts', label: 'Original or Fake?', blurb: 'Spot the genuine spare parts.', icon: 'wheel' },
  { id: 'akara', label: 'Akara Fry', blurb: 'Fry and serve akara before the queue grows.', icon: 'buy' },
  { id: 'penalty', label: 'Penalty Shoot-out', blurb: 'Read the keeper and score.', icon: 'star' },
  { id: 'posters', label: 'Poster War', blurb: 'Put up your posters before the rival does.', icon: 'map' },
  { id: 'ballots', label: 'Count the Votes', blurb: 'Count every ballot carefully.', icon: 'people' },
  { id: 'riceQueue', label: 'Rice Day', blurb: 'Keep the food queue moving.', icon: 'hand' },
  { id: 'pepperSoup', label: 'Pepper Soup Kitchen', blurb: 'Cook each bowl to order.', icon: 'buy' },
  { id: 'barRush', label: 'Bar Rush', blurb: 'Serve the bar before the customers leave.', icon: 'fuel' },
]

// developers can still try the story events on their own
const STORY_EVENTS = [
  { mode: 'chase', label: 'Chase a defaulter', params: { target: 'biodun', difficulty: 1 } },
  { mode: 'feeCollection', label: 'Fee run', params: { spot: 'frontStop', duration: 60, vehicles: 8 } },
  { mode: 'conductor', label: 'Conductor (Oshodi)', params: { route: 'oshodi' } },
  { mode: 'begging', label: 'Begging run', params: { count: 6 } },
  { mode: 'rally', label: 'Rally crowd', params: { job: 'crowd' } },
  { mode: 'bluff', label: 'Bluff: live on Wahala FM', params: { scenario: 'pressFirst' } },
  { mode: 'exam', label: 'Exam: GST 101', params: { bank: 'gst101', count: 5, seconds: 16 } },
  { mode: 'haggle', label: 'Haggle: drinks', params: { goods: 'drinks', customers: 6 } },
  { mode: 'initiation', label: 'Initiation questions', params: { questions: ['knocks', 'money', 'hyena', 'form', 'boss'], seconds: 12 } },
]

function GameCard({ label, blurb, best, icon = 'star', category, onPlay }) {
  return (
    <button className={`game-card category-${category}`} onClick={onPlay} aria-label={`Play ${label}`}>
      <span className="game-card-main">
        <span className={`game-card-icon badge-${category}`} aria-hidden="true"><Icon name={icon} size={25} /></span>
        <span className="game-card-copy">
          <strong>{label}</strong>
          {blurb && <small>{blurb}</small>}
        </span>
      </span>
      <span className="game-card-footer">
        <span className="game-card-tags">
          <span className="game-category-tag">{category === 'board' ? 'Board & card' : category === 'story' ? 'Story event · dev' : category}</span>
          {best && <span className="games-best">Best: {best}</span>}
        </span>
        <span className="game-play-chip">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7 4.5v15l12-7.5z" />
          </svg>
          PLAY
        </span>
      </span>
    </button>
  )
}

export default function GamesScreen({ onBack }) {
  const playGame = useGameStore((s) => s.playGame)
  const [level, setLevel] = useState(0.1)
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const dev = devToolsOn()
  const play = (mode, label, params = {}) => playGame({ mode, label, params: { ...params, level, recreational: true } })
  const arcadeBest = (id) => (bestScore(id) ? String(bestScore(id)) : null)
  const games = [
    ...ACTION.map((game) => ({
      ...game,
      category: 'action',
      best: game.best ? game.best() : arcadeBest(game.id),
      onPlay: () => play(game.mode, game.label, game.params()),
    })),
    ...BOARD.map((game) => ({
      ...game,
      category: 'board',
      best: arcadeBest(game.id),
      onPlay: () => play(game.id, game.label),
    })),
    ...ARCADE.map((game) => ({
      ...game,
      category: 'arcade',
      best: arcadeBest(game.id),
      onPlay: () => play(game.id, game.label),
    })),
    ...(dev ? STORY_EVENTS.map((event) => ({
      id: event.mode,
      label: event.label,
      blurb: '',
      icon: 'star',
      category: 'story',
      best: null,
      onPlay: () => play(event.mode, event.label, event.params),
    })) : []),
  ]
  const categories = CATEGORIES.filter(([id]) => id !== 'story' || dev)
  const filteredGames = games.filter((game) => {
    const matchesCategory = category === 'all' || game.category === category
    const categoryLabel = categories.find(([id]) => id === game.category)?.[1] || ''
    const searchText = `${game.label} ${game.blurb} ${categoryLabel}`.toLowerCase()
    return matchesCategory && (!query.trim() || searchText.includes(query.trim().toLowerCase()))
  })
  const records = games.filter((game) => game.best).length
  return (
    <div className="screen games-screen arcade-screen">
      <header className="arcade-topbar">
        <div className="arcade-brand-group">
          <button className="arcade-home-btn" onClick={onBack} aria-label="Back to home">
            <span aria-hidden="true">←</span> Home
          </button>
          <div className="arcade-page-title">
            <span className="arcade-eyebrow">SeeGbese</span>
            <h1>Play Arcade</h1>
          </div>
        </div>
        <div className="arcade-header-actions">
          <label className="arcade-search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 5 5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a mini-game..."
              aria-label="Find a mini-game"
            />
            {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search">×</button>}
          </label>
          <div className="arcade-records" title="Games with a personal best">
            <span aria-hidden="true">★</span> {records} {records === 1 ? 'record' : 'records'}
          </div>
        </div>
      </header>
      <main className="arcade-main">
        <div className="arcade-intro">
          <p>Pick a game and hit the streets. No story to finish—just play, practice, and beat your best.</p>
          <div className="games-level arcade-level" role="radiogroup" aria-label="Difficulty">
            <span>Difficulty</span>
            {LEVELS.map(([name, value]) => (
              <button key={name} className={`chip ${Math.abs(level - value) < 0.01 ? 'on' : ''}`} onClick={() => setLevel(value)} aria-pressed={Math.abs(level - value) < 0.01}>
                {name}
              </button>
            ))}
          </div>
          {dev && (
            <label className="games-level arcade-dev-level">
              Story point (dev) <input type="range" min="0" max="1" step="0.05" value={level} onChange={(event) => setLevel(Number(event.target.value))} /> <strong>{Math.round(level * 100)}%</strong>
            </label>
          )}
        </div>
        <nav className="arcade-tabs" aria-label="Game categories">
          {categories.map(([id, label]) => {
            const count = id === 'all' ? games.length : games.filter((game) => game.category === id).length
            return (
              <button key={id} type="button" className={`arcade-tab ${category === id ? 'active' : ''}`} aria-pressed={category === id} onClick={() => setCategory(id)}>
                {label} <span>{count}</span>
              </button>
            )
          })}
        </nav>
        {filteredGames.length ? (
          <section className="games-grid" aria-label="Available games" aria-live="polite">
            {filteredGames.map((game) => (
              <GameCard
                key={`${game.category}-${game.id}`}
                label={game.label}
                blurb={game.blurb}
                best={game.best}
                icon={game.icon}
                category={game.category}
                onPlay={game.onPlay}
              />
            ))}
          </section>
        ) : (
          <section className="arcade-empty" aria-live="polite">
            <h2>No games found</h2>
            <p>Try a different search or show the full arcade.</p>
            <button type="button" className="arcade-reset" onClick={() => { setQuery(''); setCategory('all') }}>Show all games</button>
          </section>
        )}
        <button className="arcade-bottom-home" onClick={onBack}>← Back to Home</button>
      </main>
    </div>
  )
}

/** Developer tools show in dev builds, or in any build opened once with ?dev in the address. */
export function devToolsOn() {
  if (import.meta.env.DEV) return true
  try {
    if (new URLSearchParams(window.location.search).has('dev')) window.localStorage.setItem('naijavice.dev', '1')
    return window.localStorage.getItem('naijavice.dev') === '1'
  } catch {
    return false
  }
}
