import React, { useState } from "react"
import { withPrefix } from "gatsby"
import styled, { keyframes } from "styled-components"
import { plateCrop } from "./PlateImg.js"

/**
 * The seven subteam petamons from the homepage's ending bottle, standing in a
 * row. Hover or focus one and it chomps (its "monch" frame) and hops, and the
 * line under the row shows what it says on the homepage; click to open its
 * subteam's page in a new tab (like every link in the awards popup).
 *
 * The art is the bottle scene's, drawn from the same cropped copies PlateImg
 * uses (plateCrops.js), so nothing new is uploaded. Each petamon's two frames
 * share one box (the union of their crops, in plate px), so they line up when
 * they swap, and all are drawn at one scale so their sizes stay true.
 *
 * Three were painted hanging upside down under the bottle (Dry Lab, Wet Lab,
 * Entrepreneurship). Away from the bottle that has no reason, so `turn`
 * (degrees clockwise) sets them the right way up. For Dry Lab and Wet Lab it
 * lays the straight edge where they were cut off against the bottle flat
 * (angles measured from the art's alpha), so the two cuts sit level.
 *
 * Every petamon stands in a band of the same height with its art centred in
 * it, so the row is centred on one line and the names share a baseline.
 * `dx`/`dy` (plate px) centre the visible art (resting frame, after its turn)
 * in its box, measured from the art's alpha; the box itself has empty space.
 *
 * Four use other art (`still`), because the bottle's left them cut off or in
 * pieces: Wet Lab, Hardware and Outreach take the Contribution page's sharper
 * set (drawn on the 1110 × 4000 plate), and Entrepreneurship the homepage
 * ending's sitting kangaroo. A still is one picture, so it hops on hover but
 * has no chomp frame. Its `box` is [x0, y0, x1, y1] on the image (`size`),
 * `clip` (image px) cuts a neighbour out of that box, and `k` scales it to
 * sit with the others (in the same plate px as the rest).
 */

const BASE = "https://static.igem.wiki/teams/6187/wiki/homepage-components/ending-petamon-eating-bottle/"

const CONTRIB = "https://static.igem.wiki/teams/6187/wiki/contributions/"
const HQ = `${CONTRIB}hq-petamon/petamon.avif`
const HQ_SIZE = [1110, 4000]

const TEAMS = [
  { id: "drylab", team: "Dry Lab", to: "/dry-lab/overview/", pet: "dlpetamon", monch: "dlmonch", ink: "#7a5706",
    turn: 34, dx: 50, dy: 44, say: "Better sequence them all" },
  { id: "wetlab", team: "Wet Lab", to: "/wet-lab/overview/", pet: "wlpetamon", monch: "wlmonch", ink: "#106096",
    still: { src: `${CONTRIB}wlpetamon.avif`, size: HQ_SIZE, box: [604, 2783, 805, 2910], k: 1.25 },
    say: "Sure hope my controls work" },
  { id: "hardware", team: "Hardware", to: "/hardware/", pet: "hwpetamon", monch: "hwmonch", ink: "#9b4109",
    still: { src: HQ, size: HQ_SIZE, box: [326, 3024, 540, 3203], k: 1.02 },
    say: "Under my condition-specific training no PETase shall be slow" },
  { id: "human-practices", team: "Human Practices", to: "/human-practices/", pet: "hppetamon", monch: "hpmonch", ink: "#bb0e13",
    say: "Can’t wait to meet the other PETamons, we will be a large happy family of enzymes" },
  { id: "outreach", team: "Outreach", to: "/outreach/", pet: "orpetamon", monch: "ormonch", ink: "#b40d63",
    still: {
      src: HQ, size: HQ_SIZE, box: [211, 2850, 393, 3009], k: 1.15,
      // Not the edge of the dragon's haze, above its tail.
      clip: [[211, 2850], [387, 2850], [387, 2938], [393, 2938], [393, 3009], [211, 3009]],
    },
    say: "Alright everyone, smile! Your PETadex photo is being taken" },
  { id: "venture", team: "Entrepreneurship", to: "/entrepreneurship/", pet: "venpetamon", monch: "venmonch", ink: "#672bef",
    still: {
      src: "https://static.igem.wiki/teams/6187/wiki/homepage-components/added-petamon/section5-kangaroo.avif",
      size: [233, 283], box: [0, 0, 233, 283], k: 0.78,
    },
    say: "Let’s see Dry Lab’s PETamon card" },
  { id: "web", team: "Wiki", to: "/wiki/", pet: "webpetamon", monch: "webmonch", ink: "#23693a",
    say: "Ain’t it fun to catalogue all these new PETamons?" },
].map((t) => {
  if (t.still) {
    const { src, size: [W, H], box: [x0, y0, x1, y1], clip, k } = t.still
    const w = x1 - x0
    const h = y1 - y0
    return {
      ...t,
      box: [0, 0, w * k, h * k],
      still: {
        src,
        // The whole image, placed so its `box` fills the frame.
        img: {
          left: `${(-x0 / w) * 100}%`,
          top: `${(-y0 / h) * 100}%`,
          width: `${(W / w) * 100}%`,
          height: `${(H / h) * 100}%`,
        },
        clipPath: clip
          ? `polygon(${clip
              .map(([x, y]) => `${((x - x0) / w) * 100}% ${((y - y0) / h) * 100}%`)
              .join(", ")})`
          : undefined,
      },
    }
  }
  const pet = plateCrop(`${BASE}${t.pet}.avif`)
  const monch = plateCrop(`${BASE}${t.monch}.avif`)
  const box = [
    Math.min(pet.box[0], monch.box[0]),
    Math.min(pet.box[1], monch.box[1]),
    Math.max(pet.box[2], monch.box[2]),
    Math.max(pet.box[3], monch.box[3]),
  ]
  return { ...t, box, frames: { pet, monch } }
})

