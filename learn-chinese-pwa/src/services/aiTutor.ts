export type ChatMessage = { role: 'user' | 'assistant'; content: string }

/**
 * Calls your own backend endpoint. The backend should hold the provider API key.
 * Do not place private API keys in frontend code or VITE_ environment variables.
 * Expected POST body: { messages: ChatMessage[] }
 * Expected response: { reply: string }
 */
export async function askTutor(messages: ChatMessage[]): Promise<string> {
  const endpoint = import.meta.env.VITE_AI_API_URL
  if (!endpoint) {
    return '你好！ I’m your panda tutor. The AI connection is not configured yet. For now, try asking me: “How do I introduce myself in Mandarin?”'
  }
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages })
  })
  if (!response.ok) throw new Error(`Tutor service returned ${response.status}`)
  const data = await response.json() as { reply?: string }
  if (!data.reply) throw new Error('The tutor service did not return a reply.')
  return data.reply
}
