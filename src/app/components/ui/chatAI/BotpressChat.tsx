'use client'
import Script from 'next/script'
import { supabase } from '@/app/libs/supabaseClient'
import type { User } from '@supabase/supabase-js'
import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'react-hot-toast'
import './botpress-launcher.css'

const IDENTITY_STORAGE_PREFIX = 'store:botpress:identity:v2'
const CHAT_ORDER_TOKEN_REFRESH_INTERVAL_MS = 5 * 60 * 1000
const BOTPRESS_INIT_CONFIG = {
  botId: '41b0fec8-d8d4-4af2-a2a5-0f8e5631b7bd',
  clientId: '55d36099-5059-431b-a556-39427e516900',
  configuration: {
    version: 'v2',
    composerPlaceholder: '"Tôi có thể giúp gì cho bạn hôm nay?"',
    botName: 'Trợ lý Nai Tiệm Mùa Chậm.',
    botAvatar: 'https://files.bpcontent.cloud/2026/12/15/11/20261215112704-D9WDQH3M.png',
    botDescription: 'Mua sắm tự động giúp người dùng duyệt sản phẩm, xem chi tiết, tra cứu giá và nhận tư vấn nhanh chóng trong quá trình mua hàng.',
    website: { title: 'https://tiem-mua-cham-store.vercel.app/', link: 'https://tiem-mua-cham-store.vercel.app/' },
    email: { title: 'tiemmuacham@gmail.com', link: 'tiemmuacham@gmail.com' },
    phone: { title: '+84 38 8999 699', link: '+84 38 8999 699' },
    termsOfService: { title: 'Terms of service', link: 'https://tiem-mua-cham-store.vercel.app/' },
    privacyPolicy: { title: 'Privacy policy', link: 'https://tiem-mua-cham-store.vercel.app/' },
    color: '#ccbc96',
    variant: 'solid',
    headerVariant: 'glass',
    themeMode: 'light',
    fontFamily: 'inter',
    radius: 4,
    feedbackEnabled: true,
    footer: '[⚡ by Botpress](https://botpress.com/?from=webchat)',
    allowFileUpload: true,
    soundEnabled: true,
    proactiveMessageEnabled: false,
    proactiveBubbleMessage: 'Hi! 👋 Need help?',
    proactiveBubbleTriggerType: 'afterDelay',
    proactiveBubbleDelayTime: 10,
    conversationHistory: true,
    homePageEnabled: false,
    mainCardEnabled: false,
    conversationStartersEnabled: false,
    conversationStarters: [],
    conversationStartersDisplayStyle: 'cards',
  },
}
const GUEST_GREETING_TEXT =
  'Xin chào! Tôi có thể giúp tìm hoặc tư vấn sản phẩm. Nếu muốn tra cứu đơn hàng, vui lòng đăng nhập tài khoản trước nhé.'

function isGuestGreetingText(text: string) {
  if (text.startsWith(GUEST_GREETING_TEXT)) return true
  const normalized = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLocaleLowerCase('vi')
  return /^(?:xin chao|chao ban)\b/.test(normalized) &&
    /tim hoac tu van san pham/.test(normalized) &&
    /dang nhap/.test(normalized)
}
const AUTH_GREETING_TEXT = 'Xin ch\u00e0o! T\u00f4i c\u00f3 th\u1ec3 gi\u00fap g\u00ec cho b\u1ea1n?'

function isAuthGreetingText(text: string) {
  if (text.startsWith(AUTH_GREETING_TEXT)) return true
  const normalized = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLocaleLowerCase('vi')
  return /^(?:xin chao|chao ban)\b/.test(normalized) &&
    /san sang ho tro ban tim kiem san pham/.test(normalized) &&
    /ban can tim gi hom nay/.test(normalized)
}

function identityStorageKey(conversationId: string) {
  const botId = window.botpress?.botId || window.botpress?.clientId || 'store'
  return `${IDENTITY_STORAGE_PREFIX}:${botId}:${conversationId}`
}

function lastIdentityStorageKey() {
  const botId = window.botpress?.botId || window.botpress?.clientId || 'store'
  return `${IDENTITY_STORAGE_PREFIX}:${botId}:last-identity`
}

function readStoredIdentity(key: string) {
  try {
    const identity = window.localStorage.getItem(key)
    return identity === 'guest' || identity?.startsWith('auth:') ? identity : null
  } catch {
    return null
  }
}

function isNetworkSendError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error ?? '')
  return !navigator.onLine || /ERR_INTERNET_DISCONNECTED|network error|failed to fetch|client is disconnected|connection lost|socket hang up/i.test(message)
}

function waitForBotpressReply(conversationId: string, timeoutMs = 10_000) {
  return new Promise<boolean>((resolve) => {
    const webchat = window.botpress
    if (!webchat) {
      resolve(false)
      return
    }

    let unsubscribe: (() => void) | void
    let settled = false
    const finish = (received: boolean) => {
      if (settled) return
      settled = true
      clearTimeout(timeout)
      if (typeof unsubscribe === 'function') unsubscribe()
      resolve(received)
    }
    const timeout = setTimeout(() => finish(false), timeoutMs)
    unsubscribe = webchat.on('message', (message: any) => {
      if (message?.conversationId !== conversationId) return
      if (message?.authorId && message.authorId === webchat.userId) return
      finish(true)
    })
  })
}

function isPrivateReadRequest(message: string) {
  const normalized = message
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .toLocaleLowerCase('vi')

  return /\b(?:gio\s+hang|gio\s+(?:cua\s+)?(?:toi|minh)|cart)\b/.test(normalized) ||
    /\b(?:don\s+hang|don\s+(?:gan\s+nhat|luc\s+nay|vua\s+tra|vua\s+xem)|quay\s+lai\s+don|tra\s+cuu\s+don|xem\s+don|orders?)\b/.test(normalized)
}

