'use client'

import type { MouseEvent, ReactNode } from 'react'

const MIN_DURATION_MS = 700
const MAX_DURATION_MS = 1600
const MS_PER_PIXEL = 0.6
const INTERRUPTIONS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const

function easeInOutCubic(progress: number) {
  return progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2
}

function pixels(length: string) {
  return Number.parseFloat(length) || 0
}

// The position the browser itself settles on for this target, so handing the address change
// back to it once the glide ends causes no visible jump.
function restingScrollTop(target: HTMLElement) {
  const root = document.documentElement
  const offset = pixels(getComputedStyle(target).scrollMarginTop) + pixels(getComputedStyle(root).scrollPaddingTop)
  const top = window.scrollY + target.getBoundingClientRect().top - offset
  return Math.max(0, Math.min(top, root.scrollHeight - root.clientHeight))
}

function glideTo(target: HTMLElement, onArrive: () => void) {
  const from = window.scrollY
  const distance = Math.abs(restingScrollTop(target) - from)
  const duration = Math.min(MAX_DURATION_MS, Math.max(MIN_DURATION_MS, distance * MS_PER_PIXEL))
  const interruption = new AbortController()
  let frame = 0
  let startedAt: number | undefined

  function stop() {
    cancelAnimationFrame(frame)
    interruption.abort()
  }

  function step(now: number) {
    if (!target.isConnected) return stop()
    startedAt ??= now
    const progress = Math.min(1, (now - startedAt) / duration)
    // Measured again on every frame because images loading on the way can move the target.
    const top = from + (restingScrollTop(target) - from) * easeInOutCubic(progress)
    window.scrollTo({ top, behavior: 'instant' })
    if (progress < 1) {
      frame = requestAnimationFrame(step)
      return
    }
    stop()
    onArrive()
  }

  // The reader always wins: scrolling, tapping or pressing a key stops the glide where it is.
  for (const type of INTERRUPTIONS) {
    window.addEventListener(type, stop, { passive: true, signal: interruption.signal })
  }
  frame = requestAnimationFrame(step)
}

export function SmoothAnchor({
  targetId,
  className,
  children,
}: {
  targetId: string
  className?: string
  children: ReactNode
}) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const target = document.getElementById(targetId)
    if (!target) return

    event.preventDefault()
    glideTo(target, () => {
      window.location.hash = targetId
    })
  }

  return (
    <a href={`#${targetId}`} onClick={handleClick} className={className}>
      {children}
    </a>
  )
}
