import type { ReactNode } from 'react'

// Rohové značky (rovné hairline L) kolem velké fotky.
export function CropMarks({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={['crop', className].filter(Boolean).join(' ')}>
      {children}
      <span className="crop-mark crop-tl" aria-hidden="true" />
      <span className="crop-mark crop-tr" aria-hidden="true" />
      <span className="crop-mark crop-bl" aria-hidden="true" />
      <span className="crop-mark crop-br" aria-hidden="true" />
    </div>
  )
}
