"Log in" hides two questions. **Authentication**: who are you? **Authorisation**: what may you do? The frontend can make both convenient, but only the server can enforce them.

## Sessions and tokens

| | A session cookie | A token (JWT) |
| --- | --- | --- |
| What the browser holds | an opaque id | a signed JSON with data |
| Where the truth is | in the server's store | in the token itself |
| Logging out everywhere | delete the session | hard: the token is valid until it expires |
| Sent | automatically by the browser | by your code, in `Authorization` |

## What a JWT is

Three parts separated by dots: a header, the data (**claims**) and a signature, each in base64url.

```text
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI0MiIsImV4cCI6MTk5OTk5OTk5OX0.signature
```

The data isn't encrypted: anyone can read it. The signature only proves that the server issued it and that nobody changed it. So:

- never put secrets in a JWT;
- the frontend may **read** it (to show a name), but only the server **trusts** it, after checking the signature;
- a stolen token works until `exp`, so access tokens live minutes, and a long-lived refresh token renews them.

## Logging in with Google and others: OAuth 2.0 with PKCE

1. The app creates a random `code_verifier` and sends its hash (`code_challenge`) with the user to the provider.
2. The user logs in **on the provider's page**: your app never sees the password.
3. The provider returns a one-time `code`.
4. The app exchanges `code` plus the original `code_verifier` for tokens. A thief who intercepted only the `code` can't do it.

Libraries (Auth.js, the SDKs of Supabase, Auth0, Microsoft) do this for you. Don't write OAuth by hand for production.

## Where the frontend still matters

- Hide buttons the user can't use, but remember: that's **convenience**, not protection.
- On `401` renew the token once and repeat the request; on a second `401` send the user to log in.
- Log out properly: clear tokens, caches and state of the previous user.
- Never log tokens, and don't put them in URLs, where they end up in history and server logs.
