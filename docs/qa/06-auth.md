# Auth Q&A

**Q: What is a JWT and how is it verified here?**
`header.payload.signature`, base64url. Server signs `{ sub: user_id, exp }` with HS256 using `secret_key_base` (`AuthToken`). On each request it re-computes the signature; mismatch (tampered, other key) or past `exp` → `JWT::DecodeError` → 401. Payload is readable by anyone, only integrity is protected.

**Q: Why hand-roll instead of Devise / `has_secure_token`?**
To show the mechanics: `has_secure_password` (bcrypt digest, `authenticate`), the `jwt` gem for encode/decode, a `before_action` in `ApplicationController`. No cookie sessions, no refresh tokens.

**Q: Why store the token in `localStorage`? What's the tradeoff?**
Simple: JS reads it and sets `Authorization: Bearer`. Downside: any XSS can read it and exfiltrate it. An `HttpOnly` cookie is invisible to JS, but then needs CSRF protection (SameSite, tokens). Here: React escapes output by default, but a compromised dependency would still leak the token. Short expiry limits the damage window.

**Q: How do you revoke a JWT?**
You can't, as implemented: it is stateless, valid until `exp` (1 hour). Sign-out only deletes the client copy; a stolen token still works. Options: short expiry plus refresh tokens, a server-side denylist (`jti`), or a per-user token version checked on each request. All add state. Deleting the user does invalidate their tokens (the user lookup returns nil → 401).

**Q: Why one error for unknown email and wrong password on sign-in?**
Both return 401, so sign-in doesn't reveal which emails exist. Emails are normalized (strip, downcase) so lookup matches sign-up. Limits: sign-up returns 422 for a duplicate email (an enumeration leak, accepted for this app), and an unknown email skips the bcrypt check, so response timing differs.

**Q: How does the client handle expiry?**
`request` (`utils/request.ts`) adds the header. On a 401 with a token sent it clears the token in `localStorage` (`auth/tokenStore.ts`); `useSession` re-renders `App` as signed out, and the route guard renders `<Navigate to="/sign-in">`. Sign-in/up also go through `request` but are only called while signed out, so a 401 there means bad credentials (`useSession.signIn` shows "Invalid email or password"), not an expired Session.

**Q: Why is `/api/hello` public?**
The header message loads before sign-in. Every other controller inherits `authenticate!`; public ones opt out with `skip_before_action`. Secure by default.

**Q: Are topics scoped to the user yet?**
No. Any signed-in user sees all topics; ownership is the next slice.
