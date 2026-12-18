import { measureElement, type DOMElement } from 'ink'
import { createContext, useContext, useLayoutEffect, useRef } from 'react'

export type Pressable = { node: DOMElement; onPress: () => unknown }
type Cell = { x: number; y: number }

// Where each button drawn leaves its place and what it does; null where nothing is pressed, as piped.
export const PressablesContext = createContext<Set<Pressable> | null>(null)

export const usePressable = (onPress: () => unknown) => {
  const pressables = useContext(PressablesContext)
  const ref = useRef<DOMElement | null>(null)
  useLayoutEffect(() => {
    const node = ref.current
    if (pressables === null || node === null) return
    const pressable = { node, onPress }
    pressables.add(pressable)
    return () => void pressables.delete(pressable)
  }, [pressables, onPress])
  return ref
}

const isWithin = (node: DOMElement, ancestor: DOMElement | null) => {
  for (let at: DOMElement | undefined = node; at !== undefined; at = at.parentNode) if (at === ancestor) return true
  return false
}

const covers = (node: DOMElement, { x, y }: Cell) => {
  const box = measureElement(node)
  return x >= box.x && x < box.x + box.width && y >= box.y && y < box.y + box.height
}

export const isInViewport = (viewport: DOMElement | null, cell: Cell) => viewport !== null && covers(viewport, cell)

// measureElement leaves out how far the viewport scrolled, and a button scrolled out of it keeps a
// place, under the header or the keys: only those on the cell's side of the viewport are looked at.
export const pressableAt = (pressables: Iterable<Pressable>, viewport: DOMElement | null, offset: number, cell: Cell) => {
  const isScrolled = isInViewport(viewport, cell)
  const laidOut = isScrolled ? { x: cell.x, y: cell.y + offset } : cell
  return [...pressables].find(({ node }) => isWithin(node, viewport) === isScrolled && covers(node, laidOut))
}
