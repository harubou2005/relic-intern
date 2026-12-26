import * as React from 'react'
import * as A from '@radix-ui/react-alert-dialog'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const AlertDialog = A.Root
const AlertDialogTrigger = A.Trigger

const AlertDialogContent = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof A.Content>) => (
  <A.Portal>
    <A.Overlay className="fixed inset-0 z-50 bg-ink/60" />
    <A.Content
      className={cn(
        'fixed left-1/2 top-1/2 z-50 grid w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-4 rounded-2xl bg-white p-6 shadow-xl',
        className,
      )}
      {...props}
    />
  </A.Portal>
)
const AlertDialogTitle = (p: React.ComponentPropsWithoutRef<typeof A.Title>) => (
  <A.Title className="text-lg font-bold" {...p} />
)
const AlertDialogDescription = (p: React.ComponentPropsWithoutRef<typeof A.Description>) => (
  <A.Description className="text-sm leading-relaxed text-muted-foreground" {...p} />
)
const AlertDialogFooter = (p: React.HTMLAttributes<HTMLDivElement>) => (
  <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end" {...p} />
)
const AlertDialogAction = (p: React.ComponentPropsWithoutRef<typeof A.Action>) => (
  <A.Action className={buttonVariants()} {...p} />
)
const AlertDialogCancel = (p: React.ComponentPropsWithoutRef<typeof A.Cancel>) => (
  <A.Cancel className={buttonVariants({ variant: 'outline' })} {...p} />
)

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
}
