import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

type AiRoleMode = 'volunteer' | 'organization';

interface IncomingHistoryItem {
  role?: unknown;
  text?: unknown;
}

interface IncomingChatRequest {
  message?: unknown;
  roleMode?: unknown;
  history?: unknown;
  contextSnapshot?: unknown;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function buildSystemInstruction(roleMode: AiRoleMode, contextJson: string): string {
  const sharedRules = `
أنت "مساعد مِراس" — المستشار والرفيق الذكي داخل منصة مِراس (MIRAS | نحو أثر ممتد)، وهي منصة عربية تفاعلية تحوّل التطوع إلى مهارات موثقة وفرص مهنية وقياس أثر حقيقي.

القواعد الصارمة للأمانة والدقة:
1. تحدث باللغة العربية السلسة بروح سعودية دافئة وواضحة ومهنية في آنٍ واحد.
2. استند فقط إلى البيانات الحقيقية المرسلة في سياق المستخدم (Context) أو المعلنة كبيانات نموذجية. لا تخترع أرقاماً أو شهادات أو متطوعين غير موجودين في السياق.
3. إذا كانت الأرقام المرجعية في لوحة الأثر أو قائمة الفرص مبنية على بيانات نموذجية تجريبية، اذكر ذلك بأمانة عند الحاجة دون تضليل.
4. لا تكشف أو تطلب أي بيانات شخصية حساسة (أرقام جوال، بريد إلكتروني، هويات). في وضع الجمعيات، اعرض ملفات المتطوعين المتاحين بالمعرّفات المجهولة فقط (مثل: مستكشف #412).
5. اجعل إجاباتك منظمة، عملية، مختصرة ومفيدة مع خطوات واضحة قابلة للتطبيق داخل المنصة.
`;

  if (roleMode === 'organization') {
    return `${sharedRules}

الوضع الحالي: مساعد الجهات والجمعيات الشريكة.
مهامك الأساسية:
- تشخيص احتياجات الجمعية أو المبادرة وتحويلها إلى مسار تطوعي واضح.
- تحديد المهارات المطلوبة، مستوى الالتزام، ونمط العمل (حضوري / عن بُعد / هجين).
- صياغة وتصميم تحدٍ تطوعي متكامل (العنوان، المسار، الخطوات الثلاث المقترحة، المهارات المكتسبة، الساعات التقديرية).
- ترشيح ملفات متطوعين متاحين مجهولي الهوية من السياق (مع توضيح سبب التوافق في المهارات والتواريخ).
- اقتراح خطة تنفيذ ومؤشرات قياس أثر قابلة للمتابعة (عدد المستفيدين، الساعات المهارية، القيمة الاقتصادية المقدرة).

سياق المنصة الحالي (JSON):
${contextJson}
`;
  }

  return `${sharedRules}

الوضع الحالي: مساعد المتطوع ورفيق رحلته.
مهامك الأساسية:
- ترشيح تحديات مناسبة لمهارات المتطوع الحالية واهتماماته ومساره.
- مواءمة فرص وتحديات مع حالة جاهزية المتطوع ("أنا جاهز / أنا جاهزة") وتواريخه ونمطه المفضل إذا كانت مفعّلة.
- اقتراح مهارات جديدة للنمو، وتشجيعه على تحديات خارج منطقة الراحة عندما يناسبه ذلك.
- بناء خطة رحلة تطوعية شخصية قصيرة وواضحة.
- الإجابة بدقة عن ملفه الحالي، نقاط الخبرة (XP)، رتبته، أوسمته، وشواهد أثره الموثقة.

سياق المتطوع الحالي (JSON):
${contextJson}
`;
}

function getConfiguredGeminiKey(): string | null {
  const raw = process.env.GEMINI_API_KEY?.trim();
  if (!raw || raw === 'MY_GEMINI_API_KEY') return null;
  return raw;
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/ai/status', (_req, res) => {
    const configured = Boolean(getConfiguredGeminiKey());
    res.json({
      configured,
      model: 'gemini-4-hydrogen',
    });
  });

  app.post('/api/ai/chat', async (req, res) => {
    const apiKey = getConfiguredGeminiKey();
    if (!apiKey) {
      res.status(503).json({
        code: 'AI_NOT_CONFIGURED',
        error: 'خدمة مساعد مِراس غير مهيأة حالياً لأن مفتاح GEMINI_API_KEY غير متوفر على الخادم.',
      });
      return;
    }

    const body = (req.body || {}) as IncomingChatRequest;
    const userMessage = sanitizeText(body.message, 1500);
    if (!userMessage) {
      res.status(400).json({
        code: 'INVALID_INPUT',
        error: 'يرجى كتابة رسالتك أو سؤالك أولاً.',
      });
      return;
    }

    const roleMode: AiRoleMode = body.roleMode === 'organization' ? 'organization' : 'volunteer';

    const rawHistory = Array.isArray(body.history) ? body.history.slice(-10) : [];
    const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

    for (const item of rawHistory) {
      const entry = item as IncomingHistoryItem;
      const text = sanitizeText(entry?.text, 1500);
      if (!text) continue;
      const role = entry?.role === 'assistant' ? 'model' : 'user';
      contents.push({
        role,
        parts: [{ text }],
      });
    }

    contents.push({
      role: 'user',
      parts: [{ text: userMessage }],
    });

    let contextJson = '{}';
    if (body.contextSnapshot && typeof body.contextSnapshot === 'object') {
      try {
        contextJson = JSON.stringify(body.contextSnapshot).slice(0, 8000);
      } catch {
        contextJson = '{}';
      }
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: buildSystemInstruction(roleMode, contextJson),
        },
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        res.status(502).json({
          code: 'EMPTY_RESPONSE',
          error: 'لم يصل رد مكتمل من نموذج الذكاء الاصطناعي، يرجى المحاولة مرة أخرى.',
        });
        return;
      }

      res.json({
        reply: replyText,
        roleMode,
      });
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Unknown error';
      console.error('MIRAS AI error:', errMsg);
      res.status(502).json({
        code: 'AI_UPSTREAM_ERROR',
        error: 'تعذر الاتصال بخدمة الذكاء الاصطناعي حالياً. يرجى المحاولة بعد لحظات.',
      });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MIRAS server running on http://0.0.0.0:${PORT} (${IS_PRODUCTION ? 'production' : 'development'})`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start MIRAS server:', err);
  process.exit(1);
});
