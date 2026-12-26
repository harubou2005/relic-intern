import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export function Logo({ to = '/', className }: { to?: string; className?: string }) {
  return (
    <Link
      to={to}
      className={cn(
        'inline-flex items-center gap-2 whitespace-nowrap rounded-md font-round text-lg font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className,
      )}
    >
      <img src="/favicon.svg" alt="" className="size-8" />
      それ、ホント？
    </Link>
  )
}
