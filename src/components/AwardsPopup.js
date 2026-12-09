// Popup pattern adapted from iGEM Brno Czech Republic 2025
// https://2025.igem.wiki/brno-czech-republic/ (CC BY 4.0)

import React, { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { withPrefix } from "gatsby"
import PetamonParade from "./PetamonParade.js"
import TrophyIcon from "./TrophyIcon.js"
import styled, { keyframes } from "styled-components"

// Kept in sessionStorage: closing it holds for the rest of the visit (this
// tab), and every new visit opens with it again. Bump the version when the
// awards change. (v1 lived in localStorage and kept it shut for good.)
const STORAGE_KEY = "petabite-awards-dismissed-v2"

/**
 * Every link in the popup opens in a new tab, so the popup stays open here
 * (except "Email us": mailto opens the mail app, and a new tab would be left
 * blank).
 * `newTab` for outside links; WikiLink for the wiki's own pages (withPrefix
 * adds the /toronto path prefix on the iGEM deploy).
 */
const newTab = { target: "_blank", rel: "noopener noreferrer" }
const WikiLink = ({ to, ...rest }) => <a href={withPrefix(to)} {...newTab} {...rest} />
/** Sent on window to open the popup from anywhere (the nav's Awards button). */
const OPEN_EVENT = "petabite:open-awards"

/** Open the awards popup, whether or not it was dismissed before. */
export function openAwards() {
  window.dispatchEvent(new Event(OPEN_EVENT))
}
// How long each photo stays up before the carousel fades to the next one.
const SLIDE_MS = 5000


const AWARDS = [
  { icon: "🏆", label: "Top 10 Overgraduate Project"},
  { icon: "💻", label: "Best Model", href: "/dry-lab/overview/" },
  // 🏅, not 🥇: a gold medal is a tier every qualifying project reaches, not first place.
  { icon: "🏅", label: "Gold Medal: Excellence in Synthetic Biology"},
]

const NOMINATIONS = [
  { label: "Best Hardware", href: "/hardware/overview/" },
  { label: "Best Wiki", href: "/wiki/" },
  { label: "Best Entrepreneurship", href: "/entrepreneurship/" },
  { label: "Best Bioremediation Project", href: "/project/description/" },
]

const VIDEOS = [
  { label: "Watch our Promotional Video", href: "https://video.igem.org/w/ddWX3QzVYppuzVURsaWEGX" },
  { label: "Watch our Presentation Video", href: "https://video.igem.org/w/ipj2SLTMPEziGRQE5Wsqk2" },
]

const HERO_IMAGES = [
  { src: "https://static.igem.wiki/teams/6187/wiki/awards-popup/img-4315.avif", alt: "" },
  { src: "https://static.igem.wiki/teams/6187/wiki/awards-popup/carousel-pics/img-7325.avif", alt: "" },
  { src: "https://static.igem.wiki/teams/6187/wiki/awards-popup/carousel-pics/new-pics/new-new-pics-lol/25.webp", alt: "" },
  { src: "https://static.igem.wiki/teams/6187/wiki/awards-popup/carousel-pics/new-pics/igemawardwalk.webp", alt: "" },
  { src: "https://static.igem.wiki/teams/6187/wiki/awards-popup/carousel-pics/cachedmedia.avif", alt: "" },
  { src: "https://static.igem.wiki/teams/6187/wiki/awards-popup/carousel-pics/new-pics/new-new-pics-lol/tfc-comp-photo-1.webp", alt: "" },
  { src: "https://static.igem.wiki/teams/6187/wiki/awards-popup/carousel-pics/img-3813.avif", alt: "" },
  { src: "https://static.igem.wiki/teams/6187/wiki/awards-popup/carousel-pics/img-4316.avif", alt: "" },
  { src: "https://static.igem.wiki/teams/6187/wiki/awards-popup/carousel-pics/img-5445.avif", alt: "" },
  { src: "https://static.igem.wiki/teams/6187/wiki/awards-popup/carousel-pics/img-9279.avif", alt: "" },
  { src: "https://static.igem.wiki/teams/6187/wiki/awards-popup/carousel-pics/img-4317.avif", alt: "" },
  { src: "https://static.igem.wiki/teams/6187/wiki/awards-popup/carousel-pics/new-pics/new-new-pics-lol/websummit-img-4.webp", alt: " " },
]
// ───────────────────────────────────────────────────────────────────────────

const CONFETTI_COLORS = ["#af6086", "#e0b598", "#70a3a9", "#98ad98", "#e7ce9f", "#436a82"]

/** Falling paper, five seconds, then it clears itself. */
function runConfetti(canvas) {
  const ctx = canvas.getContext("2d")
  const dpr = window.devicePixelRatio || 1
  const resize = () => {
    canvas.width = canvas.clientWidth * dpr
    canvas.height = canvas.clientHeight * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  resize()

  const pieces = Array.from({ length: 140 }, () => ({
    x: Math.random() * canvas.clientWidth,
    y: -20 - Math.random() * canvas.clientHeight * 0.6,
    w: 6 + Math.random() * 6,
    h: 9 + Math.random() * 8,
    vx: -0.6 + Math.random() * 1.2,
    vy: 1.4 + Math.random() * 2.2,
    angle: Math.random() * Math.PI,
    spin: -0.12 + Math.random() * 0.24,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
  }))

  const start = performance.now()
  let raf

  const frame = (now) => {
    const elapsed = now - start
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
    ctx.globalAlpha = elapsed > 3500 ? Math.max(0, 1 - (elapsed - 3500) / 1500) : 1

    pieces.forEach((p) => {
      p.x += p.vx
      p.y += p.vy
      p.angle += p.spin
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.angle)
      ctx.fillStyle = p.color
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
      ctx.restore()
    })

    if (elapsed < 5000) raf = requestAnimationFrame(frame)
    else ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
  }

  raf = requestAnimationFrame(frame)
  window.addEventListener("resize", resize)
  return () => {
    cancelAnimationFrame(raf)
    window.removeEventListener("resize", resize)
  }
}

/**
 * Mounted once by the layout on every page. `autoOpen` (the home page only)
 * shows it once per visit; anywhere, openAwards() shows it on demand.
 */
const AwardsPopup = ({ autoOpen = false }) => {
  const [open, setOpen] = useState(false)
  const closeRef = useRef(null)
  const cardRef = useRef(null)
  const canvasRef = useRef(null)
  const [slide, setSlide] = useState(0)
  const [paused, setPaused] = useState(false)
  const total = HERO_IMAGES.length
  const go = (n) => setSlide((n + total) % total)

  useEffect(() => {
    const show = () => setOpen(true)
    window.addEventListener(OPEN_EVENT, show)
    return () => window.removeEventListener(OPEN_EVENT, show)
  }, [])

  // Decide after mount: sessionStorage does not exist while Gatsby builds.
  useEffect(() => {
    if (!autoOpen) return
    let dismissed = false
    try {
      dismissed = window.sessionStorage.getItem(STORAGE_KEY) === "1"
    } catch (err) {
      // Private browsing or blocked storage: show it, do not crash.
    }
    if (!dismissed) setOpen(true)
  }, [autoOpen])

  /** Remember it was seen, so it stays shut for the rest of this visit. */
  const markSeen = () => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1")
    } catch (err) {
      // Nothing to do; it will simply show again on the next home visit.
    }
  }

  const close = () => {
    setOpen(false)
    markSeen()
  }

  // Escape to close, keep Tab inside, lock the page behind, move focus in
  // and back out.
  useEffect(() => {
    if (!open) return undefined
    const opener = document.activeElement
    const root = document.documentElement
    const prevOverflow = root.style.overflow

    const onKey = (e) => {
      if (e.key === "Escape") {
        close()
        return
      }
      if (e.key !== "Tab" || !cardRef.current) return
      const card = cardRef.current
      const focusable = [...card.querySelectorAll("a[href], button:not([disabled])")].filter(
        (el) => el.getClientRects().length > 0,
      )
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const inside = card.contains(document.activeElement)
      if (e.shiftKey && (!inside || document.activeElement === first)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
        e.preventDefault()
        first.focus()
      }
    }

    root.style.overflow = "hidden"
    document.addEventListener("keydown", onKey)
    closeRef.current?.focus({ preventScroll: true })

    return () => {
      document.removeEventListener("keydown", onKey)
      root.style.overflow = prevOverflow
      opener?.focus?.({ preventScroll: true })
    }
  }, [open])

  // Confetti, unless the visitor has asked for less motion.
  useEffect(() => {
    if (!open || !canvasRef.current) return undefined
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return undefined
    }
    return runConfetti(canvasRef.current)
  }, [open])

  // Advance the photos on their own. The timer restarts on every change of
  // slide, so a click on an arrow or dot gives that photo its full time.
  // Hovering or focusing the carousel holds it; reduced motion turns it off.
  useEffect(() => {
    if (!open || paused || total < 2) return undefined
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return undefined
    }
    const timer = window.setTimeout(() => setSlide((s) => (s + 1) % total), SLIDE_MS)
    return () => window.clearTimeout(timer)
  }, [open, paused, slide, total])

  if (!open || typeof document === "undefined") return null

  return createPortal(
    <>
      <Backdrop onClick={close} aria-hidden="true" />
      <Confetti ref={canvasRef} aria-hidden="true" />
      <Card
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="awards-heading"
        onClick={(e) => {
          // Any link: it opens in a new tab and the popup stays, but it was seen.
          if (e.target.closest?.("a")) markSeen()
        }}
      >
        <CloseRail>
          <Close ref={closeRef} type="button" onClick={close} aria-label="Close">
            <span aria-hidden="true">✕</span>
          </Close>
        </CloseRail>

        <Logo>
          <TrophyIcon size="4.5rem" />
          <h2 id="awards-heading">PetaBite awards</h2>
        </Logo>

        <Subhead>Thank you for a fantastic cycle!</Subhead>

        <Hero>
          {HERO_IMAGES[0].src ? (
            <Carousel
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onFocus={() => setPaused(true)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false)
              }}
            >
              {HERO_IMAGES.map((img, i) => (
                <img
                  key={img.src}
                  src={img.src}
                  alt={i === slide ? img.alt : ""}
                  aria-hidden={i === slide ? undefined : true}
                  data-active={i === slide}
                  decoding="async"
                />
              ))}
              {total > 1 && (
                <>
                  <NavButton
                    type="button"
                    $side="left"
                    onClick={() => go(slide - 1)}
                    aria-label="Previous photo"
                  >
                    ‹
                  </NavButton>
                  <NavButton
                    type="button"
                    $side="right"
                    onClick={() => go(slide + 1)}
                    aria-label="Next photo"
                  >
                    ›
                  </NavButton>
                  <Dots>
                    {HERO_IMAGES.map((img, i) => (
                      <Dot
                        key={i}
                        type="button"
                        $active={i === slide}
                        onClick={() => go(i)}
                        aria-label={`Photo ${i + 1} of ${total}`}
                        aria-current={i === slide}
                      />
                    ))}
                  </Dots>
                </>
              )}
            </Carousel>
          ) : (
            <Placeholder>Photos go here</Placeholder>
          )}
        </Hero>

        <Lead> This year, iGEM Toronto is honoured to have won:</Lead>

        <AwardList>
          {AWARDS.map((award) => (
            <li key={award.label}>
              <span aria-hidden="true">{award.icon}</span>{" "}
              <b>
                {award.href ? (
                  <WikiLink to={award.href}>{award.label}</WikiLink>
                ) : (
                  award.label
                )}
              </b>
            </li>
          ))}
        </AwardList>

        <Links>
          {VIDEOS.map((video) => (
            <a key={video.label} href={video.href} {...newTab}>
              {video.label}
            </a>
          ))}
        </Links>

        <Nominations>
          PetaBite also received nominations for the following awards:{" "}
          {NOMINATIONS.map((nom, i) => (
            <React.Fragment key={nom.label}>
              {i > 0 && (i === NOMINATIONS.length - 1 ? " and " : ", ")}
              <b>
                <WikiLink to={nom.href}>{nom.label}</WikiLink>
              </b>
            </React.Fragment>
          ))}
          . We are grateful for all of the conversations, experiences, and support that made this possible.
        </Nominations>

        <PetamonParade />

        <Cta to="/project/description/">
          Explore PetaBite!
        </Cta>
        <Socials>
             <a href="mailto:igem@g.skule.ca">Email us</a>
             <a href="https://www.instagram.com/igemtoronto/" {...newTab}>Instagram</a>
             <a href="https://ca.linkedin.com/company/igem-toronto" {...newTab}>LinkedIn</a>
             <a href="https://igem.skule.ca/" {...newTab}>iGEM Toronto</a>
        </Socials>
      </Card>
    </>,
    document.body
  )
}

