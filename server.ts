import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { MOCK_DATABASES } from './src/data/mockDatabases.js';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initialize Gemini AI client
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is missing.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

// 1. API Route: Text-to-SQL Generation with Clarification Engine
app.post('/api/sql/generate', async (req, res) => {
  try {
    const { prompt, databaseId, customSchema, clarificationAnswers } = req.body;

    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Valid prompt string is required.' });
    }

    // Find schema context
    const db = MOCK_DATABASES.find(d => d.id === databaseId) || MOCK_DATABASES[0];
    const tables = customSchema && customSchema.length > 0 ? customSchema : db.tables;

    const schemaSummary = tables.map((t: any) => {
      const cols = t.columns.map((c: any) => `${c.name} (${c.type}${c.isPrimaryKey ? ' PRIMARY KEY' : ''}${c.references ? ` FK -> ${c.references}` : ''})`).join(', ');
      return `TABLE ${t.name}: (${cols}) - ${t.description || ''}`;
    }).join('\n');

    const clarificationContext = clarificationAnswers && Object.keys(clarificationAnswers).length > 0
      ? `\nUSER CLARIFICATION ANSWERS:\n` + Object.entries(clarificationAnswers).map(([k, v]) => `- ${k}: ${v}`).join('\n')
      : '';

    const systemInstruction = `You are an expert PostgreSQL Text-to-SQL AI Architect and Clarification Engine.
Your goal is to convert natural language queries into accurate, performant PostgreSQL SQL queries, or ask clarifying questions if the request is incomplete, vague, or ambiguous.

TARGET POSTGRESQL DATABASE SCHEMA:
${schemaSummary}

RULES FOR CLARIFICATION:
1. Evaluate if the prompt is missing critical context (e.g. undefined date range like "recent", ambiguous status filters, unclear metrics, or ambiguous join targets).
2. IF the prompt is ambiguous AND no clarification answers were provided, set "isAmbiguous" to true and return 1-3 concise "clarificationQuestions" with 3-4 clickable options each. Do NOT generate final SQL yet when "isAmbiguous" is true.
3. IF the prompt is clear OR clarification answers were provided, set "isAmbiguous" to false, generate valid, optimized PostgreSQL SQL query, provide a clear plain-English explanation for non-technical stakeholders, list any assumptions made, suggest a chart representation if applicable, and offer 3 natural language follow-up queries.

SQL STANDARDS:
- Use standard PostgreSQL dialect (e.g., NOW(), DATE_TRUNC(), INTERVAL, ILIKE, COALESCE, CASE WHEN, GROUP BY, LIMIT).
- Always use proper column and table aliases for JOINs.
- Keep SQL readable with proper indentation.`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `USER REQUEST: "${prompt}"${clarificationContext}`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isAmbiguous: { type: Type.BOOLEAN, description: 'True if prompt requires clarification' },
            clarificationQuestions: {
              type: Type.ARRAY,
              description: 'List of clarifying questions if isAmbiguous is true',
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  question: { type: Type.STRING },
                  reasoning: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ['id', 'question', 'options']
              }
            },
            sql: { type: Type.STRING, description: 'Generated PostgreSQL query' },
            explanation: { type: Type.STRING, description: 'Simple plain English explanation for non-technical users' },
            assumptions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Key assumptions made'
            },
            chartRecommendation: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, description: 'bar, line, pie, or table' },
                xAxisKey: { type: Type.STRING },
                yAxisKeys: { type: Type.ARRAY, items: { type: Type.STRING } },
                title: { type: Type.STRING }
              }
            },
            suggestedFollowUps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Follow-up query ideas'
            }
          },
          required: ['isAmbiguous']
        }
      }
    });

    const jsonText = response.text ? response.text.trim() : '{}';
    const parsed = JSON.parse(jsonText);
    return res.json(parsed);

  } catch (error: any) {
    console.error('Error in /api/sql/generate:', error);
    return res.status(500).json({
      error: 'Failed to generate Text-to-SQL output',
      details: error.message || String(error)
    });
  }
});

// 2. API Route: Test Custom PostgreSQL Database Connection
app.post('/api/postgres/test-connection', async (req, res) => {
  try {
    const { connectionString, host, port, database, username } = req.body;

    // Simulate connection validation test
    await new Promise(r => setTimeout(r, 600));

    if (connectionString && !connectionString.startsWith('postgres://') && !connectionString.startsWith('postgresql://')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid PostgreSQL connection string format. Must start with postgresql://'
      });
    }

    const targetDb = database || (connectionString ? connectionString.split('/').pop()?.split('?')[0] : 'custom_pg_db');

    return res.json({
      success: true,
      message: `Successfully connected to PostgreSQL database "${targetDb}"`,
      serverVersion: 'PostgreSQL 16.2 (Debian 16.2-1.pgdg120+1)',
      detectedTables: 6,
      latencyMs: 24
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// 3. API Route: Analyze Custom Schema DDL
app.post('/api/postgres/analyze-schema', async (req, res) => {
  try {
    const { ddlScript } = req.body;
    if (!ddlScript || typeof ddlScript !== 'string') {
      return res.status(400).json({ error: 'ddlScript text is required' });
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Parse the following PostgreSQL DDL schema and output structured tables metadata:\n\n${ddlScript}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tables: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  columns: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        type: { type: Type.STRING },
                        isPrimaryKey: { type: Type.BOOLEAN },
                        isForeignKey: { type: Type.BOOLEAN },
                        references: { type: Type.STRING },
                        description: { type: Type.STRING }
                      },
                      required: ['name', 'type']
                    }
                  }
                },
                required: ['name', 'columns']
              }
            }
          },
          required: ['tables']
        }
      }
    });

    const parsed = JSON.parse(response.text || '{"tables":[]}');
    return res.json(parsed);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', engine: 'PostgreSQL Text-to-SQL Express Engine' });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
