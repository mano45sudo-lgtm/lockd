# Waitlist → Google Sheet (Excel)

Every signup on the waitlist page becomes one row in a Google Sheet. Download it any time as
Excel: **File → Download → Microsoft Excel (.xlsx)**.

Columns: submitted at (UTC), name, email, "I am a", "What would make Lockd better", UTM source / medium /
campaign, the page they came from, country, city, device. One row per email: if someone signs up
twice, they're told their existing place in line and no duplicate row is added.

## One-time setup (about 5 minutes)

1. Create a new Google Sheet, e.g. **Lockd waitlist**, in the Google account that should own the data.
2. In the sheet: **Extensions → Apps Script**. Delete the sample code and paste in
   [`apps-script.gs`](apps-script.gs).
3. Change `SECRET` at the top to a long random string (e.g. from a password generator). Save.
4. **Deploy → New deployment → Select type: Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Deploy, approve the permissions Google asks for, and copy the **Web app URL**.
5. Give the site the URL and the secret:
   - Cloudflare (production), from `apps/web`:
     ```
     npx wrangler secret put WAITLIST_WEBHOOK_URL
     npx wrangler secret put WAITLIST_SECRET
     ```
   - Local testing: put the same two values in `apps/web/.env.local` (for `pnpm dev`) or
     `apps/web/.dev.vars` (for `pnpm preview`). Both files are git-ignored.

The secret means only the Lockd site can write to the sheet, even though the script URL is public.
If you change the script later, use **Deploy → Manage deployments → Edit → New version** so the
URL stays the same.
