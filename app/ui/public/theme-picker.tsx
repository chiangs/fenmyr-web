import { clientEntry, on, ref } from 'remix/component'
import type { Handle } from 'remix/component'

import { glide } from './glide.ts'
import { buttonStyle, hidden, panelStyle, rootStyle, segGlide, segStyle, swatchesStyle } from './theme-picker-style.ts'

type Mode = 'light' | 'dark'

export interface ThemePickerGroup {
  mode: Mode
  label: string
  choices: { id: string; name: string }[]
}

export interface ThemePickerProps {
  label: string
  system: string
  groups: ThemePickerGroup[]
  storageKey: string
  // the theme the page draws in each mode as it follows the system
  systemThemes: Record<Mode, string>
}

function systemMode(): Mode {
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function near(element: Element | null) {
  if (!element) return false
  let { top, bottom } = element.getBoundingClientRect()
  return bottom > -innerHeight && top < innerHeight * 2
}

// loads the pictures the next theme shows: a screenshot's version for the theme, and any other picture's for its mode
async function loadScreenshots(theme: string, mode: Mode) {
  let images = Array.from(
    document.querySelectorAll<HTMLImageElement>(`picture[data-variant="${theme}"] img, img[data-variant="${mode}"]`),
  ).filter((image) => near(image.closest('picture')?.parentElement ?? image.parentElement))
  for (let image of images) image.loading = 'eager'
  await Promise.race([
    Promise.allSettled(images.map((image) => image.decode())),
    new Promise((resolve) => setTimeout(resolve, 800)),
  ])
}

function save(key: string, id: string) {
  try {
    if (id) localStorage.setItem(key, id)
    else localStorage.removeItem(key)
  } catch {}
}

export const ThemePicker = clientEntry(import.meta.url, function ThemePicker(handle: Handle<ThemePickerProps>) {
  let selected = typeof document === 'undefined' ? '' : (document.documentElement.dataset.theme ?? '')
  let latest = 0
  let seg: HTMLElement | undefined
  // sends the mode's pill to the checked mode: gliding when chosen, and still as the picker opens
  let placeSeg = (still = false) => {
    if (seg) glide(seg, seg.querySelector<HTMLElement>('label:has(:checked)'), still)
  }

  async function choose(id: string, mode: Mode | null) {
    let ticket = ++latest
    selected = id
    handle.update()
    save(handle.props.storageKey, id)
    let apply = () => {
      let root = document.documentElement
      if (mode) {
        root.dataset.theme = id
        root.dataset.mode = mode
      } else {
        delete root.dataset.theme
        delete root.dataset.mode
      }
    }
    if (typeof document.startViewTransition !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      apply()
      return
    }
    let next = mode ?? systemMode()
    await loadScreenshots(id || handle.props.systemThemes[next], next)
    if (ticket !== latest) return
    document.startViewTransition(apply).ready.catch(() => {})
  }

  // which mode's themes the swatches show: the chosen theme's, or with System the system's
  function viewed(): Mode {
    let group = handle.props.groups.find((each) => each.choices.some((choice) => choice.id === selected))
    if (group) return group.mode
    return typeof matchMedia === 'function' ? systemMode() : 'light'
  }

  // Light or Dark keeps the chosen theme when it is already of that mode, and otherwise takes the mode's first theme
  function chooseMode(mode: Mode | null) {
    if (!mode) return choose('', null)
    if (viewed() === mode && selected) return
    let first = handle.props.groups.find((group) => group.mode === mode)?.choices[0]
    if (first) return choose(first.id, mode)
  }

  return () => {
    let { label, system, groups } = handle.props
    let view = viewed()
    handle.queueTask(() => placeSeg())
    let modes = [...groups.map((group) => ({ value: group.mode, label: group.label, mode: group.mode })), { value: 'system', label: system, mode: null }]

    return (
      <div mix={rootStyle}>
        <button type="button" popovertarget="theme-picker" aria-label={label} mix={buttonStyle}>
          <svg viewBox="0 0 24 24" width={22} height={22} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.8}>
            <circle cx="12" cy="12" r="8" />
            <path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" />
          </svg>
        </button>
        <div
          id="theme-picker"
          popover
          mix={[
            panelStyle,
            on('toggle', (event) => {
              if (!event.currentTarget.matches(':popover-open')) return
              // the system may have changed its mode since the picker last drew
              handle.update().then(() => placeSeg(true))
              let checked = event.currentTarget.querySelector('[name="theme"]:checked, [name="theme-mode"]:checked')
              if (checked instanceof HTMLElement) checked.focus()
            }),
          ]}
        >
          <fieldset>
            <legend mix={hidden}>{label}</legend>
            <div mix={[segStyle, segGlide, ref((node) => (seg = node))]}>
              {modes.map((each) => (
                <label key={each.value}>
                  <input
                    type="radio"
                    name="theme-mode"
                    value={each.value}
                    autocomplete="off"
                    checked={each.mode ? selected !== '' && view === each.mode : selected === ''}
                    mix={[hidden, on('change', () => chooseMode(each.mode))]}
                  />
                  <span>{each.label}</span>
                </label>
              ))}
            </div>
            {groups.map((group) => (
              <fieldset key={group.mode} hidden={group.mode !== view}>
                <legend mix={hidden}>{group.label}</legend>
                <div mix={swatchesStyle}>
                  {group.choices.map((choice) => (
                    <label key={choice.id}>
                      <input
                        type="radio"
                        name="theme"
                        value={choice.id}
                        autocomplete="off"
                        checked={selected === choice.id}
                        mix={[hidden, on('change', () => choose(choice.id, group.mode))]}
                      />
                      <span>
                        <span data-theme={choice.id} />
                      </span>
                      <span>{choice.name}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </fieldset>
        </div>
      </div>
    )
  }
})
