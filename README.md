# GetBot Studio

Install dependencies with `npm install`. Copy `.env.example` to `.env.local` and set the Gemini API key, a Gemini model supporting URL Context, the Supabase URL, its publishable key, and its server-only service role key. Run `schema.sql` in the Supabase SQL editor and configure its Auth Site URL and redirect allowlist for your deployment origin. Enable email magic links.

Run `npm run dev` and visit http://localhost:3000. For a production Next.js server run `npm run build` then `npm start`. Keep the same publicly reachable HTTPS origin for published embeds.

Enter a public business URL to generate a draft from the page Gemini retrieves. Refine it with instructions, test visitor conversations, and publish a snapshot. Copy the script into the business website. Visitor contact forms save requests visible in the owner's editor. Preview forms simulate submission. Real bookings, payments and external CRM writes require separate integrations.


## Knowledge retrieval and shared usage limits

Apply [knowledge.sql](knowledge.sql) after `schema.sql` to enable pgvector ranking and shared rate limits in Supabase. During local development before the migration, GetBot ranks embeddings in the server and limits requests per process. Existing bots can answer using passages from saved knowledge. Use **Settings → Refresh from website** to index their primary source or **Sources** to index extra pages and pasted text.

Use **Test** to check that a draft answer includes expected facts, then publish when ready. Source changes and their passage embeddings are saved with the draft and published as a snapshot.

Run `npm run typecheck` to check the TypeScript application.
