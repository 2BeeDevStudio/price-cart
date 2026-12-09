import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * 상품번호 → 상품명 기억
 *
 * 가격표에는 상품번호나 바코드 숫자가 같이 찍혀 있다(코스트코는 상품번호).
 * 담기를 누를 때 그 번호와 최종 이름을 저장해 두고, 다음에 같은 번호가 찍히면
 * AI 를 부르지 않고 바로 그 이름을 쓴다. 사용자가 고친 이름이 그대로 이어진다.
 */

const MAX_ENTRIES = 600
/** 한 사진에 번호가 이보다 많으면 가격표가 여러 개 찍힌 것 → 기억하지 않는다 */
const MAX_CODES_TO_REMEMBER = 3

interface NameEntry {
  /** 상품명 */
  n: string
  /** 마지막으로 쓴 시각 */
  t: number
}

interface NamesState {
  byCode: Record<string, NameEntry>
  remember: (codes: string[], name: string) => void
  touch: (code: string) => void
}

/**
 * OCR 글자에서 상품번호·바코드로 보이는 숫자 뽑기.
 *  - 쉼표 없는 6~13자리 숫자 (가격은 쉼표가 있거나 5자리 이하)
 *  - 날짜(20261209 같은 8자리)와 가격 후보는 뺀다
 */
export function extractCodes(rawText: string, prices: number[] = []): string[] {
  const priceSet = new Set(prices.map(String))
  const out: string[] = []
  for (const m of rawText.matchAll(/(?<![\d,.])\d{6,13}(?![\d,.])/g)) {
    const code = m[0]
    if (priceSet.has(code)) continue
    if (/^(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])$/.test(code)) continue
    if (/^(\d)\1+$/.test(code)) continue // 000000 같은 것
    if (!out.includes(code)) out.push(code)
  }
  return out
}

export const useNames = create<NamesState>()(
  persist(
    (set) => ({
      byCode: {},
      remember: (codes, name) => {
        const n = name.trim()
        if (!n || codes.length === 0 || codes.length > MAX_CODES_TO_REMEMBER) return
        set((s) => {
          const next = { ...s.byCode }
          const now = Date.now()
          for (const c of codes) next[c] = { n, t: now }
          const keys = Object.keys(next)
          if (keys.length > MAX_ENTRIES) {
            keys
              .sort((a, b) => next[a].t - next[b].t)
              .slice(0, keys.length - MAX_ENTRIES)
              .forEach((k) => delete next[k])
          }
          return { byCode: next }
        })
      },
      touch: (code) =>
        set((s) => (s.byCode[code] ? { byCode: { ...s.byCode, [code]: { ...s.byCode[code], t: Date.now() } } } : s)),
    }),
    { name: 'pricecart-names-v1' },
  ),
)

/** 기억해 둔 이름 찾기 (없으면 null) */
export function recallName(codes: string[]): string | null {
  const { byCode, touch } = useNames.getState()
  for (const c of codes) {
    const e = byCode[c]
    if (e) {
      touch(c)
      return e.n
    }
  }
  return null
}
