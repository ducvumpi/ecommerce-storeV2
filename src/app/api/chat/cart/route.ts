import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createSupabaseServer } from '@/app/libs/supabaseServer'
import { verifyChatCartToken, verifyChatOrderToken } from '@/app/libs/chatOrderToken'

const privateHeaders = { 'Cache-Control': 'private, no-store' }

/**
 * Returns only the current authenticated user's cart summary. Botpress uses a
 * short-lived signed read capability; user IDs supplied by the client are
 * never accepted as authority.
 */
export async function GET(request: Request) {
  let supabase = await createSupabaseServer()
  const { data: { user } } = await supabase.auth.getUser()
  let authorizedUserId = user?.id ?? null
  let usesChatCapability = false

  if (!user) {
    const bearer = request.headers.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1]
    // Older Botpress conversations may still carry the order-read capability
    // from before the dedicated cart capability was added. Both capabilities
    // are short-lived signed read tokens bound to the same user id; accepting
    // the order capability here keeps those chats working without trusting a
    // user id from the request.
    const tokenUserId = bearer
      ? verifyChatCartToken(bearer) ?? verifyChatOrderToken(bearer)
      : null
    if (tokenUserId) {
      authorizedUserId = tokenUserId
      usesChatCapability = true
    }
  }

  if (!authorizedUserId) {
    return NextResponse.json(
      { error: 'Đăng nhập để xem giỏ hàng.' },
      { status: 401, headers: privateHeaders },
    )
  }

  if (usesChatCapability) {
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    if (!serviceRoleKey || !supabaseUrl) {
      return NextResponse.json(
        { error: 'Chat cart lookup is not configured.' },
        { status: 503, headers: privateHeaders },
      )
    }
    supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    }) as typeof supabase
  }

  const { data: cart, error: cartError } = await supabase
    .from('cart')
    .select('id')
    .eq('user_id', authorizedUserId)
    .maybeSingle()

  if (cartError) {
    console.error('Authenticated chat cart lookup failed:', cartError)
    return NextResponse.json(
      { error: 'Chưa thể tải giỏ hàng lúc này.' },
      { status: 500, headers: privateHeaders },
    )
  }

  if (!cart) {
    return NextResponse.json({ items: [], itemCount: 0 }, { headers: privateHeaders })
  }

  const { data, error } = await supabase
    .from('cart_items')
    .select(`
      quantity,
      product_variant:variant_id (
        id, size, color, price,
        product:product_id ( id, name )
      )
    `)
    .eq('cart_id', cart.id)

  if (error) {
    console.error('Authenticated chat cart items lookup failed:', error)
    return NextResponse.json(
      { error: 'Chưa thể tải giỏ hàng lúc này.' },
      { status: 500, headers: privateHeaders },
    )
  }

  const items = (data ?? []).map((row: any) => ({
    productId: row.product_variant?.product?.id ?? null,
    productName: row.product_variant?.product?.name ?? 'Sản phẩm',
    variantId: row.product_variant?.id ?? null,
    color: row.product_variant?.color ?? null,
    size: row.product_variant?.size ?? null,
    unitPrice: Number(row.product_variant?.price ?? 0),
    quantity: Number(row.quantity ?? 0),
  }))

  return NextResponse.json(
    { items, itemCount: items.reduce((sum, item) => sum + item.quantity, 0) },
    { headers: privateHeaders },
  )
}
