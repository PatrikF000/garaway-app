import { Hero } from '@/components/landing/Hero'
import { LandingIntro } from '@/components/landing/IntroLoader'

export default function LandingPage() {
  return (
    <LandingIntro>
      <Hero />
    </LandingIntro>
  )
}
