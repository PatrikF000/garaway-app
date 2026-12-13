'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { LOGO_ARCH, LOGO_LETTER_PATHS, LOGO_VIEWBOX } from '@/components/ui/logo-paths'
import { SLAT_COUNT, T, introSchedule } from './intro-timing'

// Klíč v localStorage: loader se přehraje jen při první návštěvě. Je technický, nic nesleduje.
const SEEN_KEY = 'garaway-intro-seen'
// Posun g doprava a oblouku doleva v monogramu (stejně jako LogoMark).
const MONO_SHIFT = 2091

const EASE_OUT = 'cubic-bezier(.2,.8,.2,1)'
const EASE_IN_OUT = 'cubic-bezier(.65,0,.25,1)'

type Phase = 'pending' | 'done'

export function LandingIntro({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<Phase>('pending')

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let seen = true
    try {
      seen = window.localStorage.getItem(SEEN_KEY) === '1'
    } catch {
      // Úložiště není k dispozici: nedá se zjistit, jestli byl loader vidět, tak se nepřehraje.
    }
    if (reduced || seen) {
      setPhase('done')
      return
    }
    return playIntro(root, () => {
      try {
        window.localStorage.setItem(SEEN_KEY, '1')
      } catch {
        // bez úložiště se loader jen nezapamatuje
      }
      setPhase('done')
    })
  }, [])

  return (
    <div ref={rootRef} className="landing-root" data-intro={phase}>
      {phase === 'pending' && <IntroOverlay />}
      {children}
    </div>
  )
}

function IntroOverlay() {
  return (
    <div className="intro" aria-hidden="true">
      <div className="intro-bg" />
      <svg className="intro-mark" viewBox={LOGO_VIEWBOX}>
        {LOGO_LETTER_PATHS.map((d, i) => (
          <path key={i} className="intro-letter" d={d} fill="var(--color-ink)" />
        ))}
        <path className="intro-arch" d={LOGO_ARCH} fill="var(--color-signal-red)" />
      </svg>
      <div className="intro-cover" hidden />
      <div className="intro-slats" hidden style={{ '--n': SLAT_COUNT } as CSSProperties}>
        {Array.from({ length: SLAT_COUNT }, (_, i) => (
          <span key={i} className="intro-slat" />
        ))}
      </div>
    </div>
  )
}

