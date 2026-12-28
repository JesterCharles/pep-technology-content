# Cloud concepts: why teams move, where AWS runs, who secures what

## Objectives

- Explain the benefits of the AWS Cloud and its economics (variable cost, elasticity, agility, economies of scale) for a team's own application
- Name the Well-Architected pillar and the migration strategy that a move plan describes
- Choose Regions and Availability Zones for latency, resilience and data residency
- Assign a task to AWS or to the customer under the shared responsibility model, and say how the split shifts between Amazon EC2, Amazon RDS and AWS Lambda

## Teaching

Your team plans to move the shop stack from two rented servers to AWS. Step one: run the same Spring Boot jar on Amazon EC2 virtual servers, with no code changes, to get out of the old data center fast. Later steps would move PostgreSQL to a managed database.

Four common migration strategies: rehost moves an application as it is, replatform swaps a part for a managed service, refactor changes the code to use cloud features, and repurchase replaces the application with a product you buy.

An architect reviews the plan against the AWS Well-Architected Framework, whose six pillars are operational excellence, security, reliability, performance efficiency, cost optimization and sustainability. One comment reads:

“Stop the staging servers at night and size the production servers from measured CPU, not guesses, so the monthly bill stops paying for idle capacity.”

An AWS Region is a separate geographic area. Each Region holds at least three Availability Zones (AZs): groups of data centers far enough apart that one failure does not take down another, linked by fast private networking. Data you store in a Region stays there unless you copy it out. Edge locations are smaller sites that cache content close to users, for Amazon CloudFront and Amazon Route 53; they do not host your database.

The shop now sells only in Germany. Legal requires customer data to stay in the EU. The lead adds: “If one data center goes down, orders must keep working.”

Under the shared responsibility model, AWS secures the cloud itself: buildings, hardware, the network and the software that runs its services. You secure what you put in the cloud: your data, who can reach it, and any server software you manage. The split moves with the service. On Amazon EC2 you manage the guest operating system. On Amazon RDS, AWS patches the database engine. On AWS Lambda, AWS also runs the servers and the runtime, and you supply the code.

The shop API now runs on EC2 and its PostgreSQL database on Amazon RDS. A security review lists four tasks.

| Task | What it is |
| --- | --- |
| 1 | Apply this month's security patches to the Linux operating system on the API's EC2 instances. |
| 2 | Patch the PostgreSQL engine that Amazon RDS runs for the shop. |
| 3 | Control who may enter the data center that holds the servers. |
| 4 | Decide which IAM users may delete the database, and encrypt the customer table. |

## Recap

- Explain the move in cloud terms: pay for what runs instead of buying for the peak (variable cost), add and remove capacity as demand changes (elasticity), and get new environments in minutes (agility).
- Name the Well-Architected pillar a comment belongs to, and tell rehosting (move as is) from replatforming (swap a part for a managed service) and refactoring (change the code).
- Pick a Region for latency and data residency, then spread across two or more AZs so one data center failure does not stop the app.
- Say who owns a security task: AWS secures the cloud, you secure what you put in it, and the line moves as the service gets more managed.

## Cheat sheet

Where to act: The end of the architect's comment: what it says the change is for.

Next step: Ask which pillar is about paying only for what the workload needs.

Another hint Hint 2 of 2 for Activity 2

Where to act: The words “the same jar … with no code changes” in step one.

Next step: Ask which strategy moves an application as it is, and which ones change its platform or its code.

Where to act: The Region named in each option.

Next step: Strike any option whose database sits outside the EU.

Another hint Hint 2 of 2 for Activity 3

Where to act: How many AZs each remaining option uses.

Next step: Ask what still serves orders when one AZ fails in each option.

Where to act: Tasks 1 and 2, the two kinds of patching.

Next step: Ask which service hands you the operating system, and which one hands you only a database endpoint.

Another hint Hint 2 of 2 for Activity 4

Where to act: Task 4, permissions and encryption.

Next step: Ask whether AWS can know which of your people should delete your database.

### Quick reference

Close

### Cheat sheet

| Term | Remember |
| --- | --- |
| Variable cost | Pay for what you use instead of buying hardware up front |
| Elasticity | Capacity grows and shrinks with demand, often automatically |
| Six pillars | Operational excellence, security, reliability, performance efficiency, cost optimization, sustainability |
| Rehost / replatform / refactor | Move as is / swap a part for a managed service / change the code |
| Region, AZ, edge location | Geographic area / isolated data centers inside it, at least three / cache close to users |
| Shared responsibility | AWS: security of the cloud. You: security in the cloud. More managed service, less for you |

## Static interaction alternatives

### predict

Question: Every November the shop API gets ten times its usual traffic for two weeks. On your own servers you would buy hardware for that peak. What does the AWS Cloud let the team do instead? Options: Buy the peak hardware once and keep it in an AWS data center; Get the extra servers free, because AWS absorbs peak load; Add servers for the two weeks, remove them after, and pay only while they run; Nothing changes: the peak still sets the size you pay for all year

### mcq

Question: Which Well-Architected pillar is the architect's comment about? Options: Performance efficiency; Cost optimization; Reliability; Operational excellence. Answer: Cost optimization.

### mcq

Question: Which migration strategy is step one? Options: Refactor; Replatform; Rehost; Repurchase. Answer: Rehost.

### mcq

Question: Where should the shop stack run? Option A: In one EU Region, in a single AZ, with nightly database backups to Amazon S3 in that Region. Option B: In one EU Region, with API servers in two AZs and a standby copy of the database in a second AZ. Option C: In a US Region across three AZs, with Amazon CloudFront edge locations in Germany for speed. Option D: In two EU edge locations, each running the API and a copy of the database. Answer: option B.

### mcq

Question: Who owns each of the four tasks? Option A: 1 your team, 2 AWS, 3 AWS, 4 your team. Option B: 1 AWS, 2 AWS, 3 AWS, 4 your team. Option C: 1 your team, 2 your team, 3 AWS, 4 your team. Option D: 1 your team, 2 AWS, 3 AWS, 4 AWS, because RDS guards the database. Answer: option A.
