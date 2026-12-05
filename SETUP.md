# Setup on a new account / new chat

1. Import the project (Download ZIP → drop it into a new v0 chat, or connect the GitHub repo).
2. Connect the **Neon** integration. This adds `DATABASE_URL` automatically.
3. In **Settings → Vars**, add:
   - `BETTER_AUTH_SECRET`: any long random string (`openssl rand -base64 32`).
   - `ADMIN_EMAILS`: comma-separated admin emails. Required on the live site (see below).
   - `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` (optional): get a Telegram message for every new booking.
4. Open `/admin/sign-up` and create your account, then sign in at `/admin/sign-in`.

The app creates its tables (`user`, `session`, `account`, `verification`, `bookings`, `contact_messages`) when the server starts, and checks again before any booking, admin or contact request touches the database. You do not need to run any SQL.

## Admin access on the live site

On a published site, only the addresses in `ADMIN_EMAILS` can create an account, and only they are admins. If `ADMIN_EMAILS` is empty, nobody can sign up and the admin panel stays locked.

- Use a private address. Do not use the contact address printed on the site: sign-up does not verify email, so anyone who knows an address in `ADMIN_EMAILS` could register it before you do.
- Create your account straight after the first deploy.

In the v0 preview and local development, `ADMIN_EMAILS` is optional: if it is empty, the first account ever created becomes the admin.
