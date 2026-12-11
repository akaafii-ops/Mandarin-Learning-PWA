# Secure AI tutor backend

The PWA calls `VITE_AI_API_URL`. This folder contains a Cloudflare Worker starter.

Configure Worker secrets:
- `OPENAI_API_KEY` (secret)
- `OPENAI_MODEL` (optional variable; select a model available to your API project)

Deploy the Worker, then set the PWA environment variable `VITE_AI_API_URL` to its `/tutor` endpoint.

The Worker keeps the API key server-side. It uses the OpenAI Responses API. API usage is billed separately from a ChatGPT subscription.

Before public deployment, add authentication, per-user rate limits, abuse controls, logging minimisation and a privacy notice. The sample is a starter, not a production security review.
