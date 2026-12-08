import 'dotenv/config';
import express from 'express';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI, ThinkingLevel, Type} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

interface BusinessPayload {
  name: string;
  category: string;
  location: string;
  description: string;
  contact: string;
  targetAudience: string;
}

interface ProductPayload {
  name: string;
  price: string;
  description: string;
  category: string;
}

interface AnalyticsPayload {
  timeframe: string;
  channelFilter: string;
  reach: number;
  engagementRate: number;
  clicks: number;
  conversionRate: number;
  topPlatform: string;
  lowestPerformingChannel: string;
}

function cleanString(value: unknown, maxLen = 600): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function validateBusiness(raw: unknown): BusinessPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const name = cleanString(obj.name, 140);
  const category = cleanString(obj.category, 100);
  const location = cleanString(obj.location, 160);
  const description = cleanString(obj.description, 800);
  const contact = cleanString(obj.contact, 200);
  const targetAudience = cleanString(obj.targetAudience, 400);
  if (!name || !category) return null;
  return {name, category, location, description, contact, targetAudience};
}

function validateProduct(raw: unknown): ProductPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const name = cleanString(obj.name, 140);
  const price = cleanString(obj.price, 60);
  const description = cleanString(obj.description, 800);
  const category = cleanString(obj.category, 100);
  if (!name) return null;
  return {name, price: price || 'N/A', description, category: category || 'General'};
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_API_KEY');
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

async function callGeminiWithRetry<T>(
  prompt: string,
  systemInstruction: string,
  responseSchema: Record<string, unknown>,
): Promise<T> {
  const ai = getGeminiClient();
  const maxAttempts = 3;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Empty response returned from Gemini.');
      }
      return JSON.parse(rawText) as T;
    } catch (error: unknown) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      const isRetryable =
        msg.includes('503') ||
        msg.includes('500') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('DEADLINE_EXCEEDED');
      if (!isRetryable || attempt === maxAttempts) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * Math.pow(2, attempt - 1)));
    }
  }
  throw lastError;
}

function formatApiError(error: unknown): {status: number; message: string} {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw === 'MISSING_API_KEY') {
    return {
      status: 500,
      message:
        'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets to generate AI content.',
    };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return {
      status: 403,
      message:
        'Gemini API access was denied or the API key is invalid. Please verify your key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Rate limit reached while calling Gemini AI. Please wait a moment and try again.',
    };
  }
  if (raw.includes('NOT_FOUND') || raw.includes('404')) {
    return {
      status: 404,
      message: 'The configured AI model could not be reached. Please try again shortly.',
    };
  }
  return {
    status: 500,
    message: `Unable to generate AI output right now: ${raw.slice(0, 180)}`,
  };
}

