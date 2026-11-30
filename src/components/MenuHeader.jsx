const SCREENS = [
  ['title', 'Home'],
  ['newGame', 'Stories'],
  ['online', 'Enter street'],
]

export default function MenuHeader({ active, onNavigate, trailing }) {
  return (
    <header className="menu-topbar">
      <button className="menu-brand" type="button" onClick={() => onNavigate('title')} aria-label="NaijaVice home">
        NAIJA<span>VICE</span>
      </button>
      <nav className="menu-nav" aria-label="Main menu">
        {SCREENS.map(([screen, label]) => (
          <button
            key={screen}
            className={`menu-nav-btn ${active === screen ? 'active' : ''}`}
            type="button"
            aria-current={active === screen ? 'page' : undefined}
            onClick={() => onNavigate(screen)}
          >
            {label}
          </button>
        ))}
      </nav>
      {trailing && <div className="menu-trailing">{trailing}</div>}
    </header>
  )
}
