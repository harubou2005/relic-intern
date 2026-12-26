import { Label, Switch } from '@/components/ui/form-controls'
import { useSession } from '@/store/session'

export function FuriganaSwitch() {
  const { furigana, setFurigana } = useSession()
  return (
    <div className="flex items-center gap-2">
      <Label htmlFor="furigana" className="whitespace-nowrap max-sm:text-xs">
        ふりがな
      </Label>
      <Switch id="furigana" checked={furigana} onCheckedChange={setFurigana} />
    </div>
  )
}
