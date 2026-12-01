import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-pink-deep text-white hover:bg-[#d96a8b]',
  secondary: 'bg-cream text-cocoa ring-2 ring-cocoa/15 hover:bg-white',
  ghost: 'bg-transparent text-cocoa-soft shadow-none hover:text-cocoa',
}

export function CozyButton({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`cursor-pointer rounded-full px-7 py-3 text-lg font-extrabold shadow-cozy transition
        active:translate-y-0.5 active:shadow-cozy-press disabled:cursor-not-allowed disabled:opacity-50
        focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-lavender-deep
        ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
