import { useEffect, useRef, useState } from 'react'
import { contact, mobileNav, navCta, primaryNav } from '../data/site.js'
import { useCurrentPath } from '../routeContext.js'

// Menu, the logo in the middle, one action. The header is clear while a film or
// a page's opening picture is under it, and black once that has scrolled away.
// Menu opens the whole site map full screen, on every size of screen.
const same = (href, path) => (href?.replace(/\/+$/, '') || '/') === path

function Links({ items, path }) {
  return (
    <ul>
      {items.map(([label, href]) => (
        <li key={href}>
          <a href={href} aria-current={same(href, path) ? 'page' : undefined}>
            {label}
          </a>
        </li>
      ))}
    </ul>
  )
}

export default function StudioHeader() {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  const opener = useRef(null)
  const menu = useRef(null)
  const path = useCurrentPath()

  useEffect(() => {
    const opening = document.querySelector('[data-films], [data-open]')
    if (!opening) setSolid(true)
    if (!opening || !('IntersectionObserver' in window)) return undefined
    const strip = new IntersectionObserver(([entry]) => setSolid(!entry.isIntersecting), { rootMargin: '-140px 0px 0px 0px' })
    strip.observe(opening)
    return () => strip.disconnect()
  }, [path])

  // While the menu is up, everything it covers is out of reach for keyboards and
  // screen readers. Focus starts on the first link and goes back to Menu.
  useEffect(() => {
    if (!open) return undefined
    const from = opener.current
    const behind = [...document.querySelectorAll('.skip-link, .sh-row, main, .site-footer')]
    behind.forEach((node) => node.setAttribute('inert', ''))
    document.body.classList.add('menu-open')
    const frame = requestAnimationFrame(() => [...menu.current.querySelectorAll('nav a')].find((link) => link.offsetParent)?.focus())
    const onKey = (event) => event.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKey)
      document.body.classList.remove('menu-open')
      behind.forEach((node) => node.removeAttribute('inert'))
      from?.focus({ preventScroll: true })
    }
  }, [open])

  const grouped = primaryNav.filter((item) => item.children)
  return (
    <header className={`sh ${solid ? 'is-solid' : ''}`} aria-label="Primary" data-place="header">
      <div className="sh-row">
        <button ref={opener} className="sh-menu" type="button" aria-expanded={open} aria-controls="studio-menu" onClick={() => setOpen(true)}>
          <span aria-hidden="true" />
          Menu
        </button>
        <a className="sh-logo" href="/" aria-label="Wavefront Studio home">
          <img src="/wave-logo-white.webp" alt="Wavefront Studio" width="480" height="150" />
        </a>
        <div className="sh-end">
          <a className="sh-act is-wide is-number" href={contact.phoneHref}>
            {contact.phone}
          </a>
          <a className="sh-act is-wide" href={navCta.href} data-cta={navCta.label}>
            Growth Audit
          </a>
          <a className="sh-act is-phone" href={contact.phoneHref}>
            Call us
          </a>
        </div>
      </div>

      <div id="studio-menu" className={`sm ${open ? 'is-open' : ''}`} ref={menu} inert={open ? undefined : true}>
        <button className="sh-menu sm-close" type="button" onClick={() => setOpen(false)}>
          <span aria-hidden="true" />
          Close
        </button>
        <nav className="sm-wide" aria-label="Main menu">
          {grouped.map((item) => (
            <div key={item.label}>
              <p className="sm-name">{item.href ? <a href={item.href}>{item.label}</a> : item.label}</p>
              <Links items={item.children} path={path} />
              {item.secondary ? (
                <>
                  <p className="sm-sub">{item.secondary.title}</p>
                  <Links items={item.secondary.links} path={path} />
                </>
              ) : null}
            </div>
          ))}
        </nav>
        <nav className="sm-tall" aria-label="Main menu">
          <Links items={mobileNav} path={path} />
        </nav>
        <div className="sm-foot">
          <a className="kinetic-button light" href={navCta.href} data-cta={navCta.label}>
            <span>{navCta.label}</span>
          </a>
          <p>
            <a href="/contact/">Contact</a>
            <a href={contact.phoneHref}>{contact.phone}</a>
            <a href={contact.emailHref}>{contact.email}</a>
          </p>
        </div>
      </div>
    </header>
  )
}