const DEFAULT_LINE = "Meet the subteams behind PetaBite"

/** Where frame `crop` sits inside the shared `box`, as percentages. */
function frameStyle(crop, [x0, y0, x1, y1]) {
  const w = x1 - x0
  const h = y1 - y0
  const [cx0, cy0, cx1, cy1] = crop.box
  return {
    left: `${((cx0 - x0) / w) * 100}%`,
    top: `${((cy0 - y0) / h) * 100}%`,
    width: `${((cx1 - cx0) / w) * 100}%`,
    height: `${((cy1 - cy0) / h) * 100}%`,
  }
}

const PetamonParade = () => {
  const [active, setActive] = useState(null)
  const current = TEAMS.find((t) => t.id === active)

  return (
    <Wrap>
      <Row>
        {TEAMS.map((t) => {
          const on = t.id === active
          return (
            <li key={t.id}>
              <Pet
                href={withPrefix(t.to)}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => setActive(t.id)}
                onMouseLeave={() => setActive((a) => (a === t.id ? null : a))}
                onFocus={() => setActive(t.id)}
                onBlur={() => setActive((a) => (a === t.id ? null : a))}
                aria-label={`${t.team} subteam (opens in a new tab)`}
                $on={on}
                style={{
                  "--w": t.box[2] - t.box[0],
                  "--h": t.box[3] - t.box[1],
                  "--ink": t.ink,
                }}
              >
                <Band>
                <Frames aria-hidden="true">
                  {t.still ? (
                    <Bob>
                      <Crop style={{ clipPath: t.still.clipPath }}>
                        <img src={t.still.src} alt="" draggable="false" decoding="async" style={t.still.img} />
                      </Crop>
                    </Bob>
                  ) : (
                  <Turn $turn={t.turn} $dx={t.dx} $dy={t.dy}>
                    {["pet", "monch"].map((f) => (
                      <img
                        key={f}
                        src={t.frames[f].src}
                        alt=""
                        draggable="false"
                        decoding="async"
                        data-shown={(f === "monch") === on}
                        style={frameStyle(t.frames[f], t.box)}
                      />
                    ))}
                  </Turn>
                  )}
                </Frames>
                </Band>
                <Name aria-hidden="true">{t.team}</Name>
              </Pet>
            </li>
          )
        })}
      </Row>
      <Say $ink={current?.ink} aria-hidden="true">
        {current ? `“${current.say}”` : DEFAULT_LINE}
      </Say>
    </Wrap>
  )
}

