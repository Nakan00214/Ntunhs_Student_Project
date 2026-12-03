import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen';

app.use(express.json({ limit: '100kb' }));

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const SLOT_NAMES: Record<string, string> = {
  fasting: '清晨空腹',
  before_meal: '餐前',
  after_meal: '飯後2小時',
  bedtime: '睡前',
  other: '隨時',
};

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'healthvibe-redflag-analyzer',
    aiConfigured: Boolean(createGeminiClient()),
    model: GEMINI_MODEL,
  });
});

app.post('/api/encourage', async (req: Request, res: Response) => {
  try {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: '目前尚未設定伺服器端 GEMINI_API_KEY，暫時無法生成 AI 專屬鼓勵。',
      });
      return;
    }

    const body = req.body ?? {};
    const slotKey = typeof body.slot === 'string' ? body.slot : 'other';
    const slotLabel = SLOT_NAMES[slotKey] || '日常';
    const glucose =
      typeof body.glucose === 'number' && Number.isFinite(body.glucose) && body.glucose >= 20 && body.glucose <= 700
        ? Math.round(body.glucose)
        : undefined;
    const systolicBP =
      typeof body.systolicBP === 'number' && Number.isFinite(body.systolicBP) && body.systolicBP >= 50 && body.systolicBP <= 260
        ? Math.round(body.systolicBP)
        : undefined;
    const diastolicBP =
      typeof body.diastolicBP === 'number' && Number.isFinite(body.diastolicBP) && body.diastolicBP >= 30 && body.diastolicBP <= 180
        ? Math.round(body.diastolicBP)
        : undefined;
    const streak =
      typeof body.streak === 'number' && Number.isFinite(body.streak) && body.streak >= 0
        ? Math.min(9999, Math.floor(body.streak))
        : 1;
    const tags = Array.isArray(body.tags)
      ? body.tags.filter((t: unknown): t is string => typeof t === 'string').slice(0, 6)
      : [];
    const note =
      typeof body.note === 'string' ? body.note.trim().slice(0, 120) : '';
    const recentTrend =
      typeof body.recentTrend === 'string' ? body.recentTrend.trim().slice(0, 100) : '';

    if (glucose === undefined && (systolicBP === undefined || diastolicBP === undefined)) {
      res.status(400).json({ error: '請至少提供血糖或血壓數值。' });
      return;
    }

    const summaryParts: string[] = [
      `量測時段：${slotLabel}`,
      `目前已連續紀錄天數：第 ${streak} 天`,
    ];
    if (glucose !== undefined) {
      summaryParts.push(`本次血糖：${glucose} mg/dL`);
    }
    if (systolicBP !== undefined && diastolicBP !== undefined) {
      summaryParts.push(`本次血壓：${systolicBP}/${diastolicBP} mmHg`);
    }
    if (tags.length > 0) {
      summaryParts.push(`生活標籤：${tags.join('、')}`);
    }
    if (note) {
      summaryParts.push(`使用者備註：「${note}」`);
    }
    if (recentTrend) {
      summaryParts.push(`近期趨勢參考：${recentTrend}`);
    }

    const prompt = `請針對以下這位台灣使用者的當次量測紀錄，寫一段溫暖、可愛、像日系手帳柴犬小醫師一樣的專屬鼓勵話語：\n${summaryParts.join('\n')}`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          '你是「HealthVibe Ｑ版健康手帳」裡溫暖又親切的台灣柴犬小醫師，陪伴每天量測血糖與血壓的民眾與長輩。' +
          '請使用自然道地的台灣繁體中文口吻（偶爾可帶一點可愛語助詞但不要過度浮誇）。' +
          '長度請嚴格控制在 55～85 個中文字以內，單一段落、不要用條列符號或 Markdown。' +
          '內容必須真誠回應使用者的實際數字、量測時段、連續天數或備註：' +
          '1. 數值理想時熱烈讚美並鼓勵維持；' +
          '2. 數值偏高時絕對不責怪，改用溫柔安撫與一個微小的生活小建議（例如散步15分、喝溫水、減鹽）；' +
          '3. 若血糖低於 70 mg/dL，務必優先溫暖提醒立即補充 15g 含糖食物並在 15 分鐘後複測；' +
          '4. 不做醫療診斷，不開立藥物處方。',
      },
    });

    const text = (response.text ?? '').trim();
    if (!text) {
      res.status(502).json({ error: 'AI 暫時沒有回傳文字，請稍後再試一次。' });
      return;
    }

    res.json({ message: text });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/encourage] Gemini API error:', errMsg);
    res.status(500).json({
      error: '柴犬 AI 小醫師目前忙線中，請稍後再試一次。',
      detail: errMsg,
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HealthVibe server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