export default AwardsPopup
/* ── Styles ── */

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 10000;
  background: rgba(6, 32, 43, 0.55);
  backdrop-filter: blur(3px);
  /* A drag that starts on the dimmed page must not scroll it. */
  touch-action: none;
`

const Confetti = styled.canvas`
  position: fixed;
  inset: 0;
  z-index: 10001;
  width: 100%;
  height: 100%;
  pointer-events: none;
`

const Card = styled.div`
  position: fixed;
  z-index: 10002;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: min(56rem, calc(100vw - 2rem));
  /* dvh: on phones 100vh includes the space under the browser's toolbars,
     which pushed the top of the card (and the close button) off screen. */
  max-height: calc(100vh - 2rem);
  max-height: calc(100dvh - 2rem);
  overflow-y: auto;
  /* Reaching either end of the card must not start scrolling the page behind. */
  overscroll-behavior: contain;
  box-sizing: border-box;
  --pad-y: clamp(1.25rem, 4vw, 2rem);
  --pad-x: clamp(1.5rem, 8vw, 5rem);
  /* No top padding: CloseRail's margin makes that space, so the rail sits at
     the very top of the scroll area in every browser. */
  padding: 0 var(--pad-x) var(--pad-y);
  border-radius: 1rem;
  color: var(--color-text);
  font-family: var(--font-body);
  text-align: center;
  box-shadow: 0 1.5rem 3rem rgba(6, 32, 43, 0.3);

  background-color: #e8f2f0;
  background-image: url("https://static.igem.wiki/teams/6187/wiki/awards-popup/img-4312.avif");
  background-repeat: no-repeat;
  background-position: center bottom;
  background-attachment: local;
  background-size: 100% auto;
