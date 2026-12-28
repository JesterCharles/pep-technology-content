# Issuing and checking a JWT

## Objectives

- Issue a signed JWT after a successful login with a JwtEncoder, setting subject, issued-at, expiry and a roles claim
- Configure the OAuth 2.0 resource server to validate the JWT signature and expiry on each request with a key read from the environment
- Predict the response for a missing, expired or tampered token

## Teaching

A JWT is three parts separated by dots:

| Part | What it holds |
| --- | --- |
| Header | The signing algorithm and the token type. |
| Payload | The claims: named facts about the user and the token. |
| Signature | A signature over the header and payload, made with the server's key. |

Some claims have standard names, and you can add your own:

| Claim | Meaning |
| --- | --- |
| `sub` | The subject: who the token is for. |
| `iat` | When the token was issued. |
| `exp` | When the token expires. |
| `roles` | A claim you add yourself, such as the user's roles. |

A JWT is signed, not encrypted: anyone holding it can read it. Never put secrets in claims, and keep lifetimes short.

A resource server is an API that accepts tokens instead of handling logins itself. Add `spring-boot-starter-security-oauth2-resource-server`, then switch on JWT handling in Spring Security's request checks (the next topic shows the full filter chain):

```
oauth2ResourceServer(o -> o.jwt(withDefaults()))
```

A `JwtDecoder` validates the signature and the expiry on each request. For a shared secret, read the key from the environment (the `APP_JWT_SECRETKEY` variable from Secrets from the environment):

```
@Bean
JwtDecoder jwtDecoder(
    @Value("${app.jwt.secret-key}") String key) {
  var secret = new SecretKeySpec(
      key.getBytes(UTF_8), "HmacSHA256");
  return NimbusJwtDecoder.withSecretKey(secret).build();
}
```

A missing, expired or tampered token leads to 401. A valid token that lacks a required role gets 403. (The next topic maps the `roles` claim to Spring roles.)

After checking a login, sign a token with a `JwtEncoder`. Set the subject, the times and any claims you need:

```
var at = Instant.now();
var claims = JwtClaimsSet.builder()
    .subject(account.username())
    .issuedAt(at)
    .expiresAt(at.plus(5, ChronoUnit.MINUTES))
    .claim("tier", account.tier())
    .build();
var header = JwsHeader.with(MacAlgorithm.HS256).build();
return encoder
    .encode(JwtEncoderParameters.from(header, claims))
    .getTokenValue();
```

HS256 signs with the shared secret; `getTokenValue()` returns the token as a string.

## Recap

- A JWT is signed, not encrypted: anyone holding it can read the claims, so keep them minimal.
- A resource server validates the signature and expiry on each request, with a key read from the environment.
- A missing, expired, tampered or wrongly signed token gets 401; a valid token without the required role gets 403.
- `JwtEncoder` signs the claims you set: subject, issued-at, expiry and a roles claim.

The Quick reference keeps this syntax handy.

## Cheat sheet

A token travels with the client, and the payload is only encoded. What does the signature protect: who can read the claims, or whether anyone changed them?

Decide whether authentication succeeds first. Signature and expiry are checked before any role rule applies.

Each TODO is one call on the claims builder. The reading's example shows the builder methods. Which ones relate to time, and what does the extra claim need besides its value?

Quick reference Close Cheat sheet Resource server setup and token responses from this topic Command or syntaxWhat it doesExample `spring-boot-starter-security-oauth2-resource-server`The starter that adds JWT checking to an APIA Maven or Gradle dependency `oauth2ResourceServer(o -> o.jwt(withDefaults()))`Turns on JWT checking in the security rulesInside the `SecurityFilterChain` bean `NimbusJwtDecoder.withSecretKey(key).build()`A decoder for tokens signed with a shared secretKey read from `app.jwt.secret-key` HS256 key sizeA shared-secret key must be at least 256 bits32 bytes or more 401Missing, expired, edited or wrongly signed token`Authorization` header absent 403A valid token that lacks a role the endpoint requiresAuthenticated, but not allowed The practice editor on this page checks code against the task's checklist; it does not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Spring Security
- Spring Security reference: Servlet architecture
- Spring Security reference: OAuth 2.0 resource server JWT
- RFC 7519: JSON Web Token
- RFC 6750: Bearer token usage
- OWASP JSON Web Token Cheat Sheet

## Static interaction alternatives

### predict

Question: a client edits its token's payload, changing roles USER to ADMIN, and leaves the signature as it was. What response does it get? Options: 200 with admin access, because anyone can read and change a JWT; 403, because the role is wrong; 401, because the signature no longer matches the content; 500, because the JSON changed. Answer: 401. The signature covers the header and payload, so any edit makes verification fail, and a failed authentication is a normal 401.

### mcq

Question: a teammate adds each user's date of birth and national id to the token's claims, so other services do not need to look them up. What is the problem? Options: signed tokens cannot hold strings; anyone holding the token can read its payload, so keep personal data out; it makes the signature invalid; nothing, because Spring Security encrypts every token's payload by default. Answer: anyone holding the token can read its payload. Signing proves integrity, not secrecy, so keep claims minimal.

### explore

Practice editor. Starter, TokenService.java: a comment that AppUser has email() and roles() and the encoder and header are given; an issue method that sets now to Instant.now(), starts building JwtClaimsSet with three TODOs (the subject is the user's email; issued now, expiring in 15 minutes; a roles claim holding the user's roles), builds the claims and returns the encoded token value. Run checks the code against the three checklist items; it does not compile or run it.
