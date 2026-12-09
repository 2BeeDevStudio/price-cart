/* 예산 사용률(total/budget)에 따라 oklch의 hue만 이동시켜 색을 만든다.
 *  - 명도(L)·채도(C)는 고정 → 텍스트 대비 안정
 *  - 여유(그린) → 임박(앰버) → 경고(오렌지) → 초과(레드)
 *  - 하나의 hue로 큰 숫자·진행바·뱃지·글로우·남은금액을 모두 파생
 */

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function budgetRatio(total: number, budget: number): number {
  return budget > 0 ? total / budget : 0
}

/** 사용률 → hue(도). 그린 150 → 앰버 90 → 오렌지 55 → 레드 27 */
export function budgetHue(ratio: number): number {
  if (ratio <= 0.6) return 150
  if (ratio <= 0.85) return lerp(150, 90, (ratio - 0.6) / 0.25)
  if (ratio <= 1.0) return lerp(90, 55, (ratio - 0.85) / 0.15)
  return lerp(55, 27, Math.min(1, (ratio - 1.0) / 0.3))
}

export type BudgetLabel = '여유' | '임박' | '경고' | '초과'

export interface BudgetStyle {
  hue: number
  /** 큰 숫자·진행바·남은금액 텍스트 */
  strong: string
  /** 카드 배경 글로우 / 뱃지 배경 (아주 연함) */
  soft: string
  /** soft 위 텍스트 */
  softText: string
  /** 남색 카드 위 진행바·글씨: 여유면 로고 라임, 임박부터 앰버→오렌지→레드 (밝게) */
  onDark: string
  label: BudgetLabel
}

export function budgetStyle(total: number, budget: number): BudgetStyle {
  const ratio = budgetRatio(total, budget)
  const h = budgetHue(ratio).toFixed(1)
  const label: BudgetLabel =
    ratio >= 1 ? '초과' : ratio >= 0.85 ? '경고' : ratio >= 0.6 ? '임박' : '여유'
  return {
    hue: Number(h),
    strong: `oklch(0.60 0.17 ${h})`,
    soft: `oklch(0.965 0.035 ${h})`,
    softText: `oklch(0.46 0.14 ${h})`,
    onDark: ratio < 0.6 ? '#CCF955' : `oklch(0.80 0.16 ${h})`,
    label,
  }
}

/**
 * 예산 사용률(%)별 한마디. 경계는 "그 값 이하"까지 (20% = 1~20%, 20.5% = 21~40%)
 *  0% 딱 0원일 때 · 100% 딱 예산만큼일 때만 따로
 */
const BUDGET_MESSAGES: [number, string][] = [
  [20, '좋아. 아직 이성을 잃지 않았어.'],
  [40, '괜찮아. 아직 정신 차릴 기회 있음.'],
  [60, '슬슬 장바구니 좀 의심해 봐.'],
  [70, '이 정도면 충분하지 않아?'],
  [80, '그만 담아. 집에 가도 되겠어.'],
  [90, '정신 차려 이 친구야.'],
]

export function budgetMessage(total: number, budget: number): string {
  if (budget <= 0) return ''
  if (total <= 0) return '아직 아무것도 안 샀네. 훌륭해.'
  if (total === budget) return '예산 끝. 이제 구경만 해.'
  const pct = (total / budget) * 100
  for (const [max, msg] of BUDGET_MESSAGES) if (pct <= max) return msg
  if (pct < 100) return '좋은 말로 할 때 빼고 넣어라.'
  if (pct <= 120) return '축하해. 예산 초과했어.'
  if (pct <= 150) return '장 보러 온 거야, 돈 쓰러 온 거야?'
  return '이쯤 되면 장바구니가 아니라 사고뭉치야.'
}
