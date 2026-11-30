# Heckler: design

## What it is
A browser game. You pick a comedian, heckle them, and hear their comeback out loud. You vote on replies, and the best ones teach the comedian what works.

## Why it works
- **Instant feedback.** A short heckle, a sharp reply, and a thumbs-up or thumbs-down take seconds, so it's easy to play repeatedly.
- **Personality.** Each comedian has a distinct style, so people come back for the one they like.
- **Players shape the comedy.** Votes feed back into the prompt, so the best jokes become examples for the next reply.
- **Spoken replies.** Hearing the comeback read out adds timing and performance that text can't.

## Scope (v1)
- Pick a comedian from a card gallery, each with a one-line description.
- Heckle in a text box, with a 500-character limit.
- Replies stream into a chat log and can be read aloud with a chosen voice.
- Thumbs up and down on every reply. Votes are one per browser per reply.
- A "Hall of Fame" wall of the top-rated replies per comedian.
- Works on phones.

## Architecture
- **Front end:** a static page on GitHub Pages. No secrets in the browser.
- **Database (Supabase, `heck_` tables):** `heck_personas`, `heck_replies`, `heck_votes`. Row-level security lets anyone read, and inserts into votes only.
- **Trigger:** each vote updates its reply's rating, so the ratings stay correct without extra requests.
- **Edge function `heckler`:** builds the prompt from the persona and its top-rated replies, calls the model with a server-side key, saves the reply, and returns it.

## Safety
- The model key lives only in Supabase secrets.
- The prompt forbids targeting protected traits, real private people, appearance, and health.
- **Not yet built:** an output filter. Required before the link is shared widely.
- Per-browser voting. Anyone who clears their storage can vote again. Acceptable for v1.

## Open questions
- Output filter: which list and where it runs (edge function, after the model reply).
- Rate limiting per IP or per voter, to control model cost.
- More comedians, and whether personas are user-created later.

## Roadmap
1. v1: the game above.
2. Filter and rate limit.
3. More personas, a daily challenge, and shareable replies.
