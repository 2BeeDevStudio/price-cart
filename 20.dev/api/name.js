// Vercel Serverless Function: 가격표 OCR 글자에서 상품명만 뽑기 (Claude)
// API 키(ANTHROPIC_API_KEY)는 서버에만 둔다.
//
// 요청:  POST /api/name   { text: "<Vision 이 읽은 가격표 글자 전체>" }
// 응답:  200 { name: "커클랜드 유기농 아몬드 1.36kg" }   (못 찾으면 name: "")
//        501 키 없음 → 클라이언트는 예전 규칙(guessProductName) 결과를 그대로 쓴다
//
// 사진은 보내지 않는다. Vision 이 이미 읽은 글자만 보내서 이름만 받는다.

import Anthropic from '@anthropic-ai/sdk'

const MODEL = process.env.NAME_MODEL || 'claude-haiku-5-5'
const MAX_TEXT = 3000
const MAX_NAME = 40

const SYSTEM = [
  '한국 마트 가격표 사진을 OCR로 읽은 글자가 주어진다. 이 가격표의 상품명만 뽑는다.',
  '- 브랜드와 상품명을 쓰고, 가격표에 용량이나 개수(500g, 2입 등)가 있으면 뒤에 붙인다.',
  '- 가격, 단위가격(100g당 등), 원산지, 보관방법, 행사·할인 문구, 상품번호, 바코드, 매장 안내 문구는 뺀다.',
  '- 상품명이 두 줄로 나뉘어 있으면 이어 붙인다.',
  '- 사진에 가격표가 여러 개 찍혔으면 가장 크게 찍힌 가격과 같은 가격표의 상품명을 고른다.',
  '- 오타가 분명하면 고쳐도 되지만, 글자에 없는 상품명을 지어내지 않는다. 확실하지 않으면 빈 문자열을 낸다.',
  '- 영어 이름과 한글 이름이 같이 있으면 한글 이름을 쓴다.',
].join('\n')

const SCHEMA = {
  type: 'object',
  properties: { name: { type: 'string' } },
  required: ['name'],
  additionalProperties: false,
}

/** 이름 문자열 정리 (앞뒤 기호, 길이) */
export function cleanName(s) {
  if (typeof s !== 'string') return ''
  return s
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[^0-9A-Za-z가-힣(]+/, '')
    .replace(/[^0-9A-Za-z가-힣)\]%]+$/, '')
    .slice(0, MAX_NAME)
}

/** Claude 응답에서 name 꺼내기. 거절이나 잘림이면 '' */
export function nameFromMessage(msg) {
  if (!msg || msg.stop_reason === 'refusal' || msg.stop_reason === 'max_tokens') return ''
  for (const block of msg.content ?? []) {
    if (block.type !== 'text') continue
    try {
      return cleanName(JSON.parse(block.text).name)
    } catch {
      return ''
    }
  }
  return ''
}

export async function extractName(client, text) {
  const msg = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
    system: SYSTEM,
    messages: [{ role: 'user', content: `<ocr>\n${text}\n</ocr>` }],
  })
  return nameFromMessage(msg)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'POST only' })
    return
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    res.status(501).json({ error: 'ANTHROPIC_API_KEY 환경변수가 없습니다.' })
    return
  }

  let text
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    text = body && typeof body.text === 'string' ? body.text.trim() : ''
  } catch {
    text = ''
  }
  if (!text) {
    res.status(400).json({ error: 'text 가 필요합니다.' })
    return
  }

  try {
    // 스캔 화면에서 기다리는 요청이라 짧게: 8초, 재시도 1번
    const client = new Anthropic({ timeout: 8000, maxRetries: 1 })
    const name = await extractName(client, text.slice(0, MAX_TEXT))
    res.status(200).json({ name })
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) {
      res.status(429).json({ error: 'rate limited' })
    } else if (e instanceof Anthropic.APIConnectionError) {
      res.status(504).json({ error: 'connection' })
    } else if (e instanceof Anthropic.APIError) {
      res.status(502).json({ error: 'Claude API 오류', status: e.status })
    } else {
      res.status(500).json({ error: String(e) })
    }
  }
}
