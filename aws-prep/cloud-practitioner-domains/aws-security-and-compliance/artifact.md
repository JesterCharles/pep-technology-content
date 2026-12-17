# Security and compliance: access, protection and audit evidence

## Objectives

- Apply IAM access management: protect the root user, MFA, users, groups, roles and policies by least privilege, IAM Identity Center and federation, and keep credentials out of code with AWS Secrets Manager or AWS Systems Manager Parameter Store
- Choose protection and detection services: AWS Shield, AWS WAF, AWS Firewall Manager, Amazon GuardDuty, Amazon Inspector, Amazon Macie, Amazon Detective, AWS Security Hub, and encryption with AWS KMS, AWS CloudHSM and AWS Certificate Manager
- Find governance and compliance evidence: AWS Artifact, AWS CloudTrail, AWS Config, Amazon CloudWatch, AWS Organizations with service control policies, AWS Control Tower, and AWS Trusted Advisor security checks

## Teaching

IAM decides who can do what. The root user has complete access: protect it with MFA and use it only for the few tasks that need it, such as closing the account. Everyone else gets least privilege, only the actions a task needs.

People sign in through federation, ideally IAM Identity Center, and get temporary credentials from roles. Workloads use roles too. Secrets go in AWS Secrets Manager, which the app calls at runtime and which can rotate them. Systems Manager Parameter Store holds configuration values; for database passwords AWS recommends Secrets Manager.

Five developers need access to the shop's account, and the API's PostgreSQL password sits in a .env file.

AWS WAF, a web application firewall in front of a load balancer, CloudFront or API Gateway, blocks requests such as SQL injection. AWS Shield Standard guards against DDoS attacks at no extra cost; Shield Advanced is paid. AWS Firewall Manager applies such rules across accounts.

Amazon GuardDuty watches logs such as CloudTrail for threats like stolen credentials. Amazon Inspector scans EC2, Lambda and container images in Amazon ECR for known vulnerabilities. Amazon Macie finds sensitive data in Amazon S3. AWS Security Hub gathers these findings; Amazon Detective traces a finding to its cause.

For encryption, AWS KMS creates and controls keys, AWS CloudHSM gives you single-tenant hardware security modules to manage yourself, and AWS Certificate Manager handles certificates.

| Need | What the team wants |
| --- | --- |
| 1 | Block SQL injection requests before they reach the API's load balancer. |
| 2 | Get an alert when the deploy role's credentials are used from a known malicious IP address. |
| 3 | List known vulnerabilities in the API's container images in Amazon ECR. |
| 4 | Find which S3 buckets hold files with customers' personal data. |

AWS CloudTrail records actions by users, roles and services: who did what, to which resource, and when. Its Event history keeps 90 days of management events per Region. AWS Config records how resources were configured over time and checks them against rules. Amazon CloudWatch handles monitoring. AWS Trusted Advisor flags security issues.

AWS Artifact offers free downloads of AWS's own compliance reports, such as SOC reports; your app's compliance stays your job. AWS Organizations groups accounts, and its service control policies (SCPs) set guardrails on every user and role in an account; they grant nothing. AWS Control Tower sets up a governed multi-account environment.

On Tuesday the product-images bucket vanished. The review raises four questions.

| Question | What is asked |
| --- | --- |
| 1 | Who deleted the product-images bucket? |
| 2 | Was the database security group open to the whole internet last month, and when did that change? |
| 3 | A bank partner asks for AWS's own SOC report on its data centers. |
| 4 | Stop the member accounts in the company's organization from turning off CloudTrail. |

## Recap