// Přehraje sekvenci. Všechny pohyby jsou WAAPI animace s časy z T (fill both: před začátkem drží počáteční stav).
// Vrací úklid: zruší časovače a animace (StrictMode v dev volá efekt dvakrát).
function playIntro(root: HTMLElement, onDone: () => void): () => void {
  const S = introSchedule()
  const letters = root.querySelectorAll<SVGPathElement>('.intro-letter')
  const arch = root.querySelector<SVGPathElement>('.intro-arch')
  const mark = root.querySelector<SVGSVGElement>('.intro-mark')
  const bg = root.querySelector<HTMLElement>('.intro-bg')
  const cover = root.querySelector<HTMLElement>('.intro-cover')
  const slats = root.querySelector<HTMLElement>('.intro-slats')
  const slatEls = slats?.querySelectorAll<HTMLElement>('.intro-slat')
  const heroRise = root.querySelectorAll<HTMLElement>('[data-rise]')
  const heroArch = root.querySelectorAll<SVGElement>(
    '[data-arch] [data-layer="arch"], [data-arch] [data-layer="hairline"]',
  )
  if (!letters.length || !arch || !mark || !bg || !cover || !slats || !slatEls) {
    onDone()
    return () => {}
  }

  const anims: Animation[] = []
  const timers: number[] = []
  const at = (ms: number, fn: () => void) => {
    timers.push(window.setTimeout(fn, ms))
  }
  const anim = (el: Element, frames: Keyframe[], opts: KeyframeAnimationOptions) => {
    anims.push(el.animate(frames, { fill: 'both', ...opts }))
  }

  // 1. Písmena naskočí zespodu po jednom, oblouk naroste.
  letters.forEach((el, i) =>
    anim(el, [{ transform: 'translateY(1300px)' }, { transform: 'none' }], {
      duration: T.letter,
      delay: T.hold + i * T.letterStep,
      easing: EASE_OUT,
    }),
  )
  anim(arch, [{ transform: 'scaleY(0)' }, { transform: 'none' }], {
    duration: T.archGrow,
    delay: T.hold + T.archDelay,
    easing: 'cubic-bezier(.3,1.3,.5,1)',
  })

  // 2. Monogram: ostatní písmena odjedou dolů, g a oblouk se přesunou doprostřed.
  letters.forEach((el, i) => {
    if (i === 0) return
    anim(el, [{ transform: 'none' }, { transform: 'translateY(1300px)' }], {
      duration: T.monoOut,
      delay: S.monoStart + (letters.length - 1 - i) * T.monoOutStep,
      easing: 'cubic-bezier(.6,0,.8,.3)',
    })
  })
  const moveDelay = S.monoStart + T.monoDelay
  anim(letters[0], [{ transform: 'none' }, { transform: `translateX(${MONO_SHIFT}px)` }], {
    duration: T.monoMove,
    delay: moveDelay,
    easing: EASE_IN_OUT,
  })
  anim(arch, [{ transform: 'none' }, { transform: `translateX(${-MONO_SHIFT}px)` }], {
    duration: T.monoMove,
    delay: moveDelay,
    easing: EASE_IN_OUT,
  })
  anim(mark, [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }], {
    duration: T.monoMove,
    delay: moveDelay,
    easing: EASE_IN_OUT,
  })

  // 3. Oblouk se rozšíří přes celou obrazovku (červená plocha na místě oblouku).
  at(S.coverStart, () => {
    const b = arch.getBoundingClientRect()
    arch.style.visibility = 'hidden'
    cover.hidden = false
    Object.assign(cover.style, {
      left: `${b.left}px`,
      top: `${b.top}px`,
      width: `${b.width}px`,
      height: `${b.height}px`,
      borderRadius: `${b.width / 2}px ${b.width / 2}px 0 0`,
    })
    const scale = (Math.hypot(window.innerWidth, window.innerHeight) * 2.2) / b.width
    anim(cover, [{ transform: 'scale(1)' }, { transform: `scale(${scale})` }], {
      duration: T.coverDur,
      easing: 'cubic-bezier(.7,0,.3,1)',
    })
  })

  // 4. Červená plocha stojí s linkami a pak se proužky zvednou jako garážová vrata.
  at(S.coverEnd, () => {
    bg.hidden = true
    mark.style.visibility = 'hidden'
    cover.hidden = true
    slats.hidden = false
    slats.classList.add('lines')
    const h = slatEls[0]?.getBoundingClientRect().height ?? 0
    slatEls.forEach((el, i) =>
      anim(
        el,
        [{ transform: 'translateY(0)' }, { transform: `translateY(-${(i + 1) * h + 4}px)` }],
        { duration: T.lift, delay: T.lines + i * T.stagger, easing: EASE_IN_OUT },
      ),
    )
  })

  // 5. Hero: obsah naskočí po zvednutí vrat, v dlaždici s obloukem se oblouk zvedne.
  heroRise.forEach((el) =>
    anim(
      el,
      [
        { opacity: 0, transform: 'translateY(24px)' },
        { opacity: 1, transform: 'none' },
      ],
      {
        duration: T.rise,
        delay: S.heroStart + Number(el.dataset.rise ?? 0) * T.riseStep,
        easing: EASE_OUT,
      },
    ),
  )
  heroArch.forEach((el) =>
    anim(el, [{ transform: 'translateY(150px)' }, { transform: 'none' }], {
      duration: T.heroArchDur,
      delay: S.heroStart + T.heroArchDelay,
      easing: EASE_OUT,
    }),
  )

  at(S.end, onDone)

  return () => {
    timers.forEach(window.clearTimeout)
    anims.forEach((a) => a.cancel())
  }
}
