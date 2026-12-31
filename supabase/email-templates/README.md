# ZEROCAFF — Auth Email Templates & Resend SMTP Setup

All 6 responsive, matte-black & metallic-gold HTML templates live in this folder and use only standard Go-template variables supported by Supabase Auth (no hardcoded secrets, API keys, or `localhost` URLs).

## 1. Template Mapping & Subjects

| Template Flow | File | Subject | Variables Used |
|---|---|---|---|
| **Confirm Sign Up** | `confirm-signup.html` | `Confirm your ZEROCAFF account` | `{{ .ConfirmationURL }}`, `{{ .Token }}`, `{{ .Email }}`, `{{ .SiteURL }}` |
| **Invite User** | `invite-user.html` | `You're invited to ZEROCAFF` | `{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ .SiteURL }}` |
| **Magic Link / OTP** | `magic-link.html` | `Your ZEROCAFF sign-in link & code` | `{{ .ConfirmationURL }}`, `{{ .Token }}`, `{{ .Email }}`, `{{ .SiteURL }}` |
| **Change Email Address** | `change-email.html` | `Confirm your new ZEROCAFF email address` | `{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ .NewEmail }}`, `{{ .Token }}`, `{{ .SiteURL }}` |
| **Reset Password** | `reset-password.html` | `Reset your ZEROCAFF password` | `{{ .ConfirmationURL }}`, `{{ .Token }}`, `{{ .Email }}`, `{{ .SiteURL }}` |
| **Reauthentication** | `reauthentication.html` | `Your ZEROCAFF verification code` | `{{ .Token }}`, `{{ .Email }}`, `{{ .SiteURL }}` |

> Logo URL: Every template loads `{{ .SiteURL }}/images/zerocaff-logo.png`, so make sure your production site is deployed and `Site URL` is set to your production HTTPS origin (e.g., `https://zerocaff.in`).

## 2. Supabase Dashboard — URL Configuration

Navigate to **Authentication → URL Configuration**:

- **Site URL:** `https://zerocaff.in` (replace with your live production domain)
- **Additional Redirect URLs:**
  - `https://zerocaff.in/auth/callback`
  - `https://zerocaff.in/account`
  - `https://zerocaff.in/account/settings`
  - `https://zerocaff.in/business/dashboard`
  - `http://localhost:3000/auth/callback` (local testing only)
  - `http://localhost:3000/account` (local testing only)
  - `http://localhost:3000/account/settings` (local testing only)
  - `http://localhost:3000/business/dashboard` (local testing only)

## 3. Supabase Dashboard — Resend SMTP

Navigate to **Project Settings → Authentication → SMTP Settings** (or **Authentication → Notifications → SMTP Settings**):

- **Enable Custom SMTP:** ON
- **Host:** `smtp.resend.com`
- **Port:** `465` (SSL) or `587` (STARTTLS)
- **Username:** `resend`
- **Password:** Your **Resend API Key** (never commit it to git!)
- **Sender Email:** A verified sender on your Resend domain (e.g., `no-reply@zerocaff.in` or `hello@zerocaff.in`)
- **Sender Name:** `ZEROCAFF`

## 4. Upload Templates

Either:
- **Dashboard:** Copy each HTML file's contents and Subject into **Authentication → Email Templates** for all 6 tabs.
- **CLI (`supabase/config.toml`):** Run `supabase config push` after authenticating the CLI against your project ref.

## 5. End-to-End Verification Checklist

1. **Confirm Sign Up:** Register a fresh email on `/register` → verify branded email arrives → click CTA → redirected via `/auth/callback` to `/account` with `profiles.phone` populated.
2. **Invite User:** Invite a test email from **Authentication → Users → Invite user** → click `Accept Invitation` → lands on `/auth/callback` / `/account`.
3. **Magic Link / OTP:** Request link on `/account` → **Magic link** tab → verify button + 6-digit OTP arrive → click signs in.
4. **Change Email Address:** Signed in on `/account/settings` → submit new email → confirm from **both** old & new addresses (with `double_confirm_changes` enabled).
5. **Reset Password:** Request recovery on `/forgot-password` → click `Reset Password` → lands on `/account/settings` with session active → save new password.
6. **Reauthentication:** Request code via `supabase.auth.reauthenticate()` inside `/account/settings` → enter 6-digit OTP before changing password.