- Protect the root user with MFA, sign people in through IAM Identity Center, and grant only the access each task needs.
- Give pipelines and apps roles with temporary credentials, and keep passwords in Secrets Manager instead of code or images.
- Match a threat to WAF, Shield, GuardDuty, Inspector or Macie, and name KMS, CloudHSM and ACM for encryption.
- Answer audit questions with CloudTrail (who did it), Config (what changed), Artifact (AWS's reports) and SCPs (guardrails).

## Cheat sheet

Where to act: The password row.

Next step: Ask which option keeps the password out of the image and the code, and fetches it when the app runs.

Another hint Hint 2 of 2 for Activity 2

Where to act: The sign-in row.

Next step: Strike any option that shares one identity or grants every developer full rights.

Where to act: Need 1, a kind of web request.

Next step: Ask which service reads web requests, and which one absorbs floods of traffic.

Another hint Hint 2 of 2 for Activity 3

Where to act: Needs 2 and 3.

Next step: Ask which service watches activity in logs, and which one scans software for known flaws.

Where to act: Questions 1 and 2.

Next step: Ask which service records actions by people, and which one records how a resource was set up over time.

Another hint Hint 2 of 2 for Activity 4

Where to act: Question 4, every account at once.

Next step: Ask which control applies to a whole account, even to its administrators.

### Quick reference

Close

### Cheat sheet

| Term | Remember |
| --- | --- |
| Root user | Full access; MFA on, used only for the few tasks that need it |
| Least privilege | Only the actions a task needs, on the resources it needs |
| Roles and Identity Center | Temporary credentials for people and workloads instead of long-term keys |
| Secrets Manager | Passwords and API keys fetched at runtime, with rotation |
| WAF / Shield | Filter bad web requests / absorb DDoS attacks |
| GuardDuty / Inspector / Macie | Threats in logs / known software flaws / sensitive data in S3 |
| CloudTrail / Config / Artifact | Who did what / how resources changed / AWS's compliance reports |

## Static interaction alternatives

### predict

Question: The shop's GitHub Actions workflow deploys to AWS with an IAM user's access key saved in the repository's secrets. What does AWS recommend for a pipeline that runs outside AWS? Options: Keep the key in secrets, and give that IAM user full administrator rights so deploys never fail; Have the workflow assume an IAM role that hands it temporary credentials for each run; Use the root user's access key, since no policy can ever block it; Move the key into application.properties so all settings sit in one place

### mcq

Question: Where should the API's database password live? Options: In the .env file, copied into the Docker image; In application.properties, in a private GitHub repository; As an AWS KMS key the API reads at startup; In AWS Secrets Manager, read at runtime. Answer: In AWS Secrets Manager, read at runtime.

### mcq

Question: How should the five developers sign in? Options: IAM Identity Center with MFA, each with only the access their job needs; The root user, shared through the team's password manager; One shared IAM user with administrator rights and MFA; An IAM user each, with long-term access keys and full administrator rights. Answer: IAM Identity Center with MFA, each with only the access their job needs.

### mcq

Question: Which service meets each need? Option A: 1 AWS Shield, 2 Amazon GuardDuty, 3 Amazon Inspector, 4 Amazon Macie. Option B: 1 AWS WAF, 2 Amazon Inspector, 3 Amazon GuardDuty, 4 Amazon Macie. Option C: 1 AWS WAF, 2 Amazon GuardDuty, 3 Amazon Inspector, 4 Amazon Macie. Option D: 1 AWS WAF, 2 Amazon Macie, 3 Amazon Inspector, 4 Amazon GuardDuty. Answer: option C.

### mcq

Question: Which tool answers each question? Option A: 1 AWS Config, 2 AWS CloudTrail, 3 AWS Artifact, 4 an SCP in AWS Organizations. Option B: 1 AWS CloudTrail, 2 AWS Config, 3 AWS Artifact, 4 an SCP in AWS Organizations. Option C: 1 AWS CloudTrail, 2 AWS Config, 3 AWS Trusted Advisor, 4 an IAM policy on each developer. Option D: 1 Amazon CloudWatch, 2 AWS Config, 3 AWS Artifact, 4 AWS Trusted Advisor. Answer: option B.
