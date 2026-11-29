import type { Handle } from 'remix/component'
import { css } from 'remix/component'

import type { WorkLabels } from '../../content/content.ts'
import { playOnSeen } from '../../ui/tile-art/base.ts'

// Phosphor's timer and close icons, as the app's own icon pack draws them
const timerIcon = 'M128,40a96,96,0,1,0,96,96A96.11,96.11,0,0,0,128,40Zm0,176a80,80,0,1,1,80-80A80.09,80.09,0,0,1,128,216ZM173.66,90.34a8,8,0,0,1,0,11.32l-40,40a8,8,0,0,1-11.32-11.32l40-40A8,8,0,0,1,173.66,90.34ZM96,16a8,8,0,0,1,8-8h48a8,8,0,0,1,0,16H104A8,8,0,0,1,96,16Z'
const closeIcon = 'M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z'

function Icon(handle: Handle<{ d: string; size: number }>) {
  return () => (
    <svg viewBox="0 0 256 256" width={handle.props.size} height={handle.props.size} fill="currentColor">
      <path d={handle.props.d} />
    </svg>
  )
}

const shadow = '0 6px 18px rgba(var(--sh), calc(.16 * var(--sh-k)))'

// The bar for the time left, 62% of the chip. In a tile it runs down from 90% when the tile plays, as the time does; it
// scales from its left end, so nothing reflows.
const timeLeft = css({
  position: 'absolute',
  left: 0,
  bottom: 0,
  width: '100%',
  height: '3px',
  background: 'var(--pink-deep)',
  transform: 'scaleX(0.62)',
  transformOrigin: 'left center',
  '@keyframes tile-timer-left': {
    '0%': { transform: 'scaleX(0.9)' },
    '100%': { transform: 'scaleX(0.62)' },
  },
  ...playOnSeen({ transform: 'scaleX(0.9)' }, 'tile-timer-left 2.2s ease-in-out both'),
})

// the app's timer chip: the time, what it's for, a close button and a bar for the time left
export function TimerChip(handle: Handle<{ time: string; purpose: string }>) {
  return () => (
    <span
      mix={css({
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        maxWidth: '100%',
        height: '2.5rem',
        padding: '0 0.5rem 0 0.875rem',
        overflow: 'hidden',
        borderRadius: 'var(--pill-r)',
        cornerShape: 'squircle',
        background: 'var(--card-white)',
        color: 'var(--card-white-soft)',
        boxShadow: shadow,
        fontSize: '0.9375rem',
        whiteSpace: 'nowrap',
        '& svg': { flex: 'none' },
        '& b': { color: 'var(--card-white-ink)', fontVariantNumeric: 'tabular-nums' },
        '& span': { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' },
      })}
    >
      <Icon d={timerIcon} size={17} />
      <b>{handle.props.time}</b>
      <span>{handle.props.purpose}</span>
      <Icon d={closeIcon} size={14} />
      <i mix={timeLeft} />
    </span>
  )
}

const halo = (glow: string, blur: number, spread: number, strength: number) =>
  `0 0 ${blur}px ${spread}px color-mix(in srgb, ${glow} ${strength}%, transparent)`

const pillStyle = css({
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  width: '4.5rem',
  height: '3.25rem',
  borderRadius: 'var(--pill-r)',
  cornerShape: 'squircle',
  background: 'var(--card-white)',
  boxShadow: shadow,
  '&::after': {
    content: '""',
    position: 'absolute',
    inset: 0,
    borderRadius: 'inherit',
    pointerEvents: 'none',
  },
  '@media (prefers-reduced-motion: no-preference)': {
    '&::after': { animation: 'timer-glow 3.6s ease-in-out infinite' },
  },
  '@keyframes timer-glow': {
    '0%, 100%': { opacity: 0.55 },
    '50%': { opacity: 1 },
  },
})

// Myra's pill as it glows when a timer ends: red after work, green after a break. The halo pulses as in the app,
// by its opacity only, so the browser doesn't repaint the blur on every frame.
const glowStyles = {
  red: css({ '&::after': { boxShadow: halo('var(--glow-red)', 30, 6, 70) } }),
  green: css({ '&::after': { boxShadow: halo('var(--glow-green)', 30, 6, 70) } }),
}

function Pill(handle: Handle<{ glow: keyof typeof glowStyles }>) {
  return () => (
    <span mix={[pillStyle, glowStyles[handle.props.glow]]}>
      <img
        src="/images/myra-hello-still.png"
        alt=""
        width={136}
        height={160}
        loading="lazy"
        decoding="async"
        mix={css({ width: '34px', height: '40px', imageRendering: 'pixelated' })}
      />
    </span>
  )
}

// the timer feature's large drawing: the chip counting down, Myra's pill glowing red after work and green after a break,
// and the presets
export function TimerArt(handle: Handle<{ labels: WorkLabels['timer'] }>) {
  return () => {
    let { labels } = handle.props

    return (
      <span mix={css({ display: 'grid', justifyItems: 'center', gap: '1.5rem', maxWidth: '100%' })}>
        <TimerChip time={labels.time} purpose={labels.purpose} />
        <span mix={css({ display: 'flex', gap: '1.75rem' })}>
          <Pill glow="red" />
          <Pill glow="green" />
        </span>
        <span mix={css({ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.5rem' })}>
          {labels.presets.map((preset) => (
            <span
              key={preset}
              mix={css({
                padding: '0.25rem 0.75rem',
                borderRadius: '999px',
                background: 'var(--card-white)',
                color: 'var(--card-white-ink)',
                fontSize: '0.875rem',
                fontWeight: 600,
              })}
            >
              {preset}
            </span>
          ))}
        </span>
      </span>
    )
  }
}
