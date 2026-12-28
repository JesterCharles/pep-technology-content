# Billing, support and the remaining services

## Objectives

- Compare pricing models: On-Demand, Savings Plans, Reserved Instances, Spot Instances, Dedicated Hosts, Dedicated Instances and Capacity Reservations, plus data transfer and storage tier pricing
- Use billing and cost tools: AWS Budgets, AWS Cost Explorer, AWS Pricing Calculator, AWS Organizations consolidated billing, cost allocation tags and AWS Cost and Usage Reports
- Choose a support plan and technical resource: AWS Support plans, AWS Trusted Advisor, AWS Health Dashboard, AWS re:Post, AWS Knowledge Center, AWS Prescriptive Guidance, AWS Marketplace, the AWS Partner Network and AWS Professional Services
- Match a need to an AI/ML, analytics, application integration, developer tools, end-user computing, frontend or IoT service from the exam guide's in-scope list

## Teaching

On-Demand bills by the second with no commitment. Savings Plans and Reserved Instances lower the rate in exchange for a one- or three-year commitment; Compute Savings Plans cover EC2, Fargate and Lambda. Spot Instances use spare EC2 capacity at a lower price, but EC2 can interrupt them with two minutes' notice. Dedicated Hosts are whole physical servers that show their sockets and cores, which per-core bring-your-own licenses need; Dedicated Instances run on single-tenant hardware without that visibility, and Capacity Reservations hold capacity in one Availability Zone.

Data transfer is priced by direction: data coming in from the internet is generally free, while data going out to the internet, between Regions or between Availability Zones is billed. Storage is priced by class and tier.

The shop's GitHub Actions builds run on self-hosted EC2 runners at random times; a build can simply rerun if its server vanishes. The production API runs around the clock on Fargate at a steady size, expected for three years.

AWS Pricing Calculator estimates a design's cost before you build it. AWS Budgets alerts you when cost or usage passes, or is forecast to pass, an amount you set. AWS Cost Explorer shows past costs and forecasts ahead. Cost allocation tags, such as `team`, sort costs once you activate them. AWS Cost and Usage Reports deliver the most detailed line items as files in S3.

With consolidated billing in AWS Organizations, one management account pays for all member accounts, with their usage combined.

| Question | What finance wants |
| --- | --- |
| 1 | The monthly cost of a new staging environment, before anyone builds it. |
| 2 | What the checkout team spent last quarter, using a `team` tag on its resources. |
| 3 | One bill for the company's three AWS accounts, with their usage combined. |
| 4 | Detailed line items, by hour and tag, as files for the finance data warehouse. |

Basic Support comes with every account: customer service, documentation, AWS re:Post, core AWS Trusted Advisor checks and AWS Health alerts. Paid plans add 24/7 technical support by phone, web, chat and email: Business Support+ is AWS's minimum recommendation for production, Enterprise Support targets business-critical workloads, Unified Operations mission-critical ones. Developer, Business and Enterprise On-Ramp end on January 1, 2027.

Also: Knowledge Center articles, Prescriptive Guidance, AWS Marketplace for third-party software, AWS Partners, and Professional Services for expert-led projects.

For the remaining services, match the need: Amazon SQS queues messages to decouple parts of an app; Amazon SNS pushes one message to many subscribers. The guide also names SageMaker AI and Lex (AI/ML), Athena, Kinesis, Glue and Amazon Quick (analytics), CodeBuild and CodePipeline (developer tools), WorkSpaces (virtual desktops), Amplify (frontend) and IoT Core (devices). Two more the quiz asks about: Amazon Textract reads printed and handwritten text and form fields from scanned documents, and AWS X-Ray traces requests through an app to show where delays occur.

| Need | What the team wants |
| --- | --- |
| 1 | Checkout is down at 2 a.m.; the team needs AWS engineers by phone, any hour. |
| 2 | A question about an AWS SDK error that other developers may have answered before. |
| 3 | The API hands order emails to a worker, so a slow mail server never blocks checkout. |
| 4 | One “order shipped” message goes to email and SMS subscribers at once. |

## Recap

