# Password hashing

## Objectives

- Hash a password for storage with Spring Security's delegating PasswordEncoder (bcrypt by default) and check a login with matches
- Explain why passwords are hashed with a slow, salted algorithm rather than encrypted or hashed with a fast digest
- Read the {id} prefix in a stored delegating hash and explain how it allows upgrading the algorithm later

## Teaching

A password column can hold the password in four ways, and they fail very differently when the table leaks:

| Way to store it | If the table leaks |
| --- | --- |
| Plain text | Every password is readable at once. |
| Encrypted, with the key kept in the app | Anyone who also gets the key reads every password, because encryption is reversible by design. |
| A fast hash, such as one round of SHA-256 | Nobody can reverse it, but an attacker can try billions of guesses a second. |
| A slow, salted hash, such as bcrypt | Nobody can reverse it, each guess is costly, and every password has to be attacked separately. |

A hash is a one-way fingerprint of the password. A salt is a random value mixed in per password, so two users with the same password get different hashes.

A delegating hash starts with its algorithm id:

```
{bcrypt}$2a$10$...
{argon2@SpringSecurity_v5_8}$argon2id$...
```

When checking, the encoder reads the prefix and hands the check to that algorithm, so old hashes keep working after you change the default. New passwords use the new default, and a hash can be upgraded when its user next logs in.

A salt is not a secret: it is stored inside the hash. Cost settings make hashing slower as hardware improves.

Spring Security provides a delegating encoder whose default algorithm is bcrypt. Its two calls store and check:

```
@Bean
PasswordEncoder passwordEncoder() {
  return PasswordEncoderFactories
      .createDelegatingPasswordEncoder();
}

String hash = encoder.encode(raw);
boolean ok = encoder.matches(raw, hash);
```

Check with `matches`, because each `encode` gives a different output, with a new salt.

## Recap

- Hash passwords with a slow, salted algorithm; never keep them as typed, and never encrypt them.
- Use the delegating `PasswordEncoder`: `encode` to store and `matches` to check, because two encodes of one password differ.
- The `{id}` prefix on a stored hash selects its algorithm, so old hashes keep working after the default changes.

The Quick reference keeps this syntax handy.

## Cheat sheet

The plan keeps a key next to the data so support can read passwords back. Does the system ever need the original password, or only a way to check a login attempt, and what does a leaked key mean for reversible storage?

The stored value starts with an algorithm id in braces. When the encoder checks a login, what does it do with that prefix: look at it, or use only the current default?

Each TODO asks one thing of the encoder. One call turns a raw password into the stored value, and one compares a raw password with a stored hash. The reading names both.

Quick reference Close Cheat sheet Password encoder calls and hash terms from this topic, with generic examples Command or syntaxWhat it doesExample `PasswordEncoderFactories.createDelegatingPasswordEncoder()`Builds an encoder that hashes with the default algorithm (bcrypt) and checks any algorithm by its prefixReturned from a `@Bean` method `enc.encode(plain)`Returns a new salted hash on every call`String h = pe.encode(pw);` `enc.matches(plain, hash)`True when the plain text produces that hash; handles the salt and the algorithm`pe.matches(typed, h)` `{id}` prefixNames the algorithm that checks the rest of the hash`{bcrypt}$2a$10$...` SaltA random value per password, stored inside the hash; not a secretTwo equal passwords, two different hashes The practice editor on this page checks code against the task's checklist; it does not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Security reference: Password encoder
- Spring Security reference: Password storage
- OWASP Password Storage Cheat Sheet
- Spring Security source: DelegatingPasswordEncoder

## Static interaction alternatives

### predict

Question: a leaked table has two columns, sha256(password) and a bcrypt hash with a per-user salt. Which resists password guessing better? Options: SHA-256, because it is a stronger hash; they are the same, because both are hashes; SHA-256, because its longer output makes every guess slower to check; bcrypt, because it is deliberately slow and salted per user. Answer: bcrypt. Slow means fewer guesses per second, and a salt stops attackers reusing one list of pre-hashed guesses.

### mcq

Question: a teammate proposes encrypting passwords with AES and keeping the key in configuration, so support can read them back. Which review comment would you leave? Options: hash them with a slow, salted algorithm; encrypt them with AES because it is a stronger cipher than bcrypt; hash them with one round of SHA-256 for speed; store plain text but restrict access to the database. Answer: hash them with a slow, salted algorithm, so nobody can read them back. Encryption is reversible, so a leaked key would expose every password.

### mcq

Question: the default moves from bcrypt to argon2, and a user who registered before the change logs in with a stored {bcrypt}$2a$10$... hash. What happens? Options: the login works because the prefix sends the check to bcrypt; the login fails because matches only uses the current default; the login works only after every old hash is re-encoded in a bulk job; the login works because matches ignores the prefix. Answer: the login works, because the prefix sends the check to bcrypt.

### explore

Practice editor. Starter, UserService.java: a comment that users saves a User and encoder is the PasswordEncoder bean; a register method with a TODO and a line that saves a new User whose password is a ___ placeholder; and a login method with a TODO and a line that returns raw.equals(stored). Run checks the code against the two checklist items; it does not compile or run it.
