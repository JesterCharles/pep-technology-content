# Rules of use: what to share and redact

## Objectives

- Sort project material into share, redact first, or never share before it reaches a prompt
- Redact the secret and personal parts of a message while keeping the part that helps

## Teaching

Before anything goes into a prompt, put it in one of three lanes.

| Lane | What goes in | Example |
| --- | --- | --- |
| Share | Material your program or employer allows for an approved tool, with nothing secret, personal or confidential in it | A question about public course code |
| Redact first | Useful material with a secret or a personal detail inside | A log line that shows a user's email address |
| Never share | Material that is secret or personal as a whole | Private keys (secret files that prove who you are), password files, customer records |

Treat anything you paste as having left your control: deleting the chat afterwards does not take it back. Tools, and their free and paid plans, handle data differently, so use only the tools your program or employer approves.

Redacting replaces each secret or personal value with a placeholder in angle brackets, such as `<TOKEN>` or `<EMAIL>`, and keeps what says what failed and where: error codes, file names and line numbers. Masking only part of a value, such as `FAKE-SESS-22**`, still gives away the rest.

Before and after redacting:

```
timeout for lee.park@example.test, session FAKE-SESS-2207, error 504 in cart.py line 12
timeout for <EMAIL>, session <SESSION>, error 504 in cart.py line 12
```

A teammate wants help with a failing nightly import and has drafted the message in the editor. It mixes what helps with what must not leave the team. For settings, keep the variable name and replace only its value, as in `API_KEY=<API_KEY>`.

You also own the result: if you use the code an assistant suggests, you answer for it as if you wrote it.

## Recap

- Sort material before it reaches a prompt: share, redact first or never share.
- Redact by replacing each whole secret or personal value with a placeholder such as `<TOKEN>`, and keep the error code, file and line.
- Treat anything you paste as out of your control, use only approved tools, and answer for any suggested code you submit.

## Cheat sheet

For each item, ask first whether any part of it would help with the bug. Then ask whether the secret or personal part is one value you could replace, or the whole item.

Read the message part by part and ask of each: does it say what failed or where, or is it a secret or a person? Replace a whole value, not part of it, and leave everything else as it is.

Go line by line: which lines help someone who has never seen the project, and which only leak something? A settings line can stay if its value becomes a placeholder; a name can become a placeholder too.

Quick reference Close Cheat sheet Lanes and redaction syntax from this topic, with generic examples Command or syntaxWhat it doesExample ShareApproved material with nothing secret, personal or confidential in itA question about public sample code Redact firstUseful material with a secret or personal value insideA log line with a user's email Never shareMaterial that is secret or personal as a wholeA private key file `<`NAME`>` placeholderStands in for a removed value and keeps the sentence readable`user <EMAIL> got error 500` KEY`=<`KEY`>`Keeps a setting's name and hides its value`SMTP_PASSWORD=<SMTP_PASSWORD>` Tools, and their free and paid plans, keep and use pasted data differently; your program's or employer's approved-tool policy decides which assistant you may use.

## Sources

Partly checked against these live sources on 2026-12-02.

- OWASP Top 10 for LLM Applications 2025: LLM02 Sensitive Information Disclosure
- GitHub Docs: generating a new SSH key (the file without .pub is the private key)

Not tied to one source: the three lanes and the placeholder style are this topic's teaching model, not a standard; that deleting a chat does not take pasted data back, that tools and plans handle data differently, and that you answer for suggested code you use are program guidance, not checked against these sources.

## Static interaction alternatives

### predict

Question: your script fails, and the error output includes your access token (a secret string a program uses like a password). What is the safest way to ask an assistant for help? Options: paste the whole error as it is; replace the token with a placeholder, then paste; describe the problem in one sentence and leave out the error text; never ask an assistant about errors. Answer: replace the token with a placeholder, then paste. The error text helps; the token must not leave your control, and deleting a chat later does not take it back.

### drag

Sorting activity: five items go into Share, Redact first or Never share. A question about an error message from free, public code that anyone can download, in the assistant the team approved: Share. A settings snippet that shows the failing timeout, with the mail server's password on the next line: Redact first. The team's shared list of logins and passwords: Never share. The payroll spreadsheet with every employee's salary: Never share. An error message with your API token in it: Redact first.

### terminal

Editing activity: the message reads: upload failed for sam.okafor@example.test with token FAKE-TOKEN-5512: HTTP 403 in uploader.py line 88. A safe version replaces the email and the token with placeholders and keeps the rest: upload failed for <EMAIL> with token <TOKEN>: HTTP 403 in uploader.py line 88.

### terminal

Editing activity: a teammate's draft prompt includes the .env settings with DB_HOST=db.internal.test and DB_PASSWORD=FAKEPW-830, a customer's name and email, the error 'duplicate key value violates unique constraint orders_pkey in import.py line 57', and the question. A safe version keeps the variable names and the error and replaces the values: DB_HOST=<DB_HOST>, DB_PASSWORD=<DB_PASSWORD>, 'the failing row is for customer <CUSTOMER>', then the error line and the question as they were.
