import React from "react"

/** The PetaBite logo's line blue and its pale fill. */
const LINE = "#6ca8fc"
const PALE = "#dde9fe"
/** A soft gold for the cup, in the pastels of the logo's letters. */
const CUP = "#fbecb8"

/**
 * A trophy drawn like the PetaBite logo: rounded blue line art, the top of the
 * CN Tower on the cup, and handles that run like the logo's circuit traces and
 * end in round nodes. Decorative: the button around it carries the label.
 */
const TrophyIcon = ({ size = "2rem", ...rest }) => (
  <svg
    viewBox="0 0 32 32"
    width={size}
    height={size}
    aria-hidden="true"
    focusable="false"
    fill="none"
    stroke={LINE}
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...rest}
  >
    {/* Handles: a trace out from each rim, down, and back into the cup. */}
    <path d="M9 7.5H5.2V11.2Q5.2 14.6 9.6 15.4" />
    <path d="M23 7.5H26.8V11.2Q26.8 14.6 22.4 15.4" />
    <circle cx="5.2" cy="7.5" r="1.5" fill={PALE} />
    <circle cx="26.8" cy="7.5" r="1.5" fill={PALE} />

    {/* Cup. */}
    <path d="M9 4.5H23V11.5A7 7 0 0 1 9 11.5Z" fill={CUP} />

    {/*
      The top of the CN Tower (iGEM Toronto): antenna, SkyPod, the main pod
      seen side-on, and the shaft widening down into the cup. Solid shapes
      with finer lines than the cup, so it still reads at nav size.
    */}
    <g strokeWidth="1">
      {/* Antenna, topped with one of the logo's round nodes. */}
      <path d="M16 6.6V8.9" />
      <circle cx="16" cy="6.1" r="0.6" fill={LINE} stroke="none" />
      {/* Shaft: one tapering piece from the SkyPod to the cup's floor. */}
      <path d="M15.45 9.6L14.5 18.2H17.5L16.55 9.6Z" fill={PALE} />
      {/* SkyPod. */}
      <ellipse cx="16" cy="9.35" rx="1.05" ry="0.6" fill={PALE} />
      {/* Main pod: the rounded "donut" around the shaft. */}
      <path
        d="M12.7 12.3Q16 10.7 19.3 12.3Q19.9 12.9 19.1 13.3Q16 14.5 12.9 13.3Q12.1 12.9 12.7 12.3Z"
        fill={PALE}
      />
    </g>

    {/* Stem, with a node where it meets the base, and the base. */}
    <path d="M16 18.5V22.6" />
    <circle cx="16" cy="18.9" r="0.01" strokeWidth="2.6" />
    <rect x="10" y="23" width="12" height="4.2" rx="2.1" fill={PALE} />
  </svg>
)

export default TrophyIcon
