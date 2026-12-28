# A GitHub Actions pipeline: tests, then image builds

## Objectives

- Read a workflow file and identify its trigger (on), jobs, runner (runs-on) and steps
- Write a workflow in which a test job runs first and an image-build job runs only after it succeeds, using needs
- Explain what actions/checkout and docker/build-push-action do in the build job, and when an image is only built versus also pushed

## Teaching

A workflow is a YAML file in `.github/workflows/`.

| Part | What it does |
| --- | --- |
| Trigger | The `on` key: the events that start the workflow |
| Job | A key under `jobs`: ordered steps on one runner |
| Runner | The `runs-on` key: the fresh machine for the job |
| Step | An entry under `steps`: a command (`run`) or an action (`uses`) |

```
on: [push, pull_request]jobs:  test:    runs-on: ubuntu-latest    steps:      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1      - run: ./mvnw test
```

`needs` makes a job wait for another; if that one fails or is skipped, so is this one. A runner starts empty, so `actions/checkout` copies your repository first.

The build action takes inputs under `with`: `context` is the folder to build (`.` is the repository); `push` publishes the image when `true`.

A job that waits for `lint`.

```
package:  needs: lint  runs-on: ubuntu-latest  steps:    - run: ./package.sh
```

The build action publishes the image to a registry (an image server) only when `push` is true. `github.event_name` is `pull_request` on a pull request.

Here `on: push` lists `branches: [main]`, so of all pushes only those to `main` start it.

GitHub works out an expression in `${{ … }}` for each run, as in `if: ${{ runner.os == 'Linux' }}` on a step.

## Recap

- A workflow: a trigger (`on`), jobs, a runner per job and ordered steps.
- `needs` makes build wait for tests; otherwise jobs run in parallel.
- Checkout copies the repository; the build action pushes only when `push` is true.

## Cheat sheet

Where to act: Start with the row you are surest of.

Next step: For each line, ask which part of the workflow it belongs to.

Where to act: Start at the first TODO, inside the `build` job.

Next step: Find the line that makes `package` wait in the example, and decide which job `build` waits for.

Another hint Hint 2 of 2 for Activity 3

Where to act: Now look at the steps of the job.

Next step: A runner starts with no copy of your repository, and `context: .` reads local files. Decide which step has to come first.

Where to act: Start by setting the Event to a pull request.

Next step: Then ask which `push` value would still let a push to main publish the image.

Where to act: Start with the order of the steps.

Next step: The build reads files from the runner. Then ask which value of `push` differs between the two events.

Optional time: about 4 minutes

Success criteria: Sketch a third job, `smoke-test`, that runs only after `build` succeeds and only on `main`, using `needs` and a conditional you look up in the workflow syntax reference.

### Quick reference

Close

### Cheat sheet

| Syntax | What it does | Example |
| --- | --- | --- |
| `on:` | Lists the events that start the workflow | `on: [release]` |
| `runs-on:` | Chooses the machine a job runs on | `runs-on: windows-latest` |
| `steps:` | The ordered steps of a job; `run` runs a command | `- run: ./mvnw verify` |
| `uses:` | Runs a packaged action; pin it to a full commit, with the tag in a comment | `uses: actions/setup-node@<commit> # v6` |
| `needs:` | Makes a job wait for another; a failed or skipped job skips the jobs that need it | `needs: lint` |
| `with:` | Gives an action its inputs | `with:` `node-version: 24` |
| `${{ … }}` | An expression GitHub works out for each run | `if: ${{ runner.os == 'Linux' }}` |

Pinned versions shown: `actions/checkout` v7.0.1 and `docker/build-push-action` v7.4.0. The editors check a YAML subset; no workflow is run.

## Static interaction alternatives

### predict

Question: a workflow has two jobs, test and build, that never mention each other. The test job fails on a push. What does build do? Options: it still runs, because jobs run in parallel unless told otherwise; it is skipped, because jobs run in file order; it is skipped, because any failure stops the whole workflow at once; it waits until someone fixes the test. Answer: it still runs, because with no dependency a failing test cannot stop build.

### explore

Rows: name the part each line of a teammate's workflow sets, choosing Trigger, Job, Runner or Step. Rows: on: [push, pull_request]; test: under jobs; runs-on: ubuntu-latest; - run: ./mvnw test.

### terminal

Editor activity: complete a CI workflow. Given: a workflow triggered by pushes and pull requests, with a test job on ubuntu-latest that checks out the code and runs ./mvnw test, and a build job on ubuntu-latest whose only step is the pinned docker/build-push-action. Three TODO comments mark where to make the build job wait for test, put the repository on the runner before the build step, and set the build to read the current folder without pushing.

### explore

State finder: choose an Event (a pull request or a push to main) and a push input (true, false, or the expression github.event_name != 'pull_request'). An outcome box says whether the image is built and whether it is pushed. With true, pull requests publish; with false, nothing publishes; the expression builds on a pull request and publishes on a push to main.

### terminal

Editor activity: fix a teammate's image workflow. Given: workflow images.yml, triggered by pushes to main and by pull requests, with one build job on ubuntu-latest. Its steps are the pinned docker/build-push-action with context . and push true, then the pinned actions/checkout after it. Two TODO comments mark the build step that cannot see the repository and the push line that publishes on every run.
