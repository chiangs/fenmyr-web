import type { Handle } from 'remix/component'
import { css } from 'remix/component'

import { en } from '../../content/en.tsx'
import { routes } from '../../routes.ts'
import { absolute } from '../../site.ts'
import { ButtonLink } from '../../ui/button-link.tsx'
import { CopyLink } from './public/copy-link.tsx'

const { onPhone } = en

// What the hero and Install offer at 52rem and below in place of Download, since Fenmyr doesn't run on a phone: Star
// on GitHub, the main action, and Copy link, to open the page on a computer later, with one line saying so. `lineFirst`
// puts the line above the buttons, as Install does under its Lead. Wider screens don't show it.
export function OnPhone(handle: Handle<{ lineFirst?: boolean; center?: boolean }>) {
  return () => {
    let { lineFirst, center } = handle.props
    let line = <p mix={css({ maxWidth: '44rem', color: 'var(--ink-soft)', fontSize: '0.9375rem' })}>{onPhone.line}</p>
    return (
      <div
        mix={css({
          display: 'none',
          '@media (max-width: 52rem)': {
            display: 'grid',
            justifyItems: center ? 'center' : 'start',
            gap: '0.875rem',
            textAlign: center ? 'center' : 'start',
          },
        })}
      >
        {lineFirst ? line : null}
        <div mix={css({ display: 'flex', flexWrap: 'wrap', justifyContent: center ? 'center' : 'start', gap: '0.75rem' })}>
          <ButtonLink href="https://github.com/chiangs/fenmyr">{onPhone.star}</ButtonLink>
          <CopyLink url={absolute(routes.home.href())} label={onPhone.copy} copied={onPhone.copied} failed={onPhone.failed} />
        </div>
        {lineFirst ? null : line}
      </div>
    )
  }
}
