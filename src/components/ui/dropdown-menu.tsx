import * as React from 'react'
import * as D from '@radix-ui/react-dropdown-menu'
import { cn } from '@/lib/utils'

const DropdownMenu = D.Root
const DropdownMenuTrigger = D.Trigger
const DropdownMenuSeparator = () => <D.Separator className="-mx-1 my-1 h-px bg-border" />

const DropdownMenuContent = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof D.Content>) => (
  <D.Portal>
    <D.Content
      sideOffset={6}
      className={cn('z-50 min-w-56 rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg', className)}
      {...props}
    />
  </D.Portal>
)
const DropdownMenuItem = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof D.Item>) => (
  <D.Item
    className={cn(
      'flex min-h-11 cursor-pointer select-none items-center gap-2 rounded-md px-3 text-sm outline-none focus:bg-accent [&_svg]:size-4',
      className,
    )}
    {...props}
  />
)

export { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator }
