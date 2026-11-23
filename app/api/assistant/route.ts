import { NextRequest, NextResponse } from 'next/server';
import { getAssistantAnswer, detectProvider, testApiKey, ChatMessageParam } from '@/lib/assistant/ai-service';

export const dynamic = 'force-dynamic';

function getEffectiveServerKey(): string {
  const raw = (
    process.env.AI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.OPENAI_API_KEY ||
    process.env.DEEPSEEK_API_KEY ||
    process.env.GROQ_API_KEY ||
    ''
  ).trim();

  if (!raw || raw.includes('ВАШ_КЛЮЧ') || raw.includes('your-key')) {
    return '';
  }
  return raw;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const clientKey = req.headers.get('x-ai-key') || body?.apiKey;
    const effectiveKey = (clientKey && clientKey.trim().length > 5) ? clientKey.trim() : getEffectiveServerKey();

    // 1. Режим тестирования ключа (быстрый пинг без длинной генерации)
    if (body?.testOnly) {
      if (!effectiveKey) {
        return NextResponse.json(
          { ok: false, error: 'API-ключ не передан' },
          { status: 400 }
        );
      }
      const testResult = await testApiKey(effectiveKey, process.env.AI_PROVIDER);
      return NextResponse.json(testResult);
    }

    // 2. Обычный запрос сообщения
    const message = body?.message;
    const history: ChatMessageParam[] = Array.isArray(body?.history) ? body.history : [];

    if (!message || typeof message !== 'string' || !message.trim()) {
      return NextResponse.json(
        { error: 'Сообщение не может быть пустым' },
        { status: 400 }
      );
    }

    const response = await getAssistantAnswer(message.trim(), history, effectiveKey);
    return NextResponse.json(response);
  } catch (error: any) {
    console.error('[API Assistant Route] Ошибка:', error);
    return NextResponse.json(
      { 
        error: 'Внутренняя ошибка сервиса ассистента',
        details: error?.message || String(error)
      },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const clientKey = req.headers.get('x-ai-key');
  const serverKey = getEffectiveServerKey();
  const effectiveKey = (clientKey && clientKey.trim().length > 5) ? clientKey.trim() : serverKey;

  const hasKey = effectiveKey.length > 5;
  const provider = hasKey ? detectProvider(effectiveKey, process.env.AI_PROVIDER) : 'local-knowledge';

  return NextResponse.json({
    status: 'ok',
    hasKey,
    hasServerKey: serverKey.length > 5,
    isClientKey: Boolean(clientKey && clientKey.trim().length > 5),
    provider,
    keyMasked: hasKey ? `${effectiveKey.substring(0, 4)}...${effectiveKey.substring(effectiveKey.length - 4)}` : null
  });
}
