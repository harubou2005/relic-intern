import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const pop = 'border-b-4 font-round font-extrabold active:translate-y-0.5 active:border-b-2 disabled:active:translate-y-0'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-board-deep',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-input bg-white hover:bg-accent',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-accent',
        ghost: 'hover:bg-accent',
        link: 'text-primary underline underline-offset-4',
        // 児童画面用：押した感触のある立体ボタン
        ink: `${pop} border-black/40 bg-ink text-white hover:bg-ink/90`,
        paper: `${pop} border-2 border-b-4 border-ink/20 bg-white text-ink hover:bg-paper`,
        doubt: `${pop} border-doubt-deep bg-doubt text-white hover:bg-doubt/90`,
        research: `${pop} border-research-deep bg-research text-white hover:bg-research/90`,
        explain: `${pop} border-explain-deep bg-explain text-white hover:bg-explain/90`,
      },
      size: {
        default: 'min-h-11 px-4 py-2',
        sm: 'min-h-9 rounded-md px-3 py-1 text-sm',
        lg: 'min-h-12 px-6 py-2 text-base',
        xl: 'min-h-14 rounded-2xl px-7 py-2.5 text-lg [&_svg]:size-5',
        icon: 'size-11',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : (type ?? 'button')}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    )
  },
)
Button.displayName = 'Button'

export { Button, buttonVariants }
