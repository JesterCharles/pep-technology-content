/* aws-compute-and-storage has no editor or terminal: its activities are a context guess and three choice checks (one retry, then every option's reason). */
var TOPIC={
acts:["warmup","compute","storage","build"],
init:function(){return {g:{}};},
goals:{2:['picked'],3:['picked'],4:['picked']},
predict:{"correct":"c","why":{
 "a":"A bigger server is scaling up. You still size for the peak by hand, and one server is still one point of failure.",
 "b":"Amazon S3 stores objects such as files; it does not run the API. AWS Backup restores data, but users wait while you restore.",
 "c":"Elastic Load Balancing sends requests only to healthy servers, across one or more AZs. EC2 Auto Scaling adds servers as demand rises, removes them after, and replaces a failed one. Together they give elasticity and high availability.",
 "d":"CloudFormation builds resources from a template. It does not watch traffic or replace a failed server; Auto Scaling does that for you."}},
choice:{
 "2":{"goal":["picked"],
  "retry":"Test each option against the three rules: same image, nothing to patch, up all day.",
  "groups":[{"name":"a2-choice","label":"Compute service","want":"d","why":{
   "a":"EC2 can run the image, but the team would own the operating system and its patches. That breaks the second rule.",
   "b":"Lambda runs code with no servers, but splitting the API into functions is a code change. That breaks the first rule.",
   "c":"AWS Batch plans and runs batch computing jobs. A web API that answers requests all day is not a batch job.",
   "d":"Fargate runs ECS containers with no servers or clusters for you to manage. The same image runs unchanged as a service that stays up all day."}}]},
 "3":{"goal":["picked"],
  "retry":"For each need, ask whether the data must survive a stop, who shares it, and how often it is read.",
  "groups":[{"name":"a3-choice","label":"Stores","want":"b","why":{
   "a":"S3 Standard is for data read often. Invoices read less than once a year cost less in an archive class, and a lifecycle rule moves them there.",
   "b":"A lifecycle rule moves old invoices to S3 Glacier Deep Archive. EBS keeps a server's data through a stop. Instance store suits scratch data. EFS is shared by many Linux servers at once.",
   "c":"Instance store data is lost when the instance stops, so it cannot be the report server's disk. EBS keeps its data through a stop.",
   "d":"Storage Gateway connects on-premises apps to cloud storage. Servers already in AWS share a folder through Amazon EFS."}}]},
 "4":{"goal":["picked"],
  "retry":"Ask which method leaves a reviewed file that builds the same staging, then where each system runs.",
  "groups":[
   {"name":"a4-build","label":"Build method","want":"c","why":{
    "a":"The Console is good for exploring and one-time tasks. Clicks from a checklist drift between runs and leave nothing to review in a pull request.",
    "b":"The CLI is programmatic access, but commands typed from history are not a reviewed, repeatable definition of staging.",
    "c":"A CloudFormation template describes every resource, builds the same stack each time, and lives in Git, so changes are reviewed like code.",
    "d":"SDKs let code call AWS, but an app that creates its own infrastructure at startup is hard to review and repeat. A template keeps that out of the app."}},
   {"name":"a4-model","label":"Deployment model","want":"d","why":{
    "a":"Cloud means every part runs in the cloud. The warehouse system stays in the company's data center.",
    "b":"On-premises means everything stays in your own data center. The shop runs on AWS.",
    "c":"Multi-Region means running in more than one AWS Region. It says nothing about linking your data center to AWS.",
    "d":"Hybrid connects cloud resources with systems that stay on premises: here, the warehouse system calling the shop API on AWS."}}]}
}
};
