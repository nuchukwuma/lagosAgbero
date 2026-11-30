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

function GameCard({ label, blurb, best, icon = 'star', onPlay }) {
  return (
    <button className="btn games-btn" onClick={onPlay}>
      <span className="games-picture"><Icon name={icon} size={32} /></span>
      <span className="games-copy">
        <strong>{label}</strong>
        {blurb && <small>{blurb}</small>}
        {best && <em className="games-best">Best: {best}</em>}
      </span>
    </button>
  )
}

export default function GamesScreen({ onBack }) {
  const playGame = useGameStore((s) => s.playGame)
  const [level, setLevel] = useState(0.1)
  const dev = devToolsOn()
  const play = (mode, label, params = {}) => playGame({ mode, label, params: { ...params, level, recreational: true } })
  const arcadeBest = (id) => (bestScore(id) ? String(bestScore(id)) : null)
  return (
    <div className="screen games-screen">
      <h2>Games</h2>
      <p className="muted">Just play: no story, no saves. Every game gets a little harder the more you play it.</p>
      <div className="games-level" role="radiogroup" aria-label="Difficulty">
        <span>Difficulty</span>
        {LEVELS.map(([name, v]) => (
          <button key={name} className={`chip ${Math.abs(level - v) < 0.01 ? 'on' : ''}`} onClick={() => setLevel(v)} aria-pressed={Math.abs(level - v) < 0.01}>
            {name}
          </button>
        ))}
      </div>
      {dev && (
        <label className="games-level">
          Story point (dev) <input type="range" min="0" max="1" step="0.05" value={level} onChange={(e) => setLevel(Number(e.target.value))} /> <strong>{Math.round(level * 100)}%</strong>
        </label>
      )}
      <div className="games-groups">
        <section className="games-group">
          <h3>Action</h3>
          {ACTION.map((g) => (
            <GameCard key={g.id} label={g.label} blurb={g.blurb} icon={g.icon} best={g.best ? g.best() : arcadeBest(g.id)} onPlay={() => play(g.mode, g.label, g.params())} />
          ))}
        </section>
        <section className="games-group">
          <h3>Board &amp; card</h3>
          {BOARD.map((g) => (
            <GameCard key={g.id} label={g.label} blurb={g.blurb} icon={g.icon} best={arcadeBest(g.id)} onPlay={() => play(g.id, g.label)} />
          ))}
        </section>
        <section className="games-group">
          <h3>Arcade</h3>
          {ARCADE.map((g) => (
            <GameCard key={g.id} label={g.label} blurb={g.blurb} icon={g.icon} best={arcadeBest(g.id)} onPlay={() => play(g.id, g.label)} />
          ))}
        </section>
        {dev && (
          <section className="games-group">
            <h3>Story events (dev)</h3>
            {STORY_EVENTS.map((c) => (
              <GameCard key={c.label} label={c.label} onPlay={() => play(c.mode, c.label, c.params)} />
            ))}
          </section>
        )}
      </div>
      <button className="btn" onClick={onBack}>
        Back
      </button>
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
