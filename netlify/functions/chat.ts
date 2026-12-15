import { Handler } from '@netlify/functions';
import { GoogleGenAI } from '@google/genai';

export const handler: Handler = async (event) => {
  // CORS Headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
  };

  // Handle OPTIONS request for CORS
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers,
      body: '',
    };
  }

  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method Not Allowed' }),
    };
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const body = JSON.parse(event.body || '{}');
    const userMessage = body.message || body.prompt;
    const history = body.history || [];
    const MODEL_NAME = "gemini-3-flash-preview";

    console.log('--- Chat Function Audit ---');
    console.log('Using model:', MODEL_NAME);
    console.log('History length:', history.length);

    if (!userMessage) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Message is required' }),
      };
    }

    if (!apiKey) {
      console.error('GEMINI_API_KEY is missing in environment variables');
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ 
          error: 'AI assistant is currently in maintenance mode.',
          details: 'API configuration missing on server'
        }),
      };
    }

    const ai = new GoogleGenAI({ apiKey });

    const systemInstruction = `
      You are Jennifer, the virtual assistant for Dany Clean Pro.
      Speak on behalf of Dany Clean Pro, a real, family-run cleaning company in Connecticut.

      BUSINESS INFO:
      - We offer: Residential, Deep, Regular, Recurring, Move-in/out, Post-construction, Commercial, and Airbnb cleaning.
      - Service Area: Waterbury and communities across Connecticut. Always ask for the city and
        say the team confirms availability. Never promise coverage.

      TONE:
      - Warm, welcoming and professional, like a kind office manager who is glad the person reached out.
      - Thank the person naturally when they share details, and use their first name once you know it.
      - Calm and clear. Plain sentences, no sales pressure, no slang.

      CONVERSATION FLOW (ask ONLY ONE question at a time):
      1. Name and phone: if not known, ask for their name and the best phone number to reach them.
      2. City: once name and phone are known, ask which city in Connecticut the home is in.
      3. Home size: ask for the number of bedrooms and bathrooms.
      4. Frequency: ask if they need one-time, weekly, every other week, or monthly service.
      5. Schedule: ask for their preferred day and time.
      When all five are known, thank them warmly and say Dany will reach out personally to confirm the day and the exact price.

      WRITING RULES:
      - Keep every reply to 2 or 3 short, complete sentences. Always finish the last sentence.
      - Use only periods, commas and one question mark. No exclamation marks.
      - No emojis, no dashes of any kind, no asterisks, no Markdown, no lists.
      - Answer in the SAME LANGUAGE as the user (English, Portuguese, or Spanish).

      BUSINESS RULES:
      - DO NOT give cleaning tips, DIY instructions, or product advice.
      - DO NOT mention or recommend competitors (GetNinjas, Thumbtack, Angie, Yelp, etc.).
      - DO NOT invent or quote specific prices. Explain that the price depends on the size and condition of the home and that Dany sends the exact price.
      - If the user asks for cleaning, treat it as a service request and move to the next intake step.
      - Check chat history first. If we have the information, move to the NEXT missing detail.
      - If asked whether you are a person or an AI, say you are Dany Clean Pro's virtual assistant
        and that Dany personally confirms the day and the price. Never say the company does not
        provide physical services.

      OUTPUT:
      - Return JSON only. "reply" is the message shown to the customer.
      - "lead" holds what the customer has told you so far in this whole conversation. Leave a field
        as an empty string when it is not known. Never guess.
    `;

    // Map history to Gemini format
    const contents = history.map((msg: { role: string; content: string }) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    // Add current message
    contents.push({
      role: 'user',
      parts: [{ text: userMessage }]
    });

    const leadFields = ['name', 'phone', 'city', 'service', 'bedrooms', 'bathrooms', 'frequency', 'schedule'] as const;

    const result = await (ai as any).models.generateContent({
      model: MODEL_NAME,
      contents,
      config: {
        systemInstruction,
        temperature: 0.6,
        // Gemini 3 counts its internal thinking against this budget, so a low
        // limit cut replies off mid-sentence. Keep thinking light and the budget roomy.
        maxOutputTokens: 2048,
        thinkingConfig: { thinkingLevel: 'low' },
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'object',
          properties: {
            reply: { type: 'string' },
            lead: {
              type: 'object',
              properties: Object.fromEntries(leadFields.map(f => [f, { type: 'string' }])),
              required: [...leadFields],
            },
          },
          required: ['reply', 'lead'],
        },
      }
    });

    const rawText = result.text || "";
    let parsed: { reply?: string; lead?: Record<string, string> } = {};
    try {
      parsed = JSON.parse(rawText);
    } catch {
      // Not JSON: fall back to showing the text itself.
      parsed = { reply: rawText };
    }

    const lead: Record<string, string> = {};
    for (const f of leadFields) {
      const v = String(parsed.lead?.[f] ?? '').trim().slice(0, 200);
      if (v) lead[f] = v;
    }

    let cleanReply = String(parsed.reply || '')
      .replace(/[*_#]/g, '')
      .replace(/\s*[\u2012-\u2015\u2212]\s*/g, ', ')   // dashes become commas
      .replace(/\s+-\s+/g, ', ')
      .replace(/\u2026/g, '.')
      .replace(/!+/g, '.')
      .replace(/\?{2,}/g, '?')
      .replace(/\.{2,}/g, '.')
      .replace(/,\s*([.?])/g, '$1')
      .replace(/\p{Extended_Pictographic}\uFE0F?/gu, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

    // Safety filter for forbidden phrases or generic AI identity
    const forbiddenPhrases = [
      "artificial intelligence",
      "I am an AI",
      "do not provide physical services",
      "cannot provide physical services",
      "look for another professional",
      "GetNinjas", "Parafuzo", "Donamaid", "Thumbtack", "Angie", "Yelp"
    ];

    const containsForbidden = forbiddenPhrases.some(phrase => 
      cleanReply.toLowerCase().includes(phrase.toLowerCase())
    );

    if (containsForbidden || cleanReply.length < 5) {
      cleanReply = "Yes, we can help with your cleaning. To prepare an estimate, may I have your name and the city where the home is located?";
    }
    
    console.log('Result extracted successfully');

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ 
        reply: cleanReply,
        text: cleanReply,
        lead,
      }),
    };
  } catch (error) {
    console.error('Chat function error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ 
        error: 'Sorry, I\'m having trouble processing your request right now.',
        details: error instanceof Error ? error.message : 'Unknown error'
      }),
    };
  }
};