export default PetamonParade

const hop = keyframes`
  0%   { transform: translateY(0) rotate(0deg); }
  30%  { transform: translateY(-14%) rotate(-4deg); }
  55%  { transform: translateY(0) rotate(0deg); }
  72%  { transform: translateY(-5%) rotate(3deg); }
  100% { transform: translateY(0) rotate(0deg); }
`

const idle = keyframes`
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-3%); }
`

const Wrap = styled.div`
  margin: 1.5rem 0 0.25rem;
  text-align: center;
`

const Row = styled.ul`
  /*
   * Plate px → CSS px. Sized so the seven fit on one line wherever they can:
   * from 1000px the popup is at its full width with room for 0.33; between
   * phones and that, 0.3 already just fits. Phones wrap anyway (2–3 rows),
   * so there they can be bigger without changing where the rows break.
   */
  --s: 0.3;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: flex-end;
  gap: 0.25rem 0.4rem;
  margin: 0;
  padding: 0;
  list-style: none;

  @media (min-width: 1000px) {
    --s: 0.33;
  }

  @media (max-width: 600px) {
    --s: 0.26;
  }

  /* Stagger the idle bob so the row doesn't breathe in unison. */
  li:nth-child(2n) { --bob-delay: -1.1s; }
  li:nth-child(3n) { --bob-delay: -2.3s; }
`

/** The same height for everyone (the tallest box), the art centred in it. */
const Band = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  height: calc(300px * var(--s));
`

/** Sized to the art; the hop plays on it. */
const Frames = styled.span`
  position: relative;
  display: block;
  width: calc(var(--w) * var(--s) * 1px);
  height: calc(var(--h) * var(--s) * 1px);
  transform-origin: 50% 100%;
`

/**
 * Turns an upside-down petamon the right way up and centres it (both frames
 * together).
 */
const Turn = styled.span`
  position: absolute;
  inset: 0;
  transform: translate(
      calc(${({ $dx }) => $dx || 0} * var(--s) * 1px),
      calc(${({ $dy }) => $dy || 0} * var(--s) * 1px)
    )
    rotate(${({ $turn }) => $turn || 0}deg);

  img {
    position: absolute;
    display: block;
    opacity: 0;
    animation: ${idle} 3.4s ease-in-out infinite;
    animation-delay: var(--bob-delay, 0s);
  }

  img[data-shown="true"] {
    opacity: 1;
  }
`

/** A still's idle bob, outside the crop so it isn't cut by it. */
const Bob = styled.span`
  display: block;
  width: 100%;
  height: 100%;
  animation: ${idle} 3.4s ease-in-out infinite;
  animation-delay: var(--bob-delay, 0s);
`

/** Shows only a still's box of its image. */
const Crop = styled.span`
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  overflow: hidden;

  img {
    position: absolute;
    display: block;
    max-width: none;
  }
`

const Name = styled.span`
  display: block;
  margin-top: 0.3rem;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--ink);
  opacity: 0.7;
  transition: opacity 200ms ease;
`

const Pet = styled.a`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.3rem 0.2rem;
  border-radius: 0.6rem;
  text-decoration: none;
  cursor: pointer;

  ${Frames} {
    animation: ${({ $on }) => ($on ? hop : "none")} 650ms ease-out;
    filter: ${({ $on }) =>
      $on ? "drop-shadow(0 0.35rem 0.4rem rgba(24, 80, 78, 0.28))" : "none"};
    transition: filter 200ms ease;
  }

  ${Name} {
    opacity: ${({ $on }) => ($on ? 1 : 0.7)};
  }

  &:focus-visible {
    outline: 2px solid var(--ink);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    ${Frames}, ${Turn} img, ${Bob} {
      animation: none;
    }
  }
`

const Say = styled.p`
  min-height: 2.6em;
  margin: 0.6rem auto 0;
  max-width: 34rem;
  font-size: 0.9rem;
  font-style: ${({ $ink }) => ($ink ? "italic" : "normal")};
  line-height: 1.3;
  color: ${({ $ink }) => $ink || "var(--color-body)"};
`
