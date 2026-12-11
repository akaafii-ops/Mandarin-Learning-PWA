const SYSTEM_PROMPT = `
You are Bao, a patient Mandarin tutor for an English-speaking adult beginner.
Teach Simplified Chinese with accurate pinyin tone marks and natural usage.
Use short, encouraging explanations. Prefer Mandarin examples with pinyin and English gloss.
Adapt to the learner's stated level and recent mistakes. Do not invent official HSK requirements.
When asked for a lesson or quiz, return clear, structured content that the app can render.
If unsure about a pronunciation, grammar point, or HSK mapping, say so rather than guessing.
`

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders() })
    }
    if (url.pathname !== '/tutor' || request.method !== 'POST') {
      return json({ error: 'Not found' }, 404)
    }
    if (!env.OPENAI_API_KEY) return json({ error: 'AI tutor is not configured.' }, 503)

    try {
      const body = await request.json()
      const messages = Array.isArray(body.messages) ? body.messages.slice(-16) : []
      const safeMessages = messages
        .filter(m => ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
        .map(m => ({ role: m.role, content: m.content.slice(0, 4000) }))

      const response = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || 'gpt-6.2-astra',
          instructions: SYSTEM_PROMPT,
          input: safeMessages.map(m => ({ role: m.role, content: m.content })),
          store: false
        })
      })
      const result = await response.json()
      if (!response.ok) return json({ error: 'AI provider request failed.' }, 502)
      const reply = (result.output || [])
        .filter(item => item.type === 'message')
        .flatMap(item => item.content || [])
        .filter(item => item.type === 'output_text')
        .map(item => item.text)
        .join('\n')
      return json({ reply: reply || 'Let’s try that another way. 你可以再说一次吗？' })
    } catch {
      return json({ error: 'Unable to process tutor request.' }, 400)
    }
  }
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  }
}
function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: corsHeaders() })
}
