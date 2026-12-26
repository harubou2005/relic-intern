import * as React from 'react'
import * as T from '@radix-ui/react-tabs'
import { cn } from '@/lib/utils'

const Tabs = T.Root
const TabsList = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof T.List>) => (
  <T.List className={cn('flex gap-1 rounded-xl bg-secondary p-1', className)} {...props} />
)
const TabsTrigger = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof T.Trigger>) => (
  <T.Trigger
    className={cn(
      'min-h-11 flex-1 rounded-lg px-1 text-xs min-[420px]:px-3 min-[420px]:text-sm font-bold text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:bg-white data-[state=active]:text-foreground data-[state=active]:shadow-sm sm:text-base',
      className,
    )}
    {...props}
  />
)
const TabsContent = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof T.Content>) => (
  <T.Content className={cn('mt-5 focus-visible:outline-none', className)} {...props} />
)

export { Tabs, TabsList, TabsTrigger, TabsContent }