`

/**
 * A zero-height strip stuck to the top of the card's scroll area, so the close
 * button stays in the corner however far the card is scrolled (on a phone the
 * card is two to three screens long).
 */
const CloseRail = styled.div`
  position: sticky;
  top: 0;
  z-index: 2;
  height: 0;
  margin-bottom: var(--pad-y);
`

const Close = styled.button`
  position: absolute;
  top: 0.75rem;
  right: calc(0.75rem - var(--pad-x));
  width: 2rem;
  height: 2rem;
  border: 0;
  border-radius: 50%;
  /* Tinted like the card: it now passes over the photos and text. */
  background: rgba(232, 242, 240, 0.85);
  color: var(--color-muted);
  font-size: 1rem;
  cursor: pointer;

  &:hover {
    background: rgba(6, 32, 43, 0.08);
    color: var(--color-text);
  }
`

const trophyBob = keyframes`
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50%      { transform: translateY(-4px) rotate(-3deg); }
`

/** The nav's CN Tower trophy, large, with a gentle bob; the title is for screen readers. */
const Logo = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 0.4rem;

  svg {
    animation: ${trophyBob} 3.6s ease-in-out infinite;
  }

  h2 {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    svg { animation: none; }
  }
`

const Subhead = styled.p`
  margin: 0 0 1.25rem;
  text-align: center;
  font-size: 1.5rem;
  font-weight: 900;
  opacity: 0.85;
  color: #275f61;
`

