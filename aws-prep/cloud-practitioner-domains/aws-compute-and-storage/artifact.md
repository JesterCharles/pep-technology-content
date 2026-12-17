# Compute and storage: where the shop API runs and where its files live

## Objectives

- Choose a compute service for a workload: Amazon EC2 instance families, containers on Amazon ECS, Amazon EKS or AWS Fargate, AWS Lambda, AWS Elastic Beanstalk, Amazon Lightsail, AWS Batch, AWS Outposts
- Explain how Auto Scaling and Elastic Load Balancing give elasticity and high availability
- Choose a storage service and class: Amazon S3 storage classes and lifecycle rules, Amazon EBS, instance store, Amazon EFS, Amazon FSx, AWS Storage Gateway, AWS Backup, AWS Elastic Disaster Recovery
- Choose how to provision and operate: AWS Management Console, AWS CLI, SDKs, or infrastructure as code with AWS CloudFormation; and cloud, hybrid or on-premises deployment models

## Teaching

Amazon EC2 gives you virtual servers; you patch their operating system. Instance families: general purpose, compute optimized for CPU-heavy work, memory optimized for big in-memory data, storage optimized for heavy disk reads and writes.

Amazon ECS runs containers; Amazon EKS runs them with Kubernetes. AWS Fargate runs ECS or EKS containers with no servers to manage. AWS Lambda runs code with no servers, paid only while it runs. AWS Elastic Beanstalk takes your code and handles capacity, load balancing and scaling. Amazon Lightsail is the easiest way to launch a virtual private server. AWS Batch runs batch jobs; AWS Outposts puts AWS hardware in your data center.

Your pipeline already builds the API as a Docker image. The lead's three rules: run that same image with no code changes, no servers for the team to patch, and the API stays up all day.

Amazon S3 stores objects such as images and PDFs. Storage classes: S3 Standard for frequent reads, S3 Standard-IA for about monthly reads, S3 Intelligent-Tiering for unknown patterns, and S3 Glacier classes for archives. S3 Glacier Deep Archive is the cheapest: read less than once a year, retrieval in hours. A lifecycle rule moves aging objects to a cheaper class.

Amazon EBS is a persistent disk for an EC2 instance; instance store is temporary disk, lost when the instance stops. Amazon EFS is a file system many Linux servers share; Amazon FSx offers managed file systems such as Windows File Server. AWS Storage Gateway gives on-premises apps cloud storage. AWS Backup centralizes backups; AWS Elastic Disaster Recovery replicates servers for recovery.

| Need | What it is |
| --- | --- |
| 1 | Invoice PDFs kept seven years, almost never opened. Retrieval in hours is fine; cost should be lowest. |
| 2 | The disk of a report server on EC2, which must keep its data through a stop and start. |
| 3 | Scratch space on an EC2 server for resizing images, rebuilt if lost. |
| 4 | One folder that several Linux EC2 servers read and write at once. |

The AWS Management Console is a web interface for exploring and one-time tasks. The AWS CLI, SDKs and APIs give programmatic access for scripts and code. With infrastructure as code (IaC), AWS CloudFormation builds a stack from a template the same way each time, and the template lives in version control: the cloud version of your compose.yaml.

Deployment models: cloud runs every part in the cloud; on-premises keeps it in your own data center; hybrid connects the two, for example with AWS Outposts or AWS Storage Gateway.

Each sprint the team rebuilds staging to match production, with every change reviewed in a pull request. The warehouse system stays in the company's data center and calls the shop API on AWS.

## Recap

- Pick compute by what you manage: EC2 for the operating system, ECS or EKS for containers, Fargate or Lambda to skip servers.
- Explain how Auto Scaling adds and replaces instances while a load balancer sends traffic to healthy ones across AZs.
- Match storage to the need: S3 classes and lifecycle rules, EBS or instance store, EFS or FSx, AWS Backup.
- Use the Console once, the CLI or SDKs in scripts, CloudFormation for repeatable builds; tell cloud, hybrid and on-premises apart.

## Cheat sheet

Where to act: The rule “no servers for the team to patch”.

Next step: Strike any option where your team manages the operating system.

Another hint Hint 2 of 2 for Activity 2

Where to act: The rules “same image” and “up all day”.

Next step: Ask which remaining option runs the image unchanged as a service that never stops.

Where to act: Need 1, how often the invoices are read.

Next step: Pick the cheapest class whose retrieval time the need accepts.

Another hint Hint 2 of 2 for Activity 3

Where to act: Needs 2 and 3, the two server disks.

Next step: Ask which disk keeps its data through a stop and which loses it.

Where to act: The words “reviewed in a pull request”.

Next step: Ask which method leaves a file in the repo that builds the same staging each time.

Another hint Hint 2 of 2 for Activity 4

Where to act: Where the warehouse system runs.

Next step: Ask what you call one system on premises working with one on AWS.

### Quick reference

Close

### Cheat sheet

| Term | Remember |
| --- | --- |
| EC2 instance families | General purpose, compute optimized, memory optimized, storage optimized, accelerated computing |
| Containers and serverless | ECS or EKS run containers; Fargate runs them with no servers; Lambda runs code, paid while it runs |
| Auto Scaling and ELB | Add, remove and replace instances; send traffic to healthy targets across AZs |
| S3 storage classes | Standard (often), Standard-IA (monthly), Intelligent-Tiering (unknown), Glacier classes (archives); lifecycle rules move data |
| Block and file | EBS lasts; instance store is temporary; EFS shared Linux files; FSx managed file systems; Storage Gateway hybrid |
| Provision and deploy | Console one-time; CLI and SDKs for scripts; CloudFormation repeatable IaC. Cloud, hybrid, on-premises |

## Static interaction alternatives

### predict

Question: The shop API runs on Amazon EC2 servers. In the November sale, traffic triples at lunch and one server crashes. Which pair keeps orders flowing without anyone resizing servers by hand? Options: One larger EC2 instance type, chosen in October and kept for the whole sale; Amazon S3 to hold the API, plus AWS Backup to restore it after the crash; A load balancer to spread traffic, plus Auto Scaling to add and replace servers; AWS CloudFormation, run again by hand each time traffic rises or a server fails

### mcq

Question: Where should the shop API image run? Option A: EC2 instances with Docker, patched by the team each month. Option B: AWS Lambda, after splitting the API into one function per path. Option C: AWS Batch, starting the image as a job for each request. Option D: Amazon ECS with AWS Fargate, running the image as a service. Answer: option D.

### mcq

Question: Which stores meet the four needs? Option A: 1 S3 Standard, no lifecycle rule; 2 EBS; 3 instance store; 4 EFS. Option B: 1 lifecycle rule to S3 Glacier Deep Archive; 2 EBS; 3 instance store; 4 EFS. Option C: 1 lifecycle rule to S3 Glacier Deep Archive; 2 instance store; 3 EBS; 4 EFS. Option D: 1 lifecycle rule to S3 Glacier Deep Archive; 2 EBS; 3 instance store; 4 Storage Gateway. Answer: option B.

### mcq

Question: How should the team build staging each sprint? Options: Click through the Console from a wiki checklist; Type AWS CLI commands from shell history; Keep a CloudFormation template in the repo; Call an AWS SDK at API startup to create resources. Answer: Keep a CloudFormation template in the repo.

### mcq

Question: What deployment model are the shop and the warehouse together? Options: Cloud; On-premises; Multi-Region; Hybrid. Answer: Hybrid.