function buildContextBlock(business: BusinessPayload, product: ProductPayload): string {
  return [
    `Business Name: ${business.name}`,
    `Business Category: ${business.category}`,
    `Location: ${business.location || 'Local area'}`,
    `Business Description: ${business.description || 'Local small business'}`,
    `Contact Info: ${business.contact || 'Not specified'}`,
    `Target Audience: ${business.targetAudience || 'Local customers'}`,
    `Featured Product/Service: ${product.name}`,
    `Product Category: ${product.category}`,
    `Product Price: ${product.price}`,
    `Product Description: ${product.description || 'Signature offering'}`,
  ].join('\n');
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  app.get('/api/health', (_req, res) => {
    res.json({ok: true});
  });

  app.post('/api/ai/content', async (req, res) => {
    try {
      const business = validateBusiness(req.body?.business);
      const product = validateProduct(req.body?.product);
      if (!business || !product) {
        return res.status(400).json({
          error: 'Please complete your Business Profile (name & category) and Product Name first.',
        });
      }
      const tone = cleanString(req.body?.tone, 60) || 'Warm, trustworthy, and local-friendly';
      const focus = cleanString(req.body?.focus, 200) || 'Highlight product quality and encourage local visits or orders';

      const prompt = `Create ready-to-publish digital marketing copy for this small business and product.\n\n${buildContextBlock(
        business,
        product,
      )}\n\nDesired Tone: ${tone}\nCampaign Focus: ${focus}\n\nGenerate 3 Instagram captions (each with a distinct angle), 2 Facebook promotional posts, 5 short marketing slogans, 12 practical hashtags (including location-relevant ones if location is provided), and 2 structured product advertisements.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          instagramCaptions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                angle: {type: Type.STRING},
                caption: {type: Type.STRING},
              },
              required: ['angle', 'caption'],
            },
          },
          facebookPosts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: {type: Type.STRING},
                post: {type: Type.STRING},
              },
              required: ['title', 'post'],
            },
          },
          slogans: {
            type: Type.ARRAY,
            items: {type: Type.STRING},
          },
          hashtags: {
            type: Type.ARRAY,
            items: {type: Type.STRING},
          },
          productAds: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                format: {type: Type.STRING},
                headline: {type: Type.STRING},
                primaryText: {type: Type.STRING},
                callToAction: {type: Type.STRING},
              },
              required: ['format', 'headline', 'primaryText', 'callToAction'],
            },
          },
        },
        required: ['instagramCaptions', 'facebookPosts', 'slogans', 'hashtags', 'productAds'],
      };

      const data = await callGeminiWithRetry(
        prompt,
        'You are a practical digital marketing strategist for small local businesses, cafes, restaurants, boutiques, and home-based brands. Write authentic, clear, high-converting copy without jargon or clichés.',
        schema,
      );
      return res.json(data);
    } catch (error) {
      const formatted = formatApiError(error);
      return res.status(formatted.status).json({error: formatted.message});
    }
  });

  app.post('/api/ai/campaign', async (req, res) => {
    try {
      const business = validateBusiness(req.body?.business);
      const product = validateProduct(req.body?.product);
      if (!business || !product) {
        return res.status(400).json({
          error: 'Please save your Business Profile and Product Information before planning campaigns.',
        });
      }
      const goalOverride = cleanString(req.body?.goalOverride, 120) || 'Grow awareness and drive repeat orders';
      const budgetTier = cleanString(req.body?.budgetTier, 80) || 'Lean local budget ($50–$200/month)';

      const prompt = `Design 3 realistic, actionable marketing campaigns tailored for this small business.\n\n${buildContextBlock(
        business,
        product,
      )}\n\nPrimary Goal: ${goalOverride}\nBudget Level: ${budgetTier}\n\nEach campaign must include a concrete objective, recommended platform, duration, realistic budget note, suggested strategy, 3–4 weekly execution steps, and expected outcome.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          campaigns: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: {type: Type.STRING},
                objective: {type: Type.STRING},
                platform: {type: Type.STRING},
                duration: {type: Type.STRING},
                budgetSuggestion: {type: Type.STRING},
                strategySummary: {type: Type.STRING},
                actionSteps: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      week: {type: Type.STRING},
                      task: {type: Type.STRING},
                    },
                    required: ['week', 'task'],
                  },
                },
                expectedOutcome: {type: Type.STRING},
              },
              required: [
                'name',
                'objective',
                'platform',
                'duration',
                'budgetSuggestion',
                'strategySummary',
                'actionSteps',
                'expectedOutcome',
              ],
            },
          },
        },
        required: ['campaigns'],
      };

      const data = await callGeminiWithRetry(
        prompt,
        'You are a small-business marketing planner. Recommend realistic, resource-conscious campaigns suited to local businesses and independent makers.',
        schema,
      );
      return res.json(data);
    } catch (error) {
      const formatted = formatApiError(error);
      return res.status(formatted.status).json({error: formatted.message});
    }
  });

  app.post('/api/ai/segments', async (req, res) => {
    try {
      const business = validateBusiness(req.body?.business);
      const product = validateProduct(req.body?.product);
      if (!business || !product) {
        return res.status(400).json({
          error: 'Please save your Business Profile and Product Information to identify customer segments.',
        });
      }

      const prompt = `Identify 4 distinct, estimated potential customer segments for this small business and product.\n\n${buildContextBlock(
        business,
        product,
      )}\n\nFor each segment, provide a clear segment name, realistic age group range, estimated share percentage (summing close to 100), 3–4 specific interests, 2–3 relevant local/community locations or neighborhoods/venues, buying motivation, and best marketing channel. Include a brief methodologyNote clarifying these are AI-estimated audience profiles.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          methodologyNote: {type: Type.STRING},
          segments: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                segmentName: {type: Type.STRING},
                ageGroup: {type: Type.STRING},
                estimatedSharePercent: {type: Type.INTEGER},
                interests: {
                  type: Type.ARRAY,
                  items: {type: Type.STRING},
                },
                locations: {
                  type: Type.ARRAY,
                  items: {type: Type.STRING},
                },
                buyingMotivation: {type: Type.STRING},
                bestChannel: {type: Type.STRING},
              },
              required: [
                'segmentName',
                'ageGroup',
                'estimatedSharePercent',
                'interests',
                'locations',
                'buyingMotivation',
                'bestChannel',
              ],
            },
          },
        },
        required: ['methodologyNote', 'segments'],
      };

      const data = await callGeminiWithRetry(
        prompt,
        'You are a local consumer insights analyst. Clearly frame segments as directional estimates grounded in the business category, price point, and location.',
        schema,
      );
      return res.json(data);
    } catch (error) {
      const formatted = formatApiError(error);
      return res.status(formatted.status).json({error: formatted.message});
    }
  });

  app.post('/api/ai/offers', async (req, res) => {
    try {
      const business = validateBusiness(req.body?.business);
      const product = validateProduct(req.body?.product);
      if (!business || !product) {
        return res.status(400).json({
          error: 'Please save your Business Profile and Product Information to generate offer recommendations.',
        });
      }

      const prompt = `Recommend 4 profitable promotional offers, discounts, and bundle deals tailored to this product's price (${product.price}) and business type (${business.category}).\n\n${buildContextBlock(
        business,
        product,
      )}\n\nInclude a brief pricingContext summary and 4 diverse offer ideas (such as a bundle offer, first-time buyer incentive, repeat-customer perk, and off-peak/flash local deal) with promo codes, discount values, margin-protection notes, eligibility rules, and a short promotional copy hook.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          pricingContext: {type: Type.STRING},
          offers: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: {type: Type.STRING},
                offerType: {type: Type.STRING},
                promoCode: {type: Type.STRING},
                discountValue: {type: Type.STRING},
                marginNote: {type: Type.STRING},
                eligibility: {type: Type.STRING},
                copyHook: {type: Type.STRING},
              },
              required: [
                'title',
                'offerType',
                'promoCode',
                'discountValue',
                'marginNote',
                'eligibility',
                'copyHook',
              ],
            },
          },
        },
        required: ['pricingContext', 'offers'],
      };

      const data = await callGeminiWithRetry(
        prompt,
        'You are a retail and hospitality pricing advisor who helps small businesses boost average order value without eroding profit margins.',
        schema,
      );
      return res.json(data);
    } catch (error) {
      const formatted = formatApiError(error);
      return res.status(formatted.status).json({error: formatted.message});
    }
  });

  app.post('/api/ai/improvements', async (req, res) => {
    try {
      const business = validateBusiness(req.body?.business);
      const product = validateProduct(req.body?.product);
      const rawMetrics = req.body?.metrics as AnalyticsPayload | undefined;

      if (!business || !product || !rawMetrics) {
        return res.status(400).json({
          error: 'Business profile, product info, and campaign metrics are required for AI analysis.',
        });
      }

      const metricsSummary = [
        `Selected Timeframe: ${cleanString(rawMetrics.timeframe, 60)}`,
        `Channel Scope: ${cleanString(rawMetrics.channelFilter, 60)}`,
        `Simulated Campaign Reach: ${Number(rawMetrics.reach) || 0}`,
        `Simulated Engagement Rate: ${Number(rawMetrics.engagementRate) || 0}%`,
        `Simulated Clicks: ${Number(rawMetrics.clicks) || 0}`,
        `Simulated Conversion Rate: ${Number(rawMetrics.conversionRate) || 0}%`,
        `Top Performing Platform: ${cleanString(rawMetrics.topPlatform, 80)}`,
        `Underperforming Channel: ${cleanString(rawMetrics.lowestPerformingChannel, 80)}`,
      ].join('\n');

      const prompt = `Analyze these simulated campaign performance metrics alongside the business and product details, then recommend concrete improvements for future campaigns.\n\n${buildContextBlock(
        business,
        product,
      )}\n\nCampaign Performance Snapshot:\n${metricsSummary}\n\nProvide an overallDiagnosis and 4 prioritized recommendations (each with area, priority: "High" | "Medium" | "Quick Win", observation, actionPlan, and projectedImpact).`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          overallDiagnosis: {type: Type.STRING},
          recommendations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                area: {type: Type.STRING},
                priority: {type: Type.STRING},
                observation: {type: Type.STRING},
                actionPlan: {type: Type.STRING},
                projectedImpact: {type: Type.STRING},
              },
              required: ['area', 'priority', 'observation', 'actionPlan', 'projectedImpact'],
            },
          },
        },
        required: ['overallDiagnosis', 'recommendations'],
      };

      const data = await callGeminiWithRetry(
        prompt,
        'You are a performance marketing advisor. Give practical, specific next-step optimizations tied directly to the metrics provided.',
        schema,
      );
      return res.json(data);
    } catch (error) {
      const formatted = formatApiError(error);
      return res.status(formatted.status).json({error: formatted.message});
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MarketMate AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
