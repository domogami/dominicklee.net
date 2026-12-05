import { useIsSlideActive, useNav, useSlideContext } from '@slidev/client'
import { computed, ref, watch, type InjectionKey, type Ref } from 'vue'

export const slideVisibleKey: InjectionKey<Readonly<Ref<boolean>>> = Symbol('slideVisible')

const visibleThreshold = 0.5

export function useSlideVisibility(element: Readonly<Ref<HTMLElement | null>>) {
  const { $renderContext } = useSlideContext()
  const { isPrintMode } = useNav()
  const isActive = useIsSlideActive()
  const visible = ref(false)

  const playbackElement = computed(() => {
    const context = $renderContext.value
    return isActive.value && !isPrintMode.value && (context === 'slide' || context === 'presenter')
      ? element.value
      : null
  })

  watch(playbackElement, (target, _, onCleanup) => {
    visible.value = false
    if (!target)
      return

    let inView = typeof IntersectionObserver === 'undefined'
    const updateVisibility = () => {
      visible.value = inView && !document.hidden
    }

    // An implicit root also clips this slide to an embedding page's viewport.
    const observer = inView ? undefined : new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= visibleThreshold
      updateVisibility()
    }, { threshold: visibleThreshold })
    observer?.observe(target)
    document.addEventListener('visibilitychange', updateVisibility)
    updateVisibility()

    onCleanup(() => {
      observer?.disconnect()
      observer?.takeRecords()
      document.removeEventListener('visibilitychange', updateVisibility)
    })
  }, { flush: 'post' })

  return visible
}