const Hero = styled.div`
  margin-bottom: 1.25rem;

  img {
    display: block;
    width: 100%;
    height: auto;
    object-fit: contain;
    object-position: center;
    border-radius: 0.75rem;
  }
`

const Carousel = styled.div`
  position: relative;
  aspect-ratio: 16 / 10;
  border-radius: 0.75rem;
  overflow: hidden;

  /* All photos are stacked; the current one fades in over the last. */
  img {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transition: opacity 1.2s ease-in-out;
  }

  img[data-active="true"] {
    opacity: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    img { transition: none; }
  }
`

const NavButton = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  ${(p) => (p.$side === "left" ? "left: 0.5rem;" : "right: 0.5rem;")}
  width: 2.25rem;
  height: 2.25rem;
  border: 0;
  border-radius: 50%;
  background: rgba(180, 137, 30, 0.64);
  color: #fff;
  font-size: 1.4rem;
  line-height: 1;
  cursor: pointer;

  &:hover {
    background: rgba(185, 118, 25, 0.7);
  }
`

const Dots = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0.6rem;
  display: flex;
  justify-content: center;
  gap: 0.4rem;
`

const Dot = styled.button`
  position: relative;
  width: 0.5rem;
  height: 0.5rem;
  padding: 0;
  border: 0;
  border-radius: 50%;
  cursor: pointer;

  /* A finger-sized target around the 8px dot, out to the neighbouring dots. */
  &::before {
    content: "";
    position: absolute;
    inset: -0.6rem -0.2rem;
  }
  background: ${(p) => (p.$active ? "#ffffff" : "rgba(255, 255, 255, 0.45)")};
`

