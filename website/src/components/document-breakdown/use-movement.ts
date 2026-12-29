'use client'

import { useEffect, useState } from 'react'
import { useReducedMotion } from '@/hooks/use-reduced-motion'

const MOVE_MS = 600

export type PlanScene<S> = (shown: S, target: S) => (time: number) => S

export function useMovement<S>(
  target: S,
  space: object,
  plan: PlanScene<S>
): S {
  const reduced = useReducedMotion()
  const [state, setState] = useState({
    target,
    space,
    shown: target,
    sceneAt: null as ((time: number) => S) | null,
  })
  let current = state
  if (state.target !== target) {
    const sceneAt =
      reduced || state.space !== space ? null : plan(state.shown, target)
    current = { target, space, shown: sceneAt ? sceneAt(0) : target, sceneAt }
    setState(current)
  }

  const { sceneAt } = current
  useEffect(() => {
    if (!sceneAt) return
    let began: number | undefined
    let request = requestAnimationFrame(function step(now) {
      began ??= now
      const time = (now - began) / MOVE_MS
      setState((latest) => {
        if (latest.sceneAt !== sceneAt) return latest
        return time < 1
          ? { ...latest, shown: sceneAt(time) }
          : { ...latest, shown: latest.target, sceneAt: null }
      })
      if (time < 1) request = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(request)
  }, [sceneAt])

  return current.shown
}
