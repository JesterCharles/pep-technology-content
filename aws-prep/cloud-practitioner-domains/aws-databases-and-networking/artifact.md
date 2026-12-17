# Databases and networking: where the data lives and how traffic reaches it

## Objectives

- Choose a database service: a self-managed database on EC2 versus Amazon RDS or Amazon Aurora, Amazon DynamoDB, Amazon ElastiCache, Amazon DocumentDB or Amazon Neptune; and migrate with AWS DMS and AWS SCT
- Lay out a VPC: public and private subnets, internet and NAT gateways, route tables, and security groups versus network ACLs
- Choose how users and offices reach the app: Amazon Route 53, Amazon CloudFront, AWS Global Accelerator, Amazon API Gateway, AWS Site-to-Site VPN, AWS Client VPN, AWS Direct Connect, AWS Transit Gateway, AWS PrivateLink

## Teaching

Running PostgreSQL yourself on EC2 gives full control, but you patch it, back it up and plan failover. Amazon RDS automates hardware provisioning, setup, patching and backups, with PostgreSQL among its engines. Amazon Aurora is a MySQL- and PostgreSQL-compatible engine managed by RDS, replicated across three AZs.

Other data, other engines: Amazon DynamoDB for NoSQL key-value data at any scale, Amazon ElastiCache for an in-memory cache, Amazon DocumentDB for MongoDB workloads, Amazon Neptune for graphs of highly connected data.

AWS DMS migrates data once, or keeps replicating changes until you switch. If the engine changes, convert the schema first with AWS SCT or DMS Schema Conversion.

The shop's orders use SQL joins and JPA code the team will not rewrite. Nobody wants to patch database servers, and the shop must keep taking orders during the copy.

An Amazon VPC is your own isolated network in AWS, with your IP range, subnets, route tables and gateways. Each subnet sits in one AZ; its route table says where outgoing traffic goes. A public subnet has a route to an internet gateway. A private subnet has none: its resources reach out through a NAT gateway in a public subnet, and outside services cannot open connections to them.

Security groups guard each instance: allow rules only, and return traffic is allowed automatically (stateful). Network ACLs guard a whole subnet: allow and deny rules, and return traffic must be allowed too (stateless).

The shop's VPC spans two AZs. Users must reach the API through a load balancer. Nothing on the internet may open a connection to the API containers or the database. The API must call an outside payment service.

Amazon Route 53 is DNS: it maps a name such as shop.example.com to an address. Amazon CloudFront caches copies of files in edge locations close to users. AWS Global Accelerator routes users over the AWS network to the closest healthy target. Amazon API Gateway is a managed front door for APIs.

AWS Site-to-Site VPN builds encrypted tunnels from your network to a VPC; AWS Client VPN connects single users. AWS Direct Connect is a dedicated private connection to AWS, off the internet. AWS Transit Gateway is a hub for many VPCs and networks. AWS PrivateLink connects VPCs and services without the public internet.

| Need | What it is |
| --- | --- |
| 1 | The name shop.example.com must point to the load balancer. |
| 2 | The React files and product images must load fast in many countries, cached near users. |
| 3 | The warehouse network needs an encrypted tunnel to the VPC over the internet. |
| 4 | Next year, the head office wants a dedicated private line to AWS that avoids the internet. |

## Recap

- Choose a database: RDS or Aurora for relational, DynamoDB for key-value, ElastiCache for caching, DocumentDB for documents, Neptune for graphs.
- Move a database with AWS DMS; convert the schema with AWS SCT when the engine changes.
- Lay out a VPC: load balancer public, app and database private, a NAT gateway for outgoing calls; security groups per instance, network ACLs per subnet.
- Pick the way in: Route 53 for names, CloudFront for cached files, VPN or Direct Connect for offices.

## Cheat sheet

Where to act: The words “SQL joins and JPA code” and “nobody wants to patch”.

Next step: Keep only options that are relational and managed by AWS.

Another hint Hint 2 of 2 for Activity 2

Where to act: The words “keep taking orders during the copy”.

Next step: Ask which tool keeps copying new changes, and whether the engine changes at all.

Where to act: Where each option puts the load balancer.

Next step: Ask whether users on the internet can reach a subnet with no route to the internet gateway.

Another hint Hint 2 of 2 for Activity 3

Where to act: The payment service call.

Next step: Ask how a private subnet reaches the internet without letting the internet in.

Where to act: Need 2, the words “cached near users”.

Next step: Ask which service keeps copies of files at edge locations, and which only routes traffic.

Another hint Hint 2 of 2 for Activity 4

Where to act: Needs 3 and 4, the two office links.

Next step: Ask which link runs over the internet and which one avoids it.

### Quick reference

Close

### Cheat sheet

| Term | Remember |
| --- | --- |
| RDS and Aurora | Managed relational databases; AWS handles provisioning, patching and backups |
| DynamoDB, ElastiCache, DocumentDB, Neptune | Key-value NoSQL / in-memory cache / MongoDB-compatible documents / graph |
| DMS and SCT | DMS moves data, once or with ongoing replication; SCT converts a schema to a new engine |
| Public and private subnets | Public: route to an internet gateway. Private: none; a NAT gateway for outgoing calls |
| Security group vs network ACL | Instance, allow only, stateful / subnet, allow and deny, stateless |
| Ways in | Route 53 DNS; CloudFront edge caching; Global Accelerator AWS network routing; API Gateway front door for APIs |
| Private links | Site-to-Site VPN encrypted tunnel; Client VPN single users; Direct Connect dedicated line; Transit Gateway hub; PrivateLink private access |

## Static interaction alternatives

### predict

Question: In your compose.yaml, the API's port is published to your laptop but PostgreSQL's port 5432 is not. On AWS, what lets only the API reach the database on port 5432? Options: An internet gateway attached to the database's subnet; A security group on the database that allows 5432 only from the API; An Amazon Route 53 record that hides the database's name; Amazon CloudFront in front of the database to cache its query results

### mcq

Question: Where should the orders database run? Options: PostgreSQL in a container on EC2, patched by the team; Amazon DynamoDB, with tables redesigned as key-value items; Amazon RDS for PostgreSQL; Amazon ElastiCache, holding the orders in memory. Answer: Amazon RDS for PostgreSQL.

### mcq

Question: Which tool moves the data while the shop stays open? Options: AWS DMS, replicating changes until the switch; AWS SCT, converting the schema to a new engine; AWS Backup, restoring last night's backup; AWS Storage Gateway, caching the database files on site. Answer: AWS DMS, replicating changes until the switch.

### mcq

Question: Which VPC layout meets the requirements? Option A: Load balancer, API and database all in public subnets; no NAT gateway. Option B: Load balancer, API and database in private subnets; NAT gateway in a public subnet. Option C: Load balancer public; API and database private; no NAT gateway. Option D: Load balancer public; API and database private; NAT gateway in a public subnet. Answer: option D.

### mcq

Question: Which services meet the four needs? Option A: 1 Route 53, 2 CloudFront, 3 Site-to-Site VPN, 4 Direct Connect. Option B: 1 Route 53, 2 Global Accelerator, 3 Client VPN, 4 Direct Connect. Option C: 1 CloudFront, 2 Route 53, 3 Site-to-Site VPN, 4 Transit Gateway. Option D: 1 Route 53, 2 CloudFront, 3 Direct Connect, 4 Site-to-Site VPN. Answer: option A.
