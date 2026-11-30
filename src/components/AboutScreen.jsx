import { SupportBlock } from './menu/MockCheckout.jsx'

export default function AboutScreen({ onBack }) {
  return (
    <div className="screen about-screen">
      <h2>About</h2>
      <div className="about-card">
        <h3>Add NaijaVice to your phone</h3>
        <p>Open the game website in your browser first. It works best when added from a secure connection (https).</p>
        <h4>iPhone or iPad</h4>
        <ol>
          <li>Open the game in Safari. (Other iPhone browsers may not offer this option.)</li>
          <li>Tap the Share button — the square with an arrow pointing up.</li>
          <li>Scroll the share sheet and tap <strong>Add to Home Screen</strong>.</li>
          <li>Choose a name if you like, then tap <strong>Add</strong>. Open the new icon to play.</li>
        </ol>
        <h4>Android</h4>
        <ol>
          <li>Open the game in Chrome.</li>
          <li>Tap the three-dot menu in the top corner.</li>
          <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>, then confirm.</li>
          <li>Open the new icon from your home screen or app list.</li>
        </ol>
        <p className="muted">If you do not see the install option, update the browser and reload the game website.</p>
        <h3>This is satire</h3>
        <p>
          NaijaVice is a satire about hustling in Nigeria across stories set in
          Lagos, Abuja, Port Harcourt, Onitsha and university campuses. Every
          person, politician, party, cult, brand, agency and
          drink in this game is made up. Any resemblance to real people or organisations is a coincidence, or
          Lagos being Lagos.
        </p>
        <p>
          The game does not celebrate extortion, violence or cultism. It laughs at the system that makes them
          feel like the only way, and it lets you choose another way.
        </p>
        <h3>Credits</h3>
        <p>City, vehicles and props: Kenney (kenney.nl), CC0.</p>
        <p>People, the bus, trees, bushes and rocks: Quaternius (quaternius.com), CC0.</p>
        <p>Animations: Mixamo (Adobe) and Quaternius.</p>
        <p>Driving handling ideas: Sketchbook by swift502 (MIT licence).</p>
      </div>
      <SupportBlock />
      <button className="btn" onClick={onBack}>
        Back
      </button>
    </div>
  )
}
