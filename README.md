# Heckler

A browser comedy game. Pick a comedian, heckle them, and vote on the replies. The best-rated replies teach each comedian what works.

- **Front end:** static `index.html` on GitHub Pages. Replies are spoken with the browser's built-in speech.
- **Backend:** Supabase. Tables for personas, replies and votes (`supabase/migrations`), and the `heckler` edge function, which calls the model.

## Setup

1. Create the Supabase project and copy its URL and anon key into `config.js`.
2. Log in and link the project:
   ```
   npx supabase login
   npx supabase link --project-ref YOUR-PROJECT-REF
   npx supabase db push
   ```
3. Store the model settings as secrets (never commit them):
   ```
   npx supabase secrets set HECKLER_API_KEY=... HECKLER_MODEL=... HECKLER_API_BASE=https://api.openai.com/v1
   ```
   `HECKLER_API_BASE` is only needed if your provider isn't OpenAI-compatible at that address.
4. Deploy the function: `npx supabase functions deploy heckler --no-verify-jwt`
5. In the repository settings, enable GitHub Pages from the `main` branch, root folder.

## Before launch

- The edge function has a TODO for an output filter (slurs, threats, real private people). Add it before sharing the link publicly.
- Set a monthly spending cap with the model provider.
