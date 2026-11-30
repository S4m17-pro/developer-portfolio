import { ArrowDownRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { useReducedMotion, m } from 'framer-motion'

export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) return <div className={className}>{children}</div>

  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </m.div>
  )
}

export function ScrollCue() {
  return <ArrowDownRight aria-hidden="true" size={16} strokeWidth={1.6} />
}