async function sendAuthenticatedPrivateRead(
  webchat: NonNullable<Window['botpress']>,
  conversationId: string,
  message: string,
) {
  if (
    document.documentElement.dataset.chatAuthenticated === 'true' &&
    isPrivateReadRequest(message)
  ) {
    const { data: { session }, error } = await supabase.auth.getSession()
    if (error || !session?.access_token) {
      throw new Error('Phiên đăng nhập chưa sẵn sàng. Vui lòng thử lại.')
    }

    const profileResponse = await fetch('/api/chat/profile', {
      method: 'POST',
      cache: 'no-store',
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
    if (!profileResponse.ok) {
      throw new Error('Chưa đồng bộ được phiên đăng nhập với chatbot. Vui lòng thử lại.')
    }

    const { profile, chatOrderToken, chatCartToken } = await profileResponse.json()
    if (!profile?.id || !chatOrderToken || !chatCartToken) {
      throw new Error('Thiếu capability xác thực cho chatbot. Vui lòng thử lại.')
    }
    if (window.botpress?.conversationId !== conversationId) {
      throw new Error('Botpress conversation changed while syncing authentication.')
    }

    // Refresh per-user capabilities immediately before a private read so the
    // request does not depend on an expired conversation token or timer.
    await webchat.sendEvent({
      type: 'auth',
      text: '__auth_refresh_only__',
      email: profile.email,
      userId: profile.id,
      profile,
      chatOrderToken,
      chatCartToken,
      isLoggedIn: true,
      tokenRefreshOnly: true,
    })
  }

  if (window.botpress?.conversationId !== conversationId) {
    throw new Error('Botpress conversation changed before sending the private request.')
  }
  await webchat.sendMessage(message)
}

export default function ChatBot() {
  const [user, setUser] = useState<User | null | undefined>(undefined)
  const [botReady, setBotReady] = useState(false)
  const [identityReady, setIdentityReady] = useState(false)
  const [injectReady, setInjectReady] = useState(false)
  const [botInitialized, setBotInitialized] = useState(false)
  const [isOffline, setIsOffline] = useState(false)
  const [failedComposerMessage, setFailedComposerMessage] = useState<string | null>(null)
  const [isRetryingComposerMessage, setIsRetryingComposerMessage] = useState(false)
  const [conversationId, setConversationId] = useState<string | null>(null)
  const sentIdentities = useRef(new Map<string, string>())
  const sentGuestEvents = useRef(new Set<string>())
  const handledCartRequests = useRef(new Set<string>())
  const pendingIdentities = useRef(new Set<string>())
  const productLinkCache = useRef(new Map<string, string | null>())
  const queuedComposerMessages = useRef<string[]>([])
  const pendingUserEchoTexts = useRef<string[]>([])
  const pendingComposerDraft = useRef<string | null>(null)
  const queuedDraftNoticeShown = useRef(false)
  const pendingAssistantReply = useRef(false)
  const queuedMessageFlushTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const composerQueueListeners = useRef(new Map<ShadowRoot, () => void>())
  const desiredIdentity = useRef<string | null>(null)
  const authenticatedSessionSeen = useRef(false)
  const logoutResetSourceConversation = useRef<string | null>(null)
  const logoutResetConversations = useRef(new Set<string>())
  const reopenChatAfterIdentitySync = useRef(false)
  const messageListenerAdded = useRef(false)
  const readyListenerAdded = useRef(false)
  const brandingObserver = useRef<MutationObserver | null>(null)
  const brandingShadowObservers = useRef(new Map<ShadowRoot, MutationObserver>())
  const chatOrderTokenRefresh = useRef(new Map<string, number>())

  const retryFailedComposerMessage = useCallback(async () => {
    const message = failedComposerMessage
    const webchat = window.botpress
    if (!message || !webchat?.sendMessage || isRetryingComposerMessage) return
    if (!navigator.onLine) {
      setIsOffline(true)
      return
    }

    setIsRetryingComposerMessage(true)
    pendingAssistantReply.current = true
    pendingUserEchoTexts.current.push(message)
    try {
      const activeConversationId = webchat.conversationId
      if (!activeConversationId) throw new Error('Botpress conversation is not ready.')
      await sendAuthenticatedPrivateRead(webchat, activeConversationId, message)
      setFailedComposerMessage(null)
      setIsOffline(false)
    } catch (error) {
      pendingAssistantReply.current = false
      const echoIndex = pendingUserEchoTexts.current.indexOf(message)
      if (echoIndex >= 0) pendingUserEchoTexts.current.splice(echoIndex, 1)
      setIsOffline(isNetworkSendError(error))
      console.error('[Botpress] Could not retry composer message:', error)
    } finally {
      setIsRetryingComposerMessage(false)
    }
  }, [failedComposerMessage, isRetryingComposerMessage])

  const hideBotpressBranding = useCallback(() => {
    // Botpress renders the webchat in a Shadow DOM, so app-level CSS cannot
    // reach the composer footer or individual messages.
    const applyToRoot = (root: ShadowRoot) => {
      if (root.querySelector('[data-hide-botpress-branding]')) return
      const style = document.createElement('style')
      style.dataset.hideBotpressBranding = 'true'
      style.textContent = `
        .bpComposerFooter { margin-top: 20px !important; }
        .bpComposerFooter p { display: none !important; }
        .bpWebchat {
          position: fixed !important;
          right: 12px !important;
          bottom: calc(92px + env(safe-area-inset-bottom)) !important;
          width: min(400px, calc(100vw - 24px)) !important;
          height: min(680px, calc(100dvh - 124px - env(safe-area-inset-bottom))) !important;
          max-height: calc(100dvh - 124px - env(safe-area-inset-bottom)) !important;
        }
        @media (max-width: 480px) {
          .bpWebchat {
            left: 12px !important;
            right: 12px !important;
            bottom: calc(92px + env(safe-area-inset-bottom)) !important;
            width: auto !important;
            height: min(620px, calc(100dvh - 108px - env(safe-area-inset-bottom))) !important;
            max-height: calc(100dvh - 108px - env(safe-area-inset-bottom)) !important;
            border-radius: 18px !important;
          }
        }
        @media (max-height: 520px) and (max-width: 900px) {
          .bpWebchat {
            bottom: calc(96px + env(safe-area-inset-bottom)) !important;
            height: calc(100dvh - 96px - env(safe-area-inset-bottom)) !important;
            max-height: calc(100dvh - 96px - env(safe-area-inset-bottom)) !important;
          }
        }
        [data-hide-guest-greeting="true"], [data-hide-auth-greeting="true"],
        [data-hide-duplicate-greeting="true"], [data-hide-empty-product-fallback="true"],
        [data-hide-duplicate-guest-product-summary="true"] { display: none !important; }
      `
      root.appendChild(style)
    }

    const updateGreetingVisibility = (node: ParentNode) => {
      const ready = document.documentElement.dataset.chatIdentityReady === 'true'
      node.querySelectorAll<HTMLTextAreaElement>('.bpComposerInput').forEach((input) => {
        if (!ready) {
          if (!input.dataset.identityGatePending) {
            input.dataset.identityGatePending = 'true'
            input.dataset.identityGatePlaceholder = input.placeholder
          }
          input.disabled = true
          input.placeholder = 'Đang kết nối chatbot...'
        } else if (input.dataset.identityGatePending) {
          input.disabled = false
          input.placeholder = input.dataset.identityGatePlaceholder ?? input.placeholder
          delete input.dataset.identityGatePending
          delete input.dataset.identityGatePlaceholder
        }
      })
      const messages = Array.from(node.querySelectorAll<HTMLElement>('.bpMessageBlocksTextText'))
      let firstGreeting: 'guest' | 'auth' | null = null
      messages.forEach((message) => {
        const text = message.textContent?.trim() ?? ''
        const isGuestGreeting = isGuestGreetingText(text)
        const isAuthGreeting = isAuthGreetingText(text)
        const container = message.closest<HTMLElement>('.bpMessageContainer')
        if (!container) return

        // Identity sync events can replay the greeting in a restored transcript.
        // Keep the first greeting and avoid showing subsequent copies.
        if (isGuestGreeting || isAuthGreeting) {
          const kind = isGuestGreeting ? 'guest' : 'auth'
          if (firstGreeting === kind) container.dataset.hideDuplicateGreeting = 'true'
          else {
            firstGreeting = kind
            delete container.dataset.hideDuplicateGreeting
          }
        }

        // An auth sync event has no customer product query. Hide the product
        // fallback emitted immediately after a greeting when no user message
        // has arrived since that greeting.
        const isEmptyProductFallback = text === 'Không tìm thấy sản phẩm khớp chính xác trong dữ liệu cửa hàng.'
        if (isEmptyProductFallback) {
          const viewport = container.closest<HTMLElement>('.bpMessageListViewport')
          const orderedContainers = viewport
            ? Array.from(viewport.querySelectorAll<HTMLElement>(':scope > .bpMessageContainer'))
            : []
          const ownIndex = orderedContainers.indexOf(container)
          let lastGreetingIndex = -1
          orderedContainers.forEach((item, index) => {
            const greeting = item.querySelector<HTMLElement>('.bpMessageBlocksTextText')?.textContent?.trim() ?? ''
            if (isGuestGreetingText(greeting) || isAuthGreetingText(greeting)) {
              lastGreetingIndex = index
            }
          })
          const userMessageSinceGreeting = lastGreetingIndex >= 0 && orderedContainers
            .slice(lastGreetingIndex + 1, ownIndex)
            .some((item) => item.classList.contains('bpMessageDeliveryStatus'))
          if (lastGreetingIndex >= 0 && !userMessageSinceGreeting) {
            container.dataset.hideEmptyProductFallback = 'true'
          } else {
            delete container.dataset.hideEmptyProductFallback
          }
        }

        // Guest product lookups can emit both the full single-product details
        // and a second, shorter “Mẫu phù hợp trong danh mục” summary. Hide only
        // that adjacent summary when it repeats the same product, price, and
        // in-stock variant; leave the detailed result visible. Auth messages
        // are deliberately untouched.
        const isGuest = document.documentElement.dataset.chatAuthenticated === 'false'
        const isProductSummary = text.startsWith('Mẫu phù hợp trong danh mục:')
        if (isGuest && isProductSummary) {
          const viewport = container.closest<HTMLElement>('.bpMessageListViewport')
          const orderedContainers = viewport
            ? Array.from(viewport.querySelectorAll<HTMLElement>(':scope > .bpMessageContainer'))
            : []
          const ownIndex = orderedContainers.indexOf(container)
          const previousContainer = ownIndex > 0 ? orderedContainers[ownIndex - 1] : null
          const normalize = (value: string) => value
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[đĐ]/g, 'd')
            .toLocaleLowerCase('vi')
            .replace(/\s+/g, ' ')
            .trim()
          const previousText = normalize(previousContainer?.textContent ?? '')
          const summaryLine = (container.innerText || container.textContent || text)
            .split(/\r?\n/)
            .map((line) => line.trim())
            .find((line) => /\s[—–-]\s+\d[\d.]*đ\./i.test(line))
          const summaryMatch = summaryLine && normalize(summaryLine).match(
            /^(?:\d+[.)]\s*)?(.+?)\s+[—–-]\s+([\d.]+)d(?:\.\s*mau\s+([^,]+),\s*size\s+(xs|s|m|l|xl|xxl):\s*con\s+(\d+))?/
          )
          const [, productName, price, color, size, stock] = summaryMatch ?? []
          const repeatsPreviousDetail = Boolean(
            previousText.startsWith('co 1 san pham phu hop') &&
            productName && price &&
            previousText.includes(productName) &&
            previousText.includes(`${price}d`) &&
            (!color || !size || !stock || (
              previousText.includes(`mau: ${color} | size: ${size}`) &&
              previousText.includes(`con: ${stock}`)
            ))
          )
          if (repeatsPreviousDetail) {
            container.dataset.hideDuplicateGuestProductSummary = 'true'
          } else {
            delete container.dataset.hideDuplicateGuestProductSummary
          }
        }

        if (!isGuestGreeting && !isAuthGreeting) return

        const isAuthenticated = document.documentElement.dataset.chatAuthenticated === 'true'
        if (isGuestGreeting) {
          if (isAuthenticated) container.dataset.hideGuestGreeting = 'true'
          else delete container.dataset.hideGuestGreeting
        }
        if (isAuthGreeting) {
          if (!isAuthenticated) container.dataset.hideAuthGreeting = 'true'
          else delete container.dataset.hideAuthGreeting
        }
      })
    }

    const observeShadowRoot = (root: ShadowRoot) => {
      if (brandingShadowObservers.current.has(root)) return
      const observer = new MutationObserver(() => updateGreetingVisibility(root))
      observer.observe(root, { childList: true, subtree: true })
      brandingShadowObservers.current.set(root, observer)

      if (!composerQueueListeners.current.has(root)) {
        const clearComposerInput = (input: HTMLTextAreaElement) => {
          const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set
          setValue?.call(input, '')
          input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }))
        }
        const sendComposerMessage = (event: Event, input: HTMLTextAreaElement) => {
          const webchat = window.botpress
          const message = input.value.trim()
          if (!message || !webchat?.sendMessage) return

          const activeConversationId = webchat.conversationId
          if (!activeConversationId) return

          event.preventDefault()
          event.stopImmediatePropagation()
          pendingAssistantReply.current = true
          pendingUserEchoTexts.current.push(message)
          clearComposerInput(input)
          void sendAuthenticatedPrivateRead(webchat, activeConversationId, message).catch((error: unknown) => {
            pendingAssistantReply.current = false
            const echoIndex = pendingUserEchoTexts.current.indexOf(message)
            if (echoIndex >= 0) pendingUserEchoTexts.current.splice(echoIndex, 1)
            console.error('[Botpress] Could not send composer message:', error)
            setFailedComposerMessage(message)
            setIsOffline(isNetworkSendError(error))
          })
        }
        const queueCurrentComposerMessage = (event: Event, input: HTMLTextAreaElement) => {
          if (!pendingAssistantReply.current || !window.botpress?.sendMessage) return
          const message = input.value.trim()
          if (!message) return

          event.preventDefault()
          event.stopImmediatePropagation()
          queuedComposerMessages.current.push(message)
          pendingComposerDraft.current = null
          clearComposerInput(input)
          toast.success('Tin nh\u1EAFn \u0111\u00E3 \u0111\u01B0\u1EE3c x\u1EBFp h\u00E0ng, s\u1EBD g\u1EEDi sau khi bot ph\u1EA3n h\u1ED3i.')
        }
        const queueComposerMessage = (event: Event) => {
          const keyboardEvent = event as KeyboardEvent
          const input = keyboardEvent.target
          if (
            !(input instanceof HTMLTextAreaElement) ||
            !input.matches('.bpComposerInput') ||
            keyboardEvent.key !== 'Enter' ||
            keyboardEvent.shiftKey ||
            !window.botpress?.sendMessage
          ) return

          if (!pendingAssistantReply.current) {
            sendComposerMessage(keyboardEvent, input)
            return
          }
          queueCurrentComposerMessage(keyboardEvent, input)
        }
        const queueComposerClick = (event: Event) => {
          const target = event.target
          if (!(target instanceof Element) || !target.closest('.bpComposerSendButton')) return
          const input = root.querySelector<HTMLTextAreaElement>('.bpComposerInput')
          if (!input) return
          if (!pendingAssistantReply.current) {
            sendComposerMessage(event, input)
            return
          }
          queueCurrentComposerMessage(event, input)
        }
        const trackComposerDraft = (event: Event) => {
          const input = event.target
          if (!(input instanceof HTMLTextAreaElement) || !input.matches('.bpComposerInput')) return
          if (!pendingAssistantReply.current) return
          pendingComposerDraft.current = input.value.trim() || null
          if (pendingComposerDraft.current && !queuedDraftNoticeShown.current) {
            queuedDraftNoticeShown.current = true
            toast.success('Tin nh\u1EAFn s\u1EBD t\u1EF1 \u0111\u1ED9ng g\u1EEDi sau ph\u1EA3n h\u1ED3i hi\u1EC7n t\u1EA1i.')
          }
          if (!pendingComposerDraft.current) queuedDraftNoticeShown.current = false
        }
        root.addEventListener('keydown', queueComposerMessage, true)
        root.addEventListener('click', queueComposerClick, true)
        root.addEventListener('input', trackComposerDraft, true)
        composerQueueListeners.current.set(root, () => {
          root.removeEventListener('keydown', queueComposerMessage, true)
          root.removeEventListener('click', queueComposerClick, true)
          root.removeEventListener('input', trackComposerDraft, true)
        })
      }
    }

    const visit = (node: ParentNode) => {
      updateGreetingVisibility(node)
      node.querySelectorAll('*').forEach((element) => {
        if (element.shadowRoot) {
          applyToRoot(element.shadowRoot)
          observeShadowRoot(element.shadowRoot)
          visit(element.shadowRoot)
        }
      })
      if (node instanceof Element && node.shadowRoot) {
        applyToRoot(node.shadowRoot)
        observeShadowRoot(node.shadowRoot)
        visit(node.shadowRoot)
      }
    }

    visit(document)
    if (brandingObserver.current) return
    brandingObserver.current = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach((node) => {
        if (node instanceof Element) visit(node)
      }))
    })
    brandingObserver.current.observe(document.body, { childList: true, subtree: true })
  }, [])

  useEffect(() => () => {
    brandingObserver.current?.disconnect()
    brandingObserver.current = null
    brandingShadowObservers.current.forEach((observer) => observer.disconnect())
    brandingShadowObservers.current.clear()
    composerQueueListeners.current.forEach((listener, root) => {
      listener()
    })
    composerQueueListeners.current.clear()
    if (queuedMessageFlushTimer.current) clearTimeout(queuedMessageFlushTimer.current)
  }, [])

  useEffect(() => {
    const webchat = window.botpress
    if (!botReady || !conversationId || !webchat) return

    const pendingReplyTimeoutMs = 30_000
    let pendingReplyTimeout: ReturnType<typeof setTimeout> | null = null
    const clearPendingReplyTimeout = () => {
      if (pendingReplyTimeout) clearTimeout(pendingReplyTimeout)
      pendingReplyTimeout = null
    }

    queuedComposerMessages.current = []
    pendingUserEchoTexts.current = []
    pendingComposerDraft.current = null
    queuedDraftNoticeShown.current = false
    pendingAssistantReply.current = false

    const sendQueuedMessage = (nextMessage: string) => {
      if (!nextMessage || window.botpress?.conversationId !== conversationId || !webchat.sendMessage) return

      const composerInput = [...composerQueueListeners.current.keys()]
        .map((root) => root.querySelector<HTMLTextAreaElement>('.bpComposerInput'))
        .find((input) => input?.value.trim() === nextMessage)
      if (composerInput) {
        const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set
        setValue?.call(composerInput, '')
        composerInput.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }))
      }

      pendingAssistantReply.current = true
      pendingUserEchoTexts.current.push(nextMessage)
      void sendAuthenticatedPrivateRead(webchat, conversationId, nextMessage).catch((error: unknown) => {
        pendingAssistantReply.current = false
        clearPendingReplyTimeout()
        const echoIndex = pendingUserEchoTexts.current.indexOf(nextMessage)
        if (echoIndex >= 0) pendingUserEchoTexts.current.splice(echoIndex, 1)
        console.error('[Botpress] Could not send queued composer message:', error)
        setFailedComposerMessage(nextMessage)
        setIsOffline(isNetworkSendError(error))
      })
      armPendingReplyTimeout()
    }

    const armPendingReplyTimeout = () => {
      clearPendingReplyTimeout()
      pendingReplyTimeout = setTimeout(() => {
        pendingReplyTimeout = null
        if (!pendingAssistantReply.current || window.botpress?.conversationId !== conversationId) return

        pendingAssistantReply.current = false
        const queuedMessage = queuedComposerMessages.current.shift()
        const draftMessage = pendingComposerDraft.current
        pendingComposerDraft.current = null
        queuedDraftNoticeShown.current = false

        if (queuedMessage) {
          // Do not start another turn when the previous delivered message has
          // no assistant reply. Keep the remaining queue intact and require an
          // explicit retry so a stalled production turn cannot cascade.
          setFailedComposerMessage(queuedMessage)
          toast.error('Bot chưa phản hồi. Tin nhắn kế tiếp chưa được gửi; hãy bấm “Gửi lại” để tiếp tục.')
          return
        }

        if (draftMessage) {
          // A draft is still visible in the composer; leave it there for the
          // user to decide when to send, rather than also offering a retry.
          toast.error('Bot chưa phản hồi. Tin nhắn đang soạn vẫn ở ô nhập và chưa được gửi.')
          return
        }

        toast.error('Bot chưa phản hồi sau 30 giây. Bạn có thể tiếp tục gửi tin nhắn hoặc thử lại.')
      }, pendingReplyTimeoutMs)
    }

    const unsubscribeSent = webchat.on('messageSent', (message: unknown) => {
      if (typeof message === 'string' && message.trim()) {
        pendingAssistantReply.current = true
        armPendingReplyTimeout()
      }
    })
    const unsubscribeMessage = webchat.on('message', (message: any) => {
      if (message?.conversationId !== conversationId) return
      const messageText = message?.block?.block?.text
      const ownMessageIndex = typeof messageText === 'string'
        ? pendingUserEchoTexts.current.indexOf(messageText)
        : -1
      if (ownMessageIndex >= 0) {
        pendingUserEchoTexts.current.splice(ownMessageIndex, 1)
        pendingAssistantReply.current = true
        armPendingReplyTimeout()
        if (queuedMessageFlushTimer.current) clearTimeout(queuedMessageFlushTimer.current)
        return
      }
      if (message?.authorId && message.authorId === webchat.userId) {
        // The public Webchat SDK does not emit `messageSent` in every v3
        // runtime. The confirmed outgoing message is the reliable signal that
        // the bot turn is now in flight.
        pendingAssistantReply.current = true
        armPendingReplyTimeout()
        if (queuedMessageFlushTimer.current) clearTimeout(queuedMessageFlushTimer.current)
        return
      }

      clearPendingReplyTimeout()
      if (queuedMessageFlushTimer.current) clearTimeout(queuedMessageFlushTimer.current)
      queuedMessageFlushTimer.current = setTimeout(() => {
        pendingAssistantReply.current = false
        const nextMessage = queuedComposerMessages.current.shift() ?? pendingComposerDraft.current
        pendingComposerDraft.current = null
        queuedDraftNoticeShown.current = false
        if (!nextMessage || window.botpress?.conversationId !== conversationId) return
        sendQueuedMessage(nextMessage)
      }, 1500)
    })

    return () => {
      if (typeof unsubscribeSent === 'function') unsubscribeSent()
      if (typeof unsubscribeMessage === 'function') unsubscribeMessage()
      clearPendingReplyTimeout()
      if (queuedMessageFlushTimer.current) clearTimeout(queuedMessageFlushTimer.current)
      queuedComposerMessages.current = []
      pendingUserEchoTexts.current = []
      pendingComposerDraft.current = null
      queuedDraftNoticeShown.current = false
      pendingAssistantReply.current = false
    }
  }, [botReady, conversationId])

  useEffect(() => {
    document.documentElement.dataset.chatIdentityReady = identityReady ? 'true' : 'false'
    hideBotpressBranding()
  }, [identityReady, hideBotpressBranding])

  useEffect(() => {
    const showOfflineStatus = () => {
      setIsOffline(true)
    }
    const clearOfflineStatus = () => setIsOffline(false)
    const reportNetworkRejection = (event: PromiseRejectionEvent) => {
      if (!isNetworkSendError(event.reason)) return
      event.preventDefault()
      setIsOffline(!navigator.onLine)
      setFailedComposerMessage((current) => current ?? pendingComposerDraft.current)
    }

    window.addEventListener('offline', showOfflineStatus)
    window.addEventListener('online', clearOfflineStatus)
    window.addEventListener('unhandledrejection', reportNetworkRejection)
    if (!navigator.onLine) showOfflineStatus()
    return () => {
      window.removeEventListener('offline', showOfflineStatus)
      window.removeEventListener('online', clearOfflineStatus)
      window.removeEventListener('unhandledrejection', reportNetworkRejection)
    }
  }, [])

  const handleInjectReady = () => {
    const webchat = window.botpress
    if (!webchat) return
    document.documentElement.dataset.chatIdentityReady = 'false'
    if (!readyListenerAdded.current) {
      readyListenerAdded.current = true
      const syncConversation = (id?: unknown) => {
        const currentId = typeof id === 'string' ? id : webchat.conversationId
        if (currentId) {
          if (logoutResetSourceConversation.current && currentId !== logoutResetSourceConversation.current) {
            logoutResetConversations.current.add(currentId)
            logoutResetSourceConversation.current = null
          }
          setConversationId(currentId)
        }
      }
      webchat.on('webchat:initialized', () => {
        syncConversation()
        setBotInitialized(true)
      })
      webchat.on('webchat:ready', () => {
        syncConversation()
        setBotReady(true)
        hideBotpressBranding()
      })
      webchat.on('conversation', syncConversation)
      webchat.on('webchat:opened', () => {
        syncConversation()
        // Restored Webchat sessions can emit `webchat:opened` without emitting
        // `webchat:ready` again. An open client with a conversation and the
        // messaging methods available is sufficient to continue identity sync.
        if (webchat.conversationId) {
          setBotReady(true)
          hideBotpressBranding()
        }
      })
    }
    // The component can remount while Next.js reuses the injected Webchat SDK.
    // In that case the ready event may have fired before these listeners exist.
    if (
      webchat.conversationId &&
      webchat.isOpen?.()
    ) {
      setBotReady(true)
    }
    // Only load the configuration after the SDK and its ready listener exist.
    setInjectReady(true)
  }

  useEffect(() => {
    let active = true
    let authInitialized = false
    let pendingAuthUser: User | null | undefined
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!active) return
        const nextUser = session?.user ?? null

        // An empty INITIAL_SESSION can arrive while Supabase is restoring or
        // refreshing its persisted session. Keep the identity unresolved until
        // getUser() confirms Auth or Guest; otherwise Guest is sent too early.
        if (!authInitialized) {
          if (session?.user) pendingAuthUser = session.user
          else if (event === 'SIGNED_OUT') pendingAuthUser = null
          return
        }

        setUser(nextUser)
      }
    )
    void supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return
      if (error && error.name !== 'AuthSessionMissingError') {
        console.error('Failed to read chat user:', error)
        // Fail closed on an auth/network error: do not start a Guest flow.
        return
      }
      authInitialized = true
      setUser(pendingAuthUser !== undefined ? pendingAuthUser : data.user)
    }).catch((error) => {
      if (!active) return
      console.error('Failed to initialize chat identity:', error)
      // Leave user undefined so neither identity trigger fires until verified.
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (user === undefined) return
    document.documentElement.dataset.chatAuthenticated = user ? 'true' : 'false'
    hideBotpressBranding()
  }, [botReady, hideBotpressBranding, user])

  // The SDK cannot send events until Webchat has been opened once.
  useEffect(() => {
    if (user === undefined) return
    const identity = user ? `auth:${user.id}:${user.email ?? ''}` : 'guest'
    const currentId = window.botpress?.conversationId
    const key = currentId ? identityStorageKey(currentId) : null
    const previousIdentity = key
      ? readStoredIdentity(key) ?? sentIdentities.current.get(key)
      : null
    if (botInitialized && !botReady && previousIdentity !== identity) {
      window.botpress?.open()
    }
  }, [botInitialized, botReady, conversationId, user])

  // Synchronize identity once, including repeated SIGNED_IN notifications.
  useEffect(() => {
    if (user === undefined) {
      setIdentityReady(false)
      return
    }
    const identity = user ? `auth:${user.id}:${user.email ?? ''}` : 'guest'
    if (user) authenticatedSessionSeen.current = true
    desiredIdentity.current = identity
    if (!botReady || !conversationId || !window.botpress?.sendEvent) {
      setIdentityReady(false)
      return
    }
    const key = identityStorageKey(conversationId)
    const previousIdentity = readStoredIdentity(key) ?? sentIdentities.current.get(key)
    const pendingKey = `${key}:${identity}`
    if (pendingIdentities.current.has(pendingKey)) return
    // Record the trigger separately from the identity value. Older builds wrote
    // a Guest-ready marker without actually sending the Guest event.
    const guestEventSentKey = `${key}:guest-event:v1`
    const guestEventWasSent = sentGuestEvents.current.has(key) || (() => {
      try {
        return window.localStorage.getItem(guestEventSentKey) === 'sent'
      } catch {
        return false
      }
    })()
    // A pending auth send may still replace the stored guest state.
    if (
      previousIdentity === identity && pendingIdentities.current.size === 0 &&
      (user
        ? chatOrderTokenRefresh.current.has(conversationId)
        : (!authenticatedSessionSeen.current && guestEventWasSent))
    ) {
      setIdentityReady(true)
      return
    }
    pendingIdentities.current.add(pendingKey)
    setIdentityReady(false)

    const sendIdentity = async () => {
      // Do not send a queued event to a different conversation after a reset.
      if (window.botpress?.conversationId !== conversationId) return
      if (desiredIdentity.current !== identity) return
      // A different tab may have finished sending while this tab waited.
      const storedIdentity = readStoredIdentity(key) ?? sentIdentities.current.get(key)
      if (
        storedIdentity === identity &&
        (user
          ? chatOrderTokenRefresh.current.has(conversationId)
          : (!authenticatedSessionSeen.current && guestEventWasSent))
      ) return
      const lastIdentity = readStoredIdentity(lastIdentityStorageKey())
      const previouslyAuthenticated =
        (storedIdentity?.startsWith('auth:') ?? false) ||
        (lastIdentity?.startsWith('auth:') ?? false) ||
        authenticatedSessionSeen.current
      const conversationWasResetForLogout = logoutResetConversations.current.has(conversationId)
      const transitioningFromGuest = previousIdentity === 'guest' ||
        (previousIdentity == null && guestEventWasSent)

      // A Guest User Choice card can remain active while it waits for a button.
      // In that same Botpress conversation the Auth custom trigger may be
      // received, but the pending Capture Information node can keep the flow
      // on the Guest branch. Start a clean Auth conversation only for a real
      // Guest -> Auth transition; same-identity page reloads stay in place.
      if (user && transitioningFromGuest) {
        const webchat = window.botpress
        if (!webchat?.restartConversation || webchat.conversationId !== conversationId) {
          toast.error('Không thể tạo phiên tư vấn sau đăng nhập. Vui lòng thử tải lại trang.')
          return
        }

        reopenChatAfterIdentitySync.current = typeof webchat.isOpen === 'function'
          ? webchat.isOpen()
          : true
        if (reopenChatAfterIdentitySync.current && typeof webchat.close === 'function') webchat.close()

        let unsubscribeConversation: (() => void) | undefined
        let conversationTimeout: ReturnType<typeof setTimeout> | undefined
        const conversationChanged = new Promise<string>((resolve) => {
          unsubscribeConversation = webchat.on('conversation', (nextId) => {
            if (typeof nextId === 'string' && nextId !== conversationId) resolve(nextId)
          }) ?? undefined
        })

        try {
          await webchat.restartConversation()
          const nextConversationId = webchat.conversationId
          const confirmedConversationId = nextConversationId && nextConversationId !== conversationId
            ? nextConversationId
            : await Promise.race([
              conversationChanged,
              new Promise<string>((_, reject) => {
                conversationTimeout = setTimeout(() => {
                  reject(new Error('Botpress did not confirm a fresh conversation after login.'))
                }, 10_000)
              }),
            ])
          chatOrderTokenRefresh.current.delete(conversationId)
          setConversationId(confirmedConversationId)
          return
        } catch (error) {
          const nextConversationId = webchat.conversationId
          if (nextConversationId && nextConversationId !== conversationId) {
            chatOrderTokenRefresh.current.delete(conversationId)
            setConversationId(nextConversationId)
            return
          }
          console.error('Failed to start a fresh Botpress conversation after login:', error)
          if (typeof webchat.close === 'function') webchat.close()
          reopenChatAfterIdentitySync.current = false
          toast.error('Chatbot chưa thể mở menu tài khoản sau đăng nhập. Vui lòng thử lại.')
          return
        } finally {
          if (conversationTimeout) clearTimeout(conversationTimeout)
          unsubscribeConversation?.()
        }
      }

      // Keep shopping context during idle periods, but start a clean guest
      // conversation when an authenticated session ends so order details and
      // authenticated greetings do not remain in the transcript. The reset
      // conversation is marked before the state update so this effect does not
      // restart it again while the previous auth identity is still in storage.
      if (!user && previouslyAuthenticated && !conversationWasResetForLogout) {
        const webchat = window.botpress
        if (webchat?.restartConversation && webchat.conversationId === conversationId) {
          // Keep the composer closed until the new Guest identity has been
          // processed, so the first user message cannot race the reset.
          // Botpress Webchat does not expose isOpen() in every SDK build.
          // Treat an unknown state as open so logout still closes the widget
          // before restarting, instead of aborting identity synchronization.
          reopenChatAfterIdentitySync.current = typeof webchat.isOpen === 'function'
            ? webchat.isOpen()
            : true
          if (reopenChatAfterIdentitySync.current && typeof webchat.close === 'function') webchat.close()
          logoutResetSourceConversation.current = conversationId
          let unsubscribeConversation: (() => void) | undefined
          let conversationTimeout: ReturnType<typeof setTimeout> | undefined
          const conversationChanged = new Promise<string>((resolve) => {
            unsubscribeConversation = webchat.on('conversation', (nextId) => {
              if (typeof nextId === 'string' && nextId !== conversationId) resolve(nextId)
            }) ?? undefined
          })

          try {
            await webchat.restartConversation()
            const nextConversationId = webchat.conversationId
            const confirmedConversationId = nextConversationId && nextConversationId !== conversationId
              ? nextConversationId
              : await Promise.race([
                conversationChanged,
                new Promise<string>((_, reject) => {
                  conversationTimeout = setTimeout(() => {
                    reject(new Error('Botpress did not confirm the guest conversation after logout.'))
                  }, 10_000)
                }),
              ])
            logoutResetConversations.current.add(confirmedConversationId)
            logoutResetSourceConversation.current = null
            authenticatedSessionSeen.current = false
            chatOrderTokenRefresh.current.delete(conversationId)
            setConversationId(confirmedConversationId)
            return
          } catch (error) {
            logoutResetSourceConversation.current = null
            const nextConversationId = webchat.conversationId
            if (nextConversationId && nextConversationId !== conversationId) {
              logoutResetConversations.current.add(nextConversationId)
              authenticatedSessionSeen.current = false
              chatOrderTokenRefresh.current.delete(conversationId)
              setConversationId(nextConversationId)
              return
            }
            console.error('Failed to restart the Botpress conversation after logout:', error)
            // Never send a Guest event into an Auth conversation. If reset is
            // not confirmed, keep the chat closed and fail closed; otherwise
            // the old transcript/capabilities can remain available to Guest.
            if (typeof webchat.close === 'function') webchat.close()
            reopenChatAfterIdentitySync.current = false
            toast.error('Chatbot chưa thể chuyển sang chế độ khách. Vui lòng tải lại trang trước khi tiếp tục.')
            return
          } finally {
            if (conversationTimeout) clearTimeout(conversationTimeout)
            unsubscribeConversation?.()
          }
        }
      }

      if (desiredIdentity.current !== identity) return
      // Send guest identity on first visit as well as on logout so Botpress can
      // run its guest trigger and record the event in the conversation logs.
      const type = user ? 'auth' : 'guest'
      let payload
      if (user) {
        // The server verifies the Supabase session, then reads only the user's
        // profile under the own-row RLS rule.
        const { data: { session } } = await supabase.auth.getSession()
        const profileResponse = await fetch('/api/chat/profile', {
          method: 'POST',
          cache: 'no-store',
          headers: session?.access_token
            ? { Authorization: `Bearer ${session.access_token}` }
            : undefined,
        })
        if (!profileResponse.ok) {
          throw new Error(`Profile verification failed (${profileResponse.status}).`)
        }

        const { profile, chatOrderToken, chatCartToken } = await profileResponse.json()
        // Only suppress the Auth greeting when this exact conversation is
        // already authenticated. A global last identity also matches a new
        // conversation after login/logout and incorrectly skips User Choice.
        const tokenRefreshOnly = previousIdentity === identity
        payload = {
          type,
          text: tokenRefreshOnly
            ? '__auth_refresh_only__'
            : `__auth__${profile.email}__${profile.id}__true`,
          email: profile.email,
          userId: profile.id,
          profile,
          chatOrderToken,
          chatCartToken,
          isLoggedIn: true,
          // Re-establish the short-lived order/cart read capabilities after a
          // page reload or a new conversation without replaying the auth greeting.
          ...(tokenRefreshOnly ? { tokenRefreshOnly: true } : {}),
        }
      } else {
        payload = {
          type,
          text: '__guest__',
          reason: previouslyAuthenticated || logoutResetConversations.current.has(conversationId) ? 'logout' : 'guest',
          email: null,
          userId: null,
          isLoggedIn: false,
        }
      }
      const guestReply = !user
        ? waitForBotpressReply(conversationId)
        : null
      await window.botpress!.sendEvent(payload)
      if (window.botpress?.conversationId !== conversationId || desiredIdentity.current !== identity) return
      if (guestReply) {
        // A missing greeting must not leave the composer locked forever. The
        // identity event was accepted; keep the timeout as diagnostics, not as
        // a readiness gate.
        void guestReply.then((received) => {
          if (!received && window.botpress?.conversationId === conversationId) {
            console.warn('[Botpress] Guest identity event was accepted, but no bot reply arrived before the greeting timeout.')
          }
        })
      }
      sentIdentities.current.set(key, identity)
      if (reopenChatAfterIdentitySync.current) {
        reopenChatAfterIdentitySync.current = false
        window.botpress?.open()
      }
      if (user) chatOrderTokenRefresh.current.set(conversationId, Date.now())
      else chatOrderTokenRefresh.current.delete(conversationId)
      if (!user) {
        sentGuestEvents.current.add(key)
        logoutResetConversations.current.delete(conversationId)
        authenticatedSessionSeen.current = false
      }
      try {
        window.localStorage.setItem(key, identity)
        window.localStorage.setItem(lastIdentityStorageKey(), identity)
        if (!user) window.localStorage.setItem(guestEventSentKey, 'sent')
      } catch {
        // The event was sent even if browser storage is unavailable.
      }
      setIdentityReady(true)
      console.info('[Botpress] Identity event sent:', type, '| conversation:', conversationId)
    }

    // Serialize sends across tabs on browsers supporting Web Locks.
    const sending = navigator.locks
      ? navigator.locks.request(key, sendIdentity)
      : sendIdentity()
    void sending.catch((error: unknown) => {
      console.error('Failed to synchronize Botpress identity:', error)
      setIdentityReady(false)
    }).finally(() => {
      pendingIdentities.current.delete(pendingKey)
    })
  }, [botReady, conversationId, user])

  // The order capability expires after 15 minutes. Refresh it from the
  // authenticated Supabase session while the same Botpress conversation is
  // open, without restarting the conversation or showing the greeting again.
  useEffect(() => {
    const webchat = window.botpress
    if (!user || !botReady || !conversationId || !webchat?.sendEvent) return

    const identity = `auth:${user.id}:${user.email ?? ''}`
    const identityKey = identityStorageKey(conversationId)
    const pendingIdentityKey = `${identityKey}:${identity}`
    // Do not pre-mark the capability as fresh. On a page reload the identity
    // sync must send a tokenRefreshOnly event even when the saved identity is
    // unchanged; otherwise an expired token can remain in the conversation.
    // The pending identity marker prevents this refresh loop from racing it.
    let active = true
    let refreshing = false

    const refreshTokenIfNeeded = async () => {
      if (
        !active || refreshing ||
        window.botpress?.conversationId !== conversationId ||
        desiredIdentity.current !== identity ||
        pendingIdentities.current.has(pendingIdentityKey)
      ) return

      const lastRefresh = chatOrderTokenRefresh.current.get(conversationId) ?? 0
      if (Date.now() - lastRefresh < CHAT_ORDER_TOKEN_REFRESH_INTERVAL_MS) return

      refreshing = true
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        if (error || !session?.access_token) return

        const profileResponse = await fetch('/api/chat/profile', {
          method: 'POST',
          cache: 'no-store',
          headers: { Authorization: `Bearer ${session.access_token}` },
        })
        if (!profileResponse.ok) return

        const { profile, chatOrderToken, chatCartToken } = await profileResponse.json()
        if (
          !chatOrderToken || !chatCartToken || profile?.id !== user.id || !active ||
          desiredIdentity.current !== identity ||
          window.botpress?.conversationId !== conversationId
        ) return

        await webchat.sendEvent({
          type: 'auth',
          text: '__auth_refresh_only__',
          email: profile.email,
          userId: profile.id,
          profile,
          chatOrderToken,
          chatCartToken,
          tokenRefreshOnly: true,
        })
        chatOrderTokenRefresh.current.set(conversationId, Date.now())
      } catch (error) {
        console.error('Failed to refresh the Botpress order token:', error)
      } finally {
        refreshing = false
      }
    }

    const interval = setInterval(() => void refreshTokenIfNeeded(), 60_000)
    const handleFocus = () => void refreshTokenIfNeeded()
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') void refreshTokenIfNeeded()
    }
    window.addEventListener('focus', handleFocus)
    document.addEventListener('visibilitychange', handleVisibility)
    void refreshTokenIfNeeded()

    return () => {
      active = false
      clearInterval(interval)
      window.removeEventListener('focus', handleFocus)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [botReady, conversationId, user])


  useEffect(() => {
    if (!botReady || !window.botpress) return
    if (messageListenerAdded.current) return

    messageListenerAdded.current = true

    let productCatalogPromise: Promise<Array<{ name: string; slug: string; gender_id: number }> | null> | null = null

    const handleCartAddEvent = async (event?: any) => {
      const payload = event?.action ? event : event?.payload
      if (payload?.action !== 'cart.add') return

      const requestId = String(payload.requestId ?? '').trim()
      const productId = String(payload.productId ?? '').trim()
      const variantId = String(payload.variantId ?? '').trim()
      const quantity = Number(payload.quantity)
      if (!requestId || !productId || !variantId || !Number.isSafeInteger(quantity) || quantity < 1) {
        toast.error('Không thể thêm sản phẩm: thông tin sản phẩm chưa đầy đủ.')
        return
      }
      if (handledCartRequests.current.has(requestId)) return
      handledCartRequests.current.add(requestId)
      if (handledCartRequests.current.size > 100) {
        const oldestRequest = handledCartRequests.current.values().next().value
        if (oldestRequest) handledCartRequests.current.delete(oldestRequest)
      }

      try {
        const { data: { user: currentUser }, error: authError } = await supabase.auth.getUser()
        if (authError || !currentUser) {
          toast.error('Bạn cần đăng nhập để thêm sản phẩm vào giỏ hàng.')
          return
        }

        // A cart mutation is always scoped to the authenticated Supabase user.
        // If a workflow ever includes an explicit target owner, reject attempts
        // to operate on another account instead of silently treating it as this
        // user's cart. Do not inspect generic `userId`: some Botpress payloads
        // use that field for the conversation actor rather than the cart owner.
        const requestedOwnerId = [payload.targetUserId, payload.cartUserId, payload.ownerId]
          .map((value: unknown) => typeof value === 'string' ? value.trim() : '')
          .find(Boolean)
        if (requestedOwnerId && requestedOwnerId !== currentUser.id) {
          toast.error('Vì bảo mật, chỉ có thể thao tác trên giỏ của tài khoản đang đăng nhập.')
          return
        }

        const [{ data: variant, error: variantError }, { data: product, error: productError }] = await Promise.all([
          supabase.from('product_variants')
            .select('id, product_id, size, color, price, stock')
            .eq('id', variantId)
            .eq('product_id', productId)
            .maybeSingle(),
          supabase.from('products')
            .select('id, name, description, image_url')
            .eq('id', productId)
            .maybeSingle(),
        ])

        if (variantError || productError || !variant || !product) {
          toast.error('Không tìm thấy đúng sản phẩm hoặc biến thể để thêm vào giỏ.')
          return
        }
        const availableStock = Number(variant.stock ?? 0)
        if (availableStock < quantity) {
          toast.error(availableStock > 0
            ? `Mẫu này chỉ còn ${availableStock} sản phẩm.`
            : 'Biến thể này hiện đã hết hàng.')
          return
        }

        let { data: cart, error: cartError } = await supabase
          .from('cart')
          .select('id')
          .eq('user_id', currentUser.id)
          .maybeSingle()
        if (cartError) throw cartError
        if (!cart) {
          const created = await supabase
            .from('cart')
            .insert({ user_id: currentUser.id })
            .select('id')
            .single()
          if (created.error) throw created.error
          cart = created.data
        }

        const { data: existingItem, error: existingError } = await supabase
          .from('cart_items')
          .select('id, quantity')
          .eq('cart_id', cart.id)
          .eq('variant_id', variantId)
          .maybeSingle()
        if (existingError) throw existingError

        const newQuantity = Number(existingItem?.quantity ?? 0) + quantity
        if (newQuantity > availableStock) {
          toast.error(`Trong kho chỉ còn ${availableStock} sản phẩm của mẫu này.`)
          return
        }

        const saveResult = existingItem
          ? await supabase.from('cart_items').update({ quantity: newQuantity }).eq('id', existingItem.id)
          : await supabase.from('cart_items').insert({ cart_id: cart.id, variant_id: variantId, quantity })
        if (saveResult.error) throw saveResult.error

        toast.success(`Đã thêm ${quantity} ${product.name} (${variant.color}, size ${variant.size}) vào giỏ hàng.`)
      } catch (error) {
        console.error('[Botpress] Could not add requested item to cart:', error)
        toast.error('Chưa thể thêm sản phẩm vào giỏ. Vui lòng thử lại sau.')
      }
    }

    const unsubscribeCartAdd = window.botpress.on('customEvent', handleCartAddEvent)

    const productUrlFor = async (productName: string) => {
      let productUrl = productLinkCache.current.get(productName)
      if (productUrl === undefined) {
        productCatalogPromise ??= Promise.resolve(
          supabase.from('products').select('name, slug, gender_id')
        ).then(({ data, error }) => error ? null : data)

        const normalize = (value: string) => value
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLocaleLowerCase('vi')
          .replace(/\s+/g, ' ')
          .trim()
        const products = await productCatalogPromise
        const product = products
          ?.find((entry) => normalize(entry.name) === normalize(productName))

        productUrl = product?.slug && (product.gender_id === 1 || product.gender_id === 2)
          ? `/${product.gender_id === 1 ? 'men' : 'women'}/${encodeURIComponent(product.slug)}`
          : null
        productLinkCache.current.set(productName, productUrl)
      }
      return productUrl
    }

    const normalizeText = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

    const repairProductLinks = async () => {
      const items = document.querySelectorAll<HTMLElement>('.bpWebchat li')
      await Promise.all(Array.from(items).map(async (item) => {
        if (item.dataset.productLinkRepair) return
        const itemText = item.textContent?.trim() ?? ''

        // Botpress can render the CTA as plain text or as an anchor without href.
        const anchor = Array.from(item.querySelectorAll<HTMLAnchorElement>('a'))
          .find((link) => normalizeText(link.textContent ?? '').startsWith('xem '))
        const anchorProductName = anchor?.textContent
          ?.replace(/^\s*(?:xem san pham|chi tiet san pham|xem)\s*/i, '')
          .trim()
        const productName = (anchorProductName || itemText)
          .split(/\s+[\u2014\u2013-]\s+/)[0]
          ?.replace(/^\s*\d+[.)]\s*/, '')
          .replace(/[`*_]/g, '')
          .replace(/\s*[|·].*$/, '')
          .trim()
        if (!productName) return
        item.dataset.productLinkRepair = 'pending'
        const productUrl = await productUrlFor(productName)
        if (!productUrl) {
          delete item.dataset.productLinkRepair
          return
        }

        const cta = anchor ?? Array.from(item.querySelectorAll<HTMLAnchorElement>('a'))
          .find((link) => normalizeText(link.textContent ?? '').includes('xem san pham'))
        if (cta) {
          cta.href = productUrl
          cta.target = '_self'
          cta.rel = 'noopener noreferrer'
        } else {
          const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT)
          let node: Node | null
          while ((node = walker.nextNode())) {
            const text = node.textContent ?? ''
            const normalized = normalizeText(text)
            const index = normalized.indexOf('xem san pham')
            if (index < 0 || !node.parentNode) continue
            const phraseLength = 'xem san pham'.length
            // Match the original accented text while locating its normalized range.
            const startOffset = Array.from(text).slice(0, index).join('').length
            const endOffset = Array.from(text).slice(0, index + phraseLength).join('').length
            const fragment = document.createDocumentFragment()
            if (startOffset > 0) fragment.append(text.slice(0, startOffset))
            const link = document.createElement('a')
            link.textContent = text.slice(startOffset, endOffset)
            link.href = productUrl
            link.target = '_self'
            link.rel = 'noopener noreferrer'
            fragment.append(link)
            const after = text.slice(endOffset)
            if (after) fragment.append(after)
            node.parentNode.replaceChild(fragment, node)
            break
          }
        }
        if (!cta && !normalizeText(itemText).includes('xem san pham')) {
          const link = document.createElement('a')
          link.textContent = 'Xem sản phẩm'
          link.href = productUrl
          link.target = '_self'
          link.rel = 'noopener noreferrer'
          link.style.marginLeft = '0.35em'
          item.append(' ', link)
        }
        item.dataset.productLinkRepair = 'done'
      }))
    }
    const linkObserver = new MutationObserver(() => {
      void repairProductLinks()
    })
    linkObserver.observe(document.body, { childList: true, subtree: true })
    void repairProductLinks()

    return () => {
      linkObserver.disconnect()
      if (typeof unsubscribeCartAdd === 'function') unsubscribeCartAdd()
    }
  }, [botReady])

  return (
    <>
      {(isOffline || failedComposerMessage) && (
        <div className="botpress-network-status" role={failedComposerMessage ? 'alert' : 'status'} aria-live="assertive">
          <span>
            {failedComposerMessage
              ? isOffline
                ? 'Tin nhắn chưa gửi được do mất kết nối. Hãy khôi phục mạng rồi gửi lại.'
                : 'Tin nhắn chưa gửi được.'
              : 'Mất kết nối Internet. Tin nhắn chưa được gửi.'}
          </span>
          {failedComposerMessage && (
            <button
              type="button"
              className="botpress-network-status__retry"
              onClick={() => void retryFailedComposerMessage()}
              disabled={isOffline || isRetryingComposerMessage}
            >
              {isRetryingComposerMessage ? 'Đang gửi…' : 'Gửi lại'}
            </button>
          )}
          <button
            type="button"
            className="botpress-network-status__dismiss"
            aria-label="Đóng thông báo kết nối"
            onClick={() => {
              setFailedComposerMessage(null)
              if (!navigator.onLine) return
              setIsOffline(false)
            }}
          >
            Đóng
          </button>
        </div>
      )}
      <Script
        src="https://cdn.botpress.cloud/webchat/v3.7/inject.js"
        strategy="afterInteractive"
        onReady={handleInjectReady}
      />
      {injectReady && <Script id="botpress-init-config" strategy="afterInteractive">
        {`window.botpress.init(${JSON.stringify(BOTPRESS_INIT_CONFIG)})`}
      </Script>}
    </>
  )
}

