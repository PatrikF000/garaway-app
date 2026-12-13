import { Button, Logo, Tile } from '@/components/ui'
import { t } from '@/lib/i18n'

// Hero podle assets/loader-reference.html: text vlevo, 2×2 dlaždice vpravo (na mobilu pod sebou).
// data-rise = pořadí naskočení (× T.riseStep), řídí IntroLoader.tsx.
export function Hero() {
  return (
    <main className="landing">
      <header className="landing-top">
        <Logo height={30} />
      </header>
      <section className="hero">
        <div className="hero-copy">
          <h1 className="hero-title" data-rise="0">
            {t('landing.claim')}
          </h1>
          <p className="hero-sub" data-rise="2">
            {t('landing.podtitul')}
          </p>
          <div data-rise="3">
            <Button href="/garaz" arrow className="hero-cta">
              {t('landing.cta')}
            </Button>
          </div>
        </div>
        <div className="hero-tiles" aria-hidden="true">
          <div className="hero-tile" data-rise="2" data-arch>
            <Tile variant={2} />
          </div>
          <div className="hero-tile" data-rise="3">
            <Tile variant={1} />
          </div>
          <div className="hero-tile" data-rise="4">
            <Tile variant={8} />
          </div>
          <div className="hero-tile" data-rise="5">
            <Tile variant={7} />
          </div>
        </div>
      </section>
    </main>
  )
}
