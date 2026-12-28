# Secrets in CI

## Objectives

- Reference a repository secret as ${{ secrets.NAME }} in a workflow instead of writing the credential into the file
- Explain that GitHub attempts to redact registered secrets in logs but that redaction is not a permission boundary, so a workflow never prints a secret and masks other sensitive values with add-mask, and that a run triggered from a fork receives no repository secrets (GITHUB\_TOKEN excepted)
- Restrict the GITHUB\_TOKEN with a permissions block to the least access the workflow needs

## Teaching

Store a credential as a repository secret, then reference it with the `secrets` context. Passing it through `env` keeps it out of the command:

```
env:DEPLOY_KEY: ${{ secrets.DEPLOY_KEY }}
```

Each run also gets an automatic `GITHUB_TOKEN`. A `permissions` block sets what it can do; any permission not listed becomes `none`:

```
permissions:  issues: read
```

Grant the least access the workflow needs.

GitHub attempts to redact registered secrets from logs by matching values: best effort, not a permission boundary. Anyone with write access can read the repository’s secrets through a workflow.

| What the step prints | What the log shows |
| --- | --- |
| The exact secret | Usually stars |
| A transformed value, such as base64 | Can leak unredacted |

So never print a secret. Register other sensitive values, including derived ones, before they appear:

```
echo "::add-mask::$DERIVED_VALUE"
```

A run started from a fork (someone else’s copy of your repository) gets no repository secrets, except `GITHUB_TOKEN`.

The job checks out code and pushes an image to the GitHub Container Registry. GitHub makes a `GITHUB_TOKEN` for each run, and the `packages` permission sets its access to that registry.

## Recap

- Reference a credential as `${{ secrets.NAME }}`; it never goes in the workflow file.
- Redaction is best effort: never print a secret, mask other sensitive values with `add-mask`, and expect fork runs to get no secrets except `GITHUB_TOKEN`.
- A `permissions` block limits `GITHUB_TOKEN`; what you do not list becomes `none`.

## Cheat sheet

Where to act: Start at the top level of the file, level with `jobs`.

Next step: Name the one permission this workflow needs, and the access level it needs.

Another hint Hint 2 of 2 for Activity 2

Where to act: Now find the line under `env` that holds a value.

Next step: Look at how the example reads a value through the secrets context.

A proofreader blacks out one exact phrase in a document. If the writer rewords it or writes it backwards, the proofreader misses it, and the sensitive fact is still on the page.

A filter that matches exact text cannot be your security boundary.

Where to act: Keep the trigger on this repository first.

Next step: Compare the two behaviours that handle a derived value, and read which one the log hides.

### Quick reference

Close

### Cheat sheet

| Term | Means |
| --- | --- |
| `${{ secrets.NAME }}` | Reads a repository secret in a workflow; the value never goes in the file |
| `GITHUB_TOKEN` | Made for each run; a fork run gets it but no repository secrets |
| `permissions:` | Limits what `GITHUB_TOKEN` can do; unlisted permissions become `none` |
| JSON as one secret | Do not store it that way; redaction can fail on structured data |
| Docker build arguments | Do not pass secrets in them; use build secrets |
| A leaked secret | Rotate it; deleting the line is not enough |

## Static interaction alternatives

### predict

Question: a step writes a base64-encoded repository secret to the run log. What does the log show? Answer: it may show the value unredacted, and anyone who reads the log can decode it, because redaction matches values and cannot recognise every transformation. Stars for anything derived, nothing because base64 is blocked, and a failed run are all wrong.

### terminal

Editor activity: fix publish.yml. Given: a workflow with a sign-in job whose step sets REGISTRY_PASSWORD to the literal literal-pw. Under two TODO comments: let the token only read the repository contents; read the password from the repository secret. In the editor, Tab indents by two spaces and Shift+Tab outdents; press Escape, then Tab, to leave the editor.

### explore

State finder: choose what triggers the run (a push to this repository or a pull request from a fork) and what the step does (uses the secret and prints nothing, prints it, prints it base64-encoded, or registers a derived value with add-mask and prints it). A log box shows what the log contains. On a same-repository run, the add-mask behaviour hides the derived value; on a fork run, repository secrets are empty and only GITHUB_TOKEN is provided.

### terminal

Editor activity: fix publish.yml. Given: a publish job with permissions write-all, a checkout step, and a step whose GHCR_TOKEN comes from a stored secret; it echoes the last six characters of the token, signs in, builds and pushes the image. Under three TODO comments: grant only what this job uses; sign in with this run's own token; find the line that leaks part of the token. In the editor, Tab indents by two spaces and Shift+Tab outdents; press Escape, then Tab, to leave the editor.
