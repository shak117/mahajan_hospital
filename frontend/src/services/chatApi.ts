export interface ChatAction {
  label: string;
  type: 'internal' | 'external' | 'whatsapp' | 'phone';
  value: string;
}

export interface ChatApiResponse {
  success: true;
  intent: string;
  reply: string;
  actions: ChatAction[];
}

export interface ChatErrorResult {
  success: false;
  code: 'NOT_CONFIGURED' | 'NETWORK_ERROR' | 'RATE_LIMITED' | 'VALIDATION_ERROR' | 'SERVER_ERROR';
  message: string;
}

export type SendChatResult = ChatApiResponse | ChatErrorResult;

export function getChatEndpointUrl(): string | null {
  const configured = import.meta.env.VITE_CHAT_API_URL;
  if (!configured || typeof configured !== 'string') return null;

  const trimmed = configured.trim().replace(/\/+$/, '');
  if (!trimmed) return null;

  return trimmed.endsWith('/api/chat') ? trimmed : `${trimmed}/api/chat`;
}

export async function sendChatMessage(message: string): Promise<SendChatResult> {
  const endpoint = getChatEndpointUrl();
  if (!endpoint) {
    return {
      success: false,
      code: 'NOT_CONFIGURED',
      message:
        'The live assistant service URL is not configured yet. You can still reach our hospital desk directly on WhatsApp (+91 9075023025) or call 02162 232299 for emergencies.',
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message }),
      signal: controller.signal,
    });

    let data: Partial<ChatApiResponse> & { error?: string } = {};
    try {
      data = await response.json();
    } catch {
      // Non-JSON response handled below
    }

    if (response.status === 429) {
      return {
        success: false,
        code: 'RATE_LIMITED',
        message:
          data.error ||
          'Too many messages sent briefly. Please wait a moment and try again, or enquire directly via WhatsApp.',
      };
    }

    if (response.status === 400 || response.status === 413 || response.status === 415) {
      return {
        success: false,
        code: 'VALIDATION_ERROR',
        message: data.error || 'Please check your question and try again.',
      };
    }

    if (!response.ok || !data.success || typeof data.reply !== 'string') {
      return {
        success: false,
        code: 'SERVER_ERROR',
        message:
          'Our chat assistant is temporarily unavailable right now. Please contact our desk on WhatsApp (+91 9075023025) or call 02162 232299 for 24/7 emergencies.',
      };
    }

    return {
      success: true,
      intent: data.intent || 'unknown',
      reply: data.reply,
      actions: Array.isArray(data.actions) ? data.actions : [],
    };
  } catch {
    return {
      success: false,
      code: 'NETWORK_ERROR',
      message:
        'Unable to connect to the assistant right now. Please message us on WhatsApp (+91 9075023025) or call our OPD/Emergency desk directly.',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
