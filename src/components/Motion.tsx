import { animate, m, useMotionValue, useMotionValueEvent, useReducedMotion } from 'framer-motion'
import type { Variants } from 'framer-motion'
import { useEffect, useState } from 'react'
import { EditableCopy } from '../admin/Editable'
import { useContent } from '../content/ContentContext'
import type { TranslationKey } from '../i18n/translations'

export function useIsMobile(): boolean {
  const [mobile, setMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches,
  )

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 640px)')
    const update = () => setMobile(mediaQuery.matches)
    update()
    mediaQuery.addEventListener('change', update)
    return () => mediaQuery.removeEventListener('change', update)
  }, [])

  return mobile
}

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
}

export const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } },
}

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
}

type AnimatedTextProps = {
  text: string
  className?: string
  delay?: number
  inView?: boolean
  editableKey?: TranslationKey
  editableLabel?: string
}

export function AnimatedText({
  text,
  className = '',
  delay = 0,
  inView = false,
  editableKey,
  editableLabel,
}: AnimatedTextProps) {
  const reduceMotion = useReducedMotion()
  const { admin, editing } = useContent()
  const words = text.split(' ').filter(Boolean)

  if (admin && editing && editableKey) {
    return <EditableCopy k={editableKey} className={className} label={editableLabel ?? editableKey} />
  }

  if (reduceMotion) return <span className={className}>{text}</span>

  const trigger = inView
    ? { initial: 'hidden', whileInView: 'show', viewport: { once: true, amount: 0.35 } }
    : { initial: 'hidden', animate: 'show' }

  return (
    <m.span
      className={`animated-text ${className}`.trim()}
      {...trigger}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.045, delayChildren: delay } } }}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, index) => (
          <m.span
            key={`${word}-${index}`}
            className="animated-word"
            variants={{
              hidden: { opacity: 0, y: '0.45em' },
              show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] } },
            }}
          >
            {word}
          </m.span>
        ))}
      </span>
    </m.span>
  )
}

export function NumberTicker({ value }: { value: number }) {
  const reduceMotion = useReducedMotion()
  const [display, setDisplay] = useState(reduceMotion ? value : 0)
  const count = useMotionValue(reduceMotion ? value : 0)

  useMotionValueEvent(count, 'change', (latest) => setDisplay(Math.round(latest)))

  useEffect(() => {
    if (reduceMotion) {
      count.set(value)
      setDisplay(value)
      return
    }

    count.set(0)
    const controls = animate(count, value, { duration: 0.75, ease: [0.22, 1, 0.36, 1] })
    return () => controls.stop()
  }, [count, reduceMotion, value])

  return <span className="mono">{String(display).padStart(2, '0')}</span>
}