const Placeholder = styled.div`
  display: grid;
  place-items: center;
  height: 22rem;
  border: 2px dashed var(--color-border);
  border-radius: 0.75rem;
  color: var(--color-muted);
  font-size: 0.9rem;
`

const Lead = styled.p`
  margin: 0 0 0.75rem;
  color: var(--color-body);
  font-weight: 700;
`

const shimmer = keyframes`
  from { background-position: 0% 50%; }
  to   { background-position: 200% 50%; }
`

const sheen = keyframes`
  0%        { transform: translateX(-150%) skewX(-20deg); }
  60%, 100% { transform: translateX(250%) skewX(-20deg); }
`

const AwardList = styled.ul`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
  margin: 0 0 1.25rem;
  padding: 0;
  list-style: none;
  font-size: 1rem;
  line-height: 1.35;

  li {
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    padding: 1rem 0.75rem;
    border-radius: 0.9rem;
    background: rgba(245, 253, 253, 0.6);
    border: 1px solid rgba(63, 142, 136, 0.25);
    box-shadow: 0 0.4rem 1rem rgba(24, 155, 144, 0.14);
  }

    li::after {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 40%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(210, 250, 241, 0.35),
      transparent
    );
    transform: translateX(-150%) skewX(-20deg);
    pointer-events: none;
  }

  li::after {
    animation: ${sheen} 4s ease-in-out infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    li:hover::after { animation: none; }
  }

  li > span {
    font-size: 1.9rem;
    line-height: 1;
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }

    b {
    background: linear-gradient(
      100deg,
      #71b9c1 0%,
      #4f9c9a 15%,
      #3f8e88 32%,
      #275f6d 46%,
      #275f6d 56%,
      #3f8e88 70%,
      #4f9c9a 85%,
      #71b9c1 100%
    );
    background-size: 200% auto;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: ${shimmer} 6s linear infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    b { animation: none; }
  }

  b a {
    color: inherit;
    text-decoration: underline;
    text-decoration-color: rgba(39, 95, 97, 0.45);
    text-underline-offset: 0.18em;
  }

  b a:hover,
  b a:focus-visible {
    text-decoration-color: #275f61;
  }
`

const Links = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem 1.5rem;
  margin-bottom: 1rem;

  a {
    color: #9c6709;
    font-weight: 600;
    text-decoration: underline;
  }
`

const Nominations = styled.p`
  margin: 0;
  color: var(--color-body);
  font-size: 0.95rem;

  b {
    background: linear-gradient(
      100deg,
      #71b9c6 0%,
      #4f9c9a 15%,
      #3f8e8a 32%,
      #275f61 46%,
      #275f61 56%,
      #3f8e8a 70%,
      #4f9c9a 85%,
      #71b9c6 100%
    );
    background-size: 200% auto;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: ${shimmer} 6s linear infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    b { animation: none; }
  }

  b a {
    color: inherit;
    text-decoration: underline;
    text-decoration-color: rgba(39, 95, 97, 0.45);
    text-underline-offset: 0.18em;
  }

  b a:hover,
  b a:focus-visible {
    text-decoration-color: #275f61;
  }
`

const Cta = styled(WikiLink)`
  display: inline-block;
  padding: 0.7rem 1.5rem;
  border-radius: 999px;
  background: #9c6709;
  color: #ffffff;
  font-weight: 600;
  text-decoration: none;
  margin-top: 1.25rem;

  &:hover {
    filter: brightness(0.92);
  }
`

const Socials = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1.25rem;
  margin-top: 1rem;
  font-size: 0.9rem;

  a {
    color: #ffffff;
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 3px;
    text-shadow: 0 1px 3px rgba(6, 32, 43, 0.6);
  }
`