- Pick a pricing model: On-Demand to start, Savings Plans or Reserved Instances for steady use, Spot for work that can rerun.
- Use Pricing Calculator before building, Budgets to warn ahead, and Cost Explorer with activated tags to look back.
- Join accounts with consolidated billing and send detailed line items to finance with Cost and Usage Reports.
- Pick a support plan or resource, and match a need to SQS, SNS or another in-scope service.

## Cheat sheet

Where to act: The runners row: a build can simply rerun.

Next step: Ask which model is cheap because AWS may take the server back.

Another hint Hint 2 of 2 for Activity 2

Where to act: The API row: steady, on Fargate, for three years.

Next step: Ask which commitment covers Fargate and rewards steady use.

Where to act: Questions 1 and 2: before building, and looking back.

Next step: Ask which tool estimates, which one warns ahead, and which one shows past spend by tag.

Another hint Hint 2 of 2 for Activity 3

Where to act: Question 3, one bill for several accounts.

Next step: Ask whether a pricing model or an AWS Organizations feature joins the bills.

Where to act: Need 1, engineers by phone at any hour.

Next step: Ask which plans include 24/7 technical support, and which is the minimum for production.

Another hint Hint 2 of 2 for Activity 4

Where to act: Needs 3 and 4.

Next step: Ask which service holds messages for one worker, and which pushes one message to many subscribers.

### Quick reference

Close

### Cheat sheet

| Term | Remember |
| --- | --- |
| On-Demand | No commitment; good until you know the load |
| Savings Plans / Reserved Instances | One- or three-year commitment for a lower rate on steady use |
| Spot Instances | Spare capacity, lower price, can be interrupted with two minutes' notice |
| Pricing Calculator / Budgets / Cost Explorer | Estimate before building / alert ahead / analyze past and forecast |
| Tags / Cost and Usage Reports | Activated tags sort costs / most detailed line items, as files in S3 |
| Support plans | Basic, Business Support+ (production), Enterprise (business-critical), Unified Operations (mission-critical) |
| SQS / SNS | Queue, each message handled by one consumer / one message pushed to many subscribers |

## Static interaction alternatives

### predict

Question: The team starts a demo environment for a client pitch on Friday, then forgets it. Which tool warns them before the month's bill surprises them? Options: AWS Pricing Calculator, which estimates a design's cost before you build it; AWS Artifact, which gives on-demand access to AWS compliance reports; AWS Budgets, alerting when cost is forecast to pass a set amount; AWS Cost and Usage Reports, written as files to an S3 bucket each day

### mcq

Question: How should the team pay for the CI build runners? Options: Dedicated Instances on single-tenant hardware; Reserved Instances for a three-year term; Spot Instances from spare EC2 capacity; Capacity Reservations in one Availability Zone. Answer: Spot Instances from spare EC2 capacity.

### mcq

Question: How should the team pay for the steady production API? Options: On-Demand, paying by the second with no commitment; A Compute Savings Plan with a three-year commitment; Spot Instances, using spare EC2 capacity; Dedicated Hosts, a physical server for the shop alone. Answer: A Compute Savings Plan with a three-year commitment.

### mcq

Question: Which tool answers each question? Option A: 1 Pricing Calculator, 2 Budgets, 3 consolidated billing, 4 Cost and Usage Reports. Option B: 1 Cost Explorer, 2 activated tags in Cost Explorer, 3 consolidated billing, 4 Pricing Calculator. Option C: 1 Pricing Calculator, 2 activated tags in Cost Explorer, 3 a Savings Plan shared by the three accounts, 4 Cost and Usage Reports. Option D: 1 Pricing Calculator, 2 activated tags in Cost Explorer, 3 consolidated billing, 4 Cost and Usage Reports. Answer: option D.

### mcq

Question: Which plan, resource or service meets each need? Option A: 1 Business Support+, 2 AWS re:Post, 3 Amazon SQS, 4 Amazon SNS. Option B: 1 Basic Support, 2 AWS re:Post, 3 Amazon SQS, 4 Amazon SNS. Option C: 1 Business Support+, 2 AWS re:Post, 3 Amazon SNS, 4 Amazon SQS. Option D: 1 Business Support+, 2 AWS Professional Services, 3 Amazon SQS, 4 AWS Marketplace. Answer: option A.
