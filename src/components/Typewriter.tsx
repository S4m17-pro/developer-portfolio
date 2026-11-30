import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

type TypewriterProps = {
  words: string[]
  speed?: number
  pause?: number
}

export function Typewriter({ words, speed = 55, pause = 1300 }: TypewriterProps) {
  const reduceMotion = useReducedMotion()
  const [wordIndex, setWordIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [deleting, setDeleting] = useState(false)

  const current = words[wordIndex] ?? ''

  useEffect(() => {
    if (reduceMotion || words.length === 0) return

    let delay = speed
    if (!deleting && charIndex === current.length) delay = pause
    if (deleting && charIndex === 0) delay = 220

    const timer = window.setTimeout(() => {
      if (!deleting && charIndex === current.length) {
        setDeleting(true)
        return
      }
      if (deleting && charIndex === 0) {
        setDeleting(false)
        setWordIndex((index) => (index + 1) % words.length)
        return
      }
      setCharIndex((index) => index + (deleting ? -1 : 1))
    }, delay)

    return () => window.clearTimeout(timer)
  }, [charIndex, current, deleting, pause, reduceMotion, speed, words.length])

  if (reduceMotion || words.length === 0) {
    return <span>{words[0] ?? ''}</span>
  }

  return (
    <span className="typewriter">
      <span className="sr-only">{words.join(', ')}</span>
      <span aria-hidden="true">{current.slice(0, charIndex)}</span>
      <span className="typewriter-cursor" aria-hidden="true" />
    </span>
  )
}
