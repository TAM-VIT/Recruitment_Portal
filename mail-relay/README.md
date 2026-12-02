# Mail relay

A single Vercel function (`api/send.js`) that sends one email through Gmail SMTP. The recruitment backend calls it
over HTTPS because its own host (Railway) blocks SMTP ports on most plans.

## Deploy
1. Vercel -> Add New -> Project -> import this repo, and set **Root Directory** to `mail-relay`.
2. Add these Environment Variables (Production):
   - `MAIL_RELAY_KEY`: a long random secret (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
   - `EMAIL_USER` and `EMAIL_APP_PASSWORD`: the first Gmail sender and its 16-letter Google app password (no spaces)
   - `EMAIL_USER_2` / `EMAIL_APP_PASSWORD_2` (up to `_5`): optional extra senders. A Gmail account can send a limited number of emails
     per day, so extra senders give you more room. Each request starts from a random sender and falls back to the next one if it fails.
   - `EMAIL_FROM_NAME` (optional), `EMAIL_REPLY_TO` (optional), `ALLOWED_RECIPIENT_DOMAIN` (optional, default `vitstudent.ac.in`)
3. Deploy. The relay address is `https://<project>.vercel.app`.
4. On the backend (Railway) set `MAIL_RELAY_URL=https://<project>.vercel.app` and the same `MAIL_RELAY_KEY`.

It only accepts POST with the `x-relay-key` header, and only sends to the allowed student domain.
