/**
 * 가격표 OCR 글자 → 상품명 (서버 /api/name, Claude)
 * 실패하거나 서버에 키가 없으면 null → 화면은 규칙으로 뽑은 이름을 그대로 쓴다.
 */
export async function fetchAiName(rawText: string, signal?: AbortSignal): Promise<string | null> {
  const text = rawText.trim()
  if (!text) return null
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null
  try {
    const resp = await fetch('/api/name', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal,
    })
    if (!resp.ok) return null
    const data = (await resp.json()) as { name?: unknown }
    return typeof data.name === 'string' && data.name.trim() ? data.name.trim() : null
  } catch {
    return null
  }
}
