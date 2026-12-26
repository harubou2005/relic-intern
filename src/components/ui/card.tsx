import * as React from 'react'
import { cn } from '@/lib/utils'

type Div = React.HTMLAttributes<HTMLDivElement>

const Card = React.forwardRef<HTMLDivElement, Div>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('rounded-xl border bg-card text-card-foreground', className)} {...props} />
))
Card.displayName = 'Card'

const CardHeader = ({ className, ...props }: Div) => (
  <div className={cn('flex flex-col gap-1 p-5 pb-3', className)} {...props} />
)
const CardTitle = ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h2 className={cn('text-lg font-bold leading-snug', className)} {...props} />
)
const CardDescription = ({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn('text-sm leading-relaxed text-muted-foreground', className)} {...props} />
)
const CardContent = ({ className, ...props }: Div) => <div className={cn('p-5 pt-0', className)} {...props} />

export { Card, CardHeader, CardTitle, CardDescription, CardContent }
