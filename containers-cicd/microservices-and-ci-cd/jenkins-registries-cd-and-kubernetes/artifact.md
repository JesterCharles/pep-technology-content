# Reading (optional): Jenkins, registries, CD and Kubernetes

## Objectives

- Compare a declarative Jenkinsfile pipeline with a GitHub Actions workflow: stages and steps versus jobs and steps
- Explain what a container registry stores and read an image reference as registry, repository and tag
- Describe what a Kubernetes Deployment and Service do with a pushed image, and how continuous delivery differs from continuous deployment

## Teaching

A declarative Jenkinsfile describes a pipeline for Jenkins, a CI server, like a workflow:

```
pipeline {  agent any  stages {    stage('Test') { steps { sh './mvnw test' } }    stage('Build') { steps { sh 'docker build -t shop-api .' } }  }}
```

`agent any` runs on any available machine. The difference: these stages run in order, while GitHub jobs run in parallel unless you add `needs`.

Kubernetes runs containers across a cluster of machines, in units called Pods.

| Piece | Its job |
| --- | --- |
| Registry | Stores pushed images |
| Deployment | Keeps a set number of copies of a Pod running and rolls out a new version at a controlled rate |
| Service | Gives changing Pods one stable address |

Continuous delivery means every change is built, tested and ready to release, with a manual approval for production. Continuous deployment removes that approval.

A team’s pipeline: tests pass, the image is pushed, staging updates automatically, and production updates when a lead presses Approve.

A container registry stores images in repositories. A reference reads as registry, repository and tag.

| Part | Example | If you leave it out |
| --- | --- | --- |
| Registry | `quay.io` | Docker assumes Docker Hub (`docker.io`) |
| Repository | `shop/reports` | Nothing: it is required |
| Tag | `1.3.0` | It assumes `latest`, a name, not a promise of newest |

Together: `quay.io/shop/reports:1.3.0`

## Recap

- Jenkinsfile stages run in order; workflow jobs run in parallel by default.
- A reference reads as registry, repository and tag.
- A Deployment rolls out an image, a Service gives stable access, and an approval marks continuous delivery.

## Cheat sheet

Where to act: Start with the row you are surest of.

Next step: For each line, ask whether it says where the work runs, groups steps, or runs one command.

Where to act: Try the push-only action first.

Next step: Then ask what must change in the cluster, and which process includes a human decision.

Where to act: Start at the first TODO, then the second.

Next step: Change one line at a time and read the output after each run.

### Quick reference

Close

### Cheat sheet

| Term | What it is | Example |
| --- | --- | --- |
| Registry | Stores pushed images in repositories | `quay.io` |
| Tag | A name for one version of an image; a push can move it | `1.3.0` |
| `latest` | Only a default tag name | `shop/reports` with no tag |
| Digest | A fingerprint of one exact image; pull by it for the same image every time | `shop/reports@sha256:<digest>` |
| Deployment | Keeps a set number of copies of a Pod running and rolls out new versions | `replicas: 2` |
| Service | Gives changing Pods one stable address | A Service named `shop-api` |

The editor checks a YAML subset; no cluster is contacted.

## Static interaction alternatives

### predict

Question: a team pushes an image as ghcr.io/acme/shop-api:1.4.2; the part after the colon is its tag, a name for one version. A different image is then pushed under the same tag. What does a new pull of 1.4.2 get? Options: the original image, because tags are permanent; both images merged into one; an error, because the tag exists twice; the new image, because the tag now points at it. Answer: the new image.

### explore

Rows: match each Jenkinsfile line to its closest GitHub Actions counterpart, choosing runs-on, a job or a run step. Rows: agent any; stage('Test'); sh './mvnw test'.

### explore

State finder: choose an Action (push a new image tag, update the Deployment to the new tag, or a Pod crashes) and a Process (continuous delivery or continuous deployment). An outcome box says what happens in the cluster. Pushing an image stores it and changes nothing in the cluster; updating the Deployment rolls out new Pods at a controlled rate while the Service stays the same; a crashed Pod is replaced to restore the desired state.

### mcq

Question: a pipeline passes its tests, pushes the image, updates staging automatically, and updates production when a lead presses Approve. What is this pipeline? Options: continuous deployment, because staging updates automatically; not CI/CD at all, because a person is involved; continuous delivery, because production waits for an approval; a Kubernetes Service, because it updates production. Answer: continuous delivery.

### terminal

Editor activity: edit a Kubernetes Deployment. Given: a spec with replicas 1, a template whose spec has one container named orders, and image acme/orders:1.9.0. Two TODO comments mark the replicas line and the image line. Change them to roll out tag 2.0.0 of acme/orders on ghcr.io as 3 copies.
