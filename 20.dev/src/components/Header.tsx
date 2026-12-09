import { useCart, selectTotal, selectCount, selectSavings } from '../store/cart'
import { formatWon } from '../lib/format'
import { budgetStyle, budgetRatio, budgetMessage } from '../lib/budgetColor'
import { useList } from '../store/list'
import { useFamily } from '../store/family'
import { useTogether, peopleSummary } from '../store/together'
import { UsersIcon } from './TogetherBits'

interface HeaderProps {
  onReset: () => void
  onPickStore: () => void
  onOpenHistory: () => void
  onEditBudget: () => void
  onOpenTogether: () => void
}

export default function Header({ onReset, onPickStore, onOpenHistory, onEditBudget, onOpenTogether }: HeaderProps) {
  const shared = useList((s) => s.shareId != null)
  const together = useTogether((s) => s.sid != null)
  const deviceId = useFamily((s) => s.deviceId)
  const items = useCart((s) => s.items)
  const people = together ? peopleSummary(items, deviceId) : []
  const total = useCart(selectTotal)
  const count = useCart(selectCount)
  const savings = useCart(selectSavings)
  const budget = useCart((s) => s.budget)
  const storeName = useCart((s) => s.storeName)
  const hasItems = useCart((s) => s.items.length > 0)

  const bs = budget != null ? budgetStyle(total, budget) : null
  const remaining = budget != null ? budget - total : 0
  const over = remaining < 0
  const pct =
    budget != null && budget > 0 ? Math.min(100, Math.round(budgetRatio(total, budget) * 100)) : 0
  // 글자로 보여줄 실제 사용률 (100% 넘어도 그대로)
  const usedPct = budget != null && budget > 0 ? Math.round(budgetRatio(total, budget) * 100) : 0

  return (
    <div className="safe-top">
      {/* 슬로건 띠 */}
      <div className="bg-ink px-5 py-2 text-center text-xs font-bold tracking-tight text-lime">
        그거 대용량 아냐. 과소비야.
      </div>

      <div className="px-5 pt-4">
        {/* 상단: 이름 + 마트 + 액션 */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex flex-none items-center gap-1.5">
              <img src="/logo-badge.png" alt="" width={36} height={36} className="h-9 w-9 flex-none" />
              <span className="text-[22px] font-black tracking-tighter text-ink">그걸왜사</span>
            </span>
            <button
              onClick={onPickStore}
              className="inline-flex min-w-0 items-center gap-1 rounded-full border-[1.5px] border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink active:bg-stone-100"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5 flex-none text-red-500">
                <path d="M12 21s-6-5.4-6-10.5A6 6 0 0 1 18 10.5C18 15.6 12 21 12 21Z" fill="currentColor" />
                <circle cx="12" cy="10.5" r="2.2" fill="white" />
              </svg>
              <span className="truncate">{storeName || '마트 선택'}</span>
            </button>
          </div>
          <div className="flex flex-none items-center gap-1.5">
            {hasItems && (
              <button
                onClick={onReset}
                aria-label="비우기"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-stone-500 shadow-card active:bg-stone-100"
              >
                <svg viewBox="0 0 24 24" fill="none" className="h-[18px] w-[18px]">
                  <path d="M6 7h12M9 7V5h6v2M8 7l1 12h6l1-12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            )}
            {shared && (
              <button
                onClick={onOpenTogether}
                aria-label="같이 장보기"
                className={`flex h-9 w-9 items-center justify-center rounded-full ${
                  together ? 'bg-lime text-ink shadow-line active:bg-lime-dark' : 'bg-white text-stone-600 shadow-card active:bg-stone-100'
                }`}
              >
                <UsersIcon />
              </button>
            )}
            <button
              onClick={onOpenHistory}
              className="h-9 rounded-full bg-white px-3 text-xs font-bold text-stone-600 shadow-card active:bg-stone-100"
            >
              지난 기록
            </button>
          </div>
        </div>

        {/* 주인공 카드: 흰 바탕 + 굵은 검정 선. 예산 상태는 진행바·남은 금액 색으로 */}
        <div className="mt-4 rounded-[22px] bg-white p-5 shadow-hero">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="truncate text-xs font-semibold text-stone-500">오늘 장바구니 예상 결제금액</span>
              {together && (
                <button
                  onClick={onOpenTogether}
                  className="inline-flex flex-none items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-[11px] font-bold text-lime active:bg-black"
                >
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime" />
                  같이 장보는 중
                </button>
              )}
            </div>
            <span className="flex-none rounded-md border-[1.5px] border-ink bg-lime px-2 py-0.5 text-[11px] font-bold text-ink tabular-nums">
              상품 {count}개
            </span>
          </div>

          <div className="mt-3 flex items-end justify-between gap-2">
            <div className="min-w-0 truncate font-num text-[34px] font-bold leading-none tracking-tight text-ink">
              {formatWon(total)}
            </div>
            {budget != null && (
              <button
                onClick={onEditBudget}
                className="flex-none rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-600 tabular-nums active:bg-stone-200"
              >
                예산 {formatWon(budget)}
              </button>
            )}
          </div>

          {(people.length > 1 || savings > 0) && (
            <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-stone-500 tabular-nums">
              {people.length > 1 && (
                <span className="truncate">{people.map((p) => `${p.label} ${p.count}`).join(' · ')}</span>
              )}
              {savings > 0 && (
                <span className="flex-none text-emerald-600">
                  {people.length > 1 ? '· ' : ''}행사로 {formatWon(savings)} 아낌
                </span>
              )}
            </div>
          )}

          {/* 예산 */}
          {bs ? (
            <>
              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, background: bs.label === '여유' ? '#141414' : bs.strong }}
                />
              </div>
              {/* 사용률별 한마디 */}
              <div
                className="mt-2.5 text-[15px] font-bold leading-snug tracking-tight transition-colors duration-500"
                style={{ color: bs.label === '여유' ? '#141414' : bs.softText }}
              >
                {budgetMessage(total, budget!)}
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 text-xs tabular-nums">
                <span className={`truncate font-semibold ${over ? 'text-red-600' : 'text-stone-500'}`}>
                  {over ? `${formatWon(-remaining)} 초과` : `${formatWon(remaining)} 남음`}
                </span>
                <span className={`flex-none font-bold ${over ? 'text-red-600' : 'text-stone-500'}`}>{usedPct}% 씀</span>
              </div>
            </>
          ) : (
            <button
              onClick={onEditBudget}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-sm font-bold text-ink shadow-line active:bg-lime-dark"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2" />
                <circle cx="12" cy="12" r="3" fill="currentColor" />
              </svg>
              예산 정하기
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
