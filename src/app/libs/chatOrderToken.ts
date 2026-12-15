import { createHmac, timingSafeEqual } from 'node:crypto'

const TOKEN_SCOPE = 'chat:orders:read'
const CART_TOKEN_SCOPE = 'chat:cart:read'
const TOKEN_TTL_SECONDS = 15 * 60

type OrderTokenPayload = {
  sub: string
  scope: typeof TOKEN_SCOPE
  exp: number
}

type CartTokenPayload = {
  sub: string
  scope: typeof CART_TOKEN_SCOPE
  exp: number
}

type ScopedTokenPayload = {
  sub: string
  scope: string
  exp: number
}

function getSecret() {
  const secret = process.env.BOTPRESS_ORDER_TOKEN_SECRET
  return secret && secret.length >= 32 ? secret : null
}

function sign(value: string, secret: string) {
  return createHmac('sha256', secret).update(value).digest('base64url')
}

export function issueChatOrderToken(userId: string) {
  const secret = getSecret()
  if (!secret) return null

  const payload: OrderTokenPayload = {
    sub: userId,
    scope: TOKEN_SCOPE,
    exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
  }
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const content = `v1.${encodedPayload}`
  return `${content}.${sign(content, secret)}`
}

export function issueChatCartToken(userId: string) {
  const secret = getSecret()
  if (!secret) return null

  const payload: CartTokenPayload = {
    sub: userId,
    scope: CART_TOKEN_SCOPE,
    exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
  }
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const content = `v1.${encodedPayload}`
  return `${content}.${sign(content, secret)}`
}

export function verifyChatOrderToken(token: string): string | null {
  return verifyScopedToken(token, TOKEN_SCOPE)
}

export function verifyChatCartToken(token: string): string | null {
  return verifyScopedToken(token, CART_TOKEN_SCOPE)
}

function verifyScopedToken(token: string, scope: typeof TOKEN_SCOPE | typeof CART_TOKEN_SCOPE): string | null {
  const secret = getSecret()
  if (!secret) return null

  const [version, encodedPayload, signature, extra] = token.split('.')
  if (version !== 'v1' || !encodedPayload || !signature || extra) return null

  const content = `${version}.${encodedPayload}`
  const expected = Buffer.from(sign(content, secret))
  const actual = Buffer.from(signature)
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString()) as Partial<ScopedTokenPayload>
    if (
      typeof payload.sub !== 'string' ||
      payload.scope !== scope ||
      typeof payload.exp !== 'number' ||
      payload.exp <= Math.floor(Date.now() / 1000)
    ) return null
    return payload.sub
  } catch {
    return null
  }
}
