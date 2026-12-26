import * as React from 'react'
import * as TG from '@radix-ui/react-toggle-group'
import { cn } from '@/lib/utils'

const ToggleGroup = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof TG.Root>) => (
  <TG.Root className={cn('flex flex-wrap gap-2', className)} {...props} />
)
const ToggleGroupItem = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof TG.Item>) => (
  <TG.Item
    className={cn(
      'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border-2 border-ink/20 bg-white px-3 py-1 text-sm font-bold transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 data-[state=on]:border-ink data-[state=on]:bg-ink data-[state=on]:text-white [&_svg]:size-4',
      className,
    )}
    {...props}
  />
)

export { ToggleGroup, ToggleGroupItem }
