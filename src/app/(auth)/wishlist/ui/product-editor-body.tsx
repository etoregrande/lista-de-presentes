'use client'

import { useEffect, useRef, type ReactNode } from 'react'

export function ProductEditorBody({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const body = ref.current
    const viewport = window.visualViewport
    if (!body?.closest('[data-vaul-drawer-direction="bottom"]') || !viewport)
      return

    let frame = 0
    function schedule() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(sync)
    }
    function sync() {
      if (!body || !viewport) return
      // Safari can pan the visual viewport until its bottom meets the footer.
      // Its loss of height still identifies the keyboard in that position.
      const keyboardOpen =
        document.documentElement.clientHeight -
          viewport.height * viewport.scale >
        100
      body.toggleAttribute('data-keyboard-open', keyboardOpen)
      const bounds = body.getBoundingClientRect()
      const visibleBottom = Math.min(
        bounds.bottom,
        viewport.offsetTop + viewport.height
      )
      const covered = Math.max(0, bounds.bottom - visibleBottom)
      // Allow even the last field to scroll above the keyboard, leaving the footer anchored.
      body.style.paddingBottom = covered ? `${covered + 12}px` : ''
      const field = document.activeElement
      if (
        !keyboardOpen ||
        !body.contains(field) ||
        !field?.matches('input, textarea')
      )
        return
      const rect = field.getBoundingClientRect()
      const top = Math.max(bounds.top, viewport.offsetTop) + 12
      if (rect.bottom > visibleBottom - 12)
        body.scrollTop += rect.bottom - visibleBottom + 12
      else if (rect.top < top) body.scrollTop += rect.top - top
    }

    schedule()
    viewport.addEventListener('resize', schedule)
    viewport.addEventListener('scroll', schedule)
    body.addEventListener('focusin', schedule)
    return () => {
      cancelAnimationFrame(frame)
      viewport.removeEventListener('resize', schedule)
      viewport.removeEventListener('scroll', schedule)
      body.removeEventListener('focusin', schedule)
      body.style.paddingBottom = ''
      body.removeAttribute('data-keyboard-open')
    }
  }, [])

  return (
    <div
      ref={ref}
      className="product-dialog-body min-h-0 flex-1 overflow-y-auto"
    >
      {children}
    </div>
  )
}
