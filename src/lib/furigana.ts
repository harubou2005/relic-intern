/** 「{漢字|かんじ}」記法を分解する */
export function parseFurigana(text: string): { base: string; ruby?: string }[] {
  return text
    .split(/(\{[^|}]+\|[^}]+\})/)
    .filter(Boolean)
    .map((part) => {
      const m = part.match(/^\{([^|}]+)\|([^}]+)\}$/)
      return m ? { base: m[1], ruby: m[2] } : { base: part }
    })
}

/** ふりがなを取りのぞいた文字列（先生画面・CSV・aria-label 用） */
export const plain = (text: string) => text.replace(/\{([^|}]+)\|[^}]+\}/g, '$1')
