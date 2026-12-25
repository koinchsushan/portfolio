import type { ButtonHTMLAttributes } from 'react'

/** The one button style under every scene. `waiting` keeps keyboard focus,
 *  which `disabled` would drop halfway through an animation. */
export function SceneButton({
  label,
  waiting = false,
  solid = false,
  ...rest
}: { label: string; waiting?: boolean; solid?: boolean } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>) {
  return (
    <button
      type="button"
      aria-disabled={waiting || undefined}
      className={`stretch-link stretch-button ${solid ? '' : 'is-quiet'} press inline-grid cursor-pointer text-14 aria-disabled:cursor-default aria-disabled:opacity-60 sm:text-16`}
      data-label={label}
      {...rest}
    >
      <span>{label}</span>
    </button>
  )
}
