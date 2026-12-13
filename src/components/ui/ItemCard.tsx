'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Item, ItemPhoto } from '@/lib/shared'
import { t } from '@/lib/i18n'
import { PriceTag } from './PriceTag'
import { Tag } from './Tag'
import { Tile, TILE_VARIANTS } from './Tile'

export const MAX_CARD_PHOTOS = 12
const DOTS_MAX = 6

const fill = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''))

// Placeholder fotky: plocha photo-placeholder s jednou dlaždicí (variant se odvozuje z čísla položky).
function Placeholder({ cislo, label }: { cislo: number; label?: string }) {
  return (
    <div className="photo-ph">
      <Tile variant={TILE_VARIANTS[cislo % TILE_VARIANTS.length]} className="photo-ph-tile" />
      {label ? <span className="photo-ph-label">{label}</span> : null}
    </div>
  )
}

function Slide({
  photo,
  cislo,
  index,
  src,
}: {
  photo: ItemPhoto
  cislo: number
  index: number
  src: string | null
}) {
  const [failed, setFailed] = useState(false)
  if (!src) return <Placeholder cislo={cislo} />
  if (failed) return <Placeholder cislo={cislo} label={t('galerie.chyba')} />
  return (
    // eslint-disable-next-line @next/next/no-img-element -- fotky ze Supabase Storage, transformace řeší F2
    <img
      src={src}
      alt={photo.alt}
      loading={index === 0 ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      className="photo-img"
      onError={() => setFailed(true)}
    />
  )
}

export type ItemCardProps = {
  item: Item
  photos: ItemPhoto[]
  /** Převod fotky na URL; bez něj (fáze 1, mock) se ukáže placeholder. */
  photoSrc?: (photo: ItemPhoto) => string | null
  /** Odkaz na detail položky. */
  href?: string
  /** Je v košíku (zatím jen prop). */
  vKosiku?: boolean
  onToggleKosik?: (item: Item) => void
  className?: string
}

export function ItemCard({
  item,
  photos,
  photoSrc,
  href,
  vKosiku = false,
  onToggleKosik,
  className,
}: ItemCardProps) {
  const shown = [...photos].sort((a, b) => a.poradi - b.poradi).slice(0, MAX_CARD_PHOTOS)
  const total = shown.length
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const sold = item.stav === 'prodano'

  const onScroll = useCallback(() => {
    const el = track.current
    if (!el || !el.clientWidth) return
    setIndex(Math.round(el.scrollLeft / el.clientWidth))
  }, [])

  const go = (dir: -1 | 1) => {
    const el = track.current
    if (!el) return
    const next = Math.min(total - 1, Math.max(0, index + dir))
    el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' })
  }

  // Po změně šířky (otočení, resize) zůstat na aktuální fotce.
  useEffect(() => {
    const el = track.current
    if (!el || total < 2) return
    const ro = new ResizeObserver(() => {
      el.scrollLeft = index * el.clientWidth
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [index, total])

  const title = href ? (
    <Link href={href} className="item-card-link">
      {item.nazev}
    </Link>
  ) : (
    item.nazev
  )

  return (
    <article
      className={['item-card', sold && 'item-card-sold', className].filter(Boolean).join(' ')}
    >
      <div className="item-card-photo">
        {total === 0 ? (
          <Placeholder cislo={item.cislo} label={t('item.bezFotky')} />
        ) : (
          <div
            ref={track}
            className="gallery"
            onScroll={onScroll}
            role="group"
            aria-label={t('galerie.fotky')}
          >
            {shown.map((photo, i) => (
              <div className="gallery-slide" key={photo.id}>
                <Slide
                  photo={photo}
                  cislo={item.cislo}
                  index={i}
                  src={photoSrc ? photoSrc(photo) : null}
                />
              </div>
            ))}
          </div>
        )}

        <span className="item-card-num">{fill(t('item.cislo'), { cislo: item.cislo })}</span>

        {onToggleKosik ? (
          <button
            type="button"
            role="checkbox"
            aria-checked={vKosiku}
            aria-label={`${t(vKosiku ? 'item.odebrat' : 'item.vybrat')}: ${item.nazev}`}
            disabled={sold}
            className="item-card-check"
            onClick={() => onToggleKosik(item)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M3 8.5 6.5 12 13 4.5" />
            </svg>
          </button>
        ) : null}

        {total > 1 ? (
          <>
            <button
              type="button"
              className="gallery-arrow gallery-prev"
              aria-label={t('galerie.predchozi')}
              disabled={index === 0}
              onClick={() => go(-1)}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M10 3 5 8l5 5" />
              </svg>
            </button>
            <button
              type="button"
              className="gallery-arrow gallery-next"
              aria-label={t('galerie.dalsi')}
              disabled={index === total - 1}
              onClick={() => go(1)}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="m6 3 5 5-5 5" />
              </svg>
            </button>
            {total <= DOTS_MAX ? (
              <span className="gallery-dots" aria-hidden="true">
                {shown.map((p, i) => (
                  <span key={p.id} className={i === index ? 'gallery-dot is-on' : 'gallery-dot'} />
                ))}
              </span>
            ) : (
              <span className="gallery-count">
                {index + 1}/{total}
              </span>
            )}
            <span className="sr-only" aria-live="polite">
              {fill(t('galerie.pozice'), { n: index + 1, max: total })}
            </span>
          </>
        ) : null}
      </div>

      <div className="item-card-body">
        <h3 className="item-card-title">{title}</h3>
        <div className="item-card-meta">
          <PriceTag cena={item.cena} zdarma={item.zdarma} />
          <Tag kind={item.stav} />
        </div>
      </div>
    </article>
  )
}
