import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

const badgeVariants = cva(
  'inline-flex min-h-6 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-xs font-medium uppercase leading-4 tracking-[0.08em]',
  {
    variants: {
      variant: {
        default: 'border-brand bg-brand text-paper',
        outline: 'border-rule bg-transparent text-ink-soft',
        muted: 'border-transparent bg-surface-2 text-muted',
        accent: 'border-accent bg-accent text-paper',
        late: 'border-late bg-late text-paper',
      },
    },
    defaultVariants: { variant: 'outline' },
  },
)

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { badgeVariants }
