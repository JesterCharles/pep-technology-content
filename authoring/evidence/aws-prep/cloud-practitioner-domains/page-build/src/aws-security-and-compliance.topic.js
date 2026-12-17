/* aws-security-and-compliance has no editor or terminal: its activities are a context guess and three choice checks (one retry, then every option's reason). */
var TOPIC={
acts:["warmup","access","protect","evidence"],
init:function(){return {g:{}};},
goals:{2:['picked'],3:['picked'],4:['picked']},
predict:{"correct":"c","why":{
 "a":"The root user has complete access to the account, so its key is the worst one to leak. AWS says to use the root user only for the few tasks that need it.",
 "b":"Full administrator rights break least privilege: a leaked key could then do anything in the account. The key is also long-term, so it stays valid until someone removes it.",
 "c":"AWS asks workloads, including CI/CD platforms outside AWS, to use IAM roles with temporary credentials. Each run gets short-lived credentials, so there is no long-term key to leak.",
 "d":"A key in a properties file ends up in the repository and its history, where anyone who reads the code can use it. Keys and passwords stay out of code."}},
choice:{
 "2":{"goal":["picked"],
  "retry":"Check which option keeps the password out of the image and the code, then which sign-in gives each person their own identity with limited rights.",
  "groups":[
   {"name":"a2-secret","label":"Password","want":"d","why":{
    "a":"Anything copied into an image can be read by anyone who pulls that image. Changing the password would also mean rebuilding and redeploying it.",
    "b":"A private repository is still code: every clone and every past commit keeps the password. Secrets belong outside source code.",
    "c":"AWS KMS creates and controls encryption keys; it is not where you store an app's database password. Secrets Manager uses KMS keys to encrypt the secrets it stores.",
    "d":"Secrets Manager keeps the password out of code and images. The API fetches it at runtime through its role, and the password can be rotated without a redeploy."}},
   {"name":"a2-signin","label":"Sign-in","want":"a","why":{
    "a":"IAM Identity Center gives each developer their own sign-in with temporary credentials, MFA protects it, and narrow permissions follow least privilege.",
    "b":"The root user has complete access and should be used only for the few tasks that need it. Sharing it also means no one can tell who did what.",
    "c":"A shared user hides who did what, and administrator rights for everyone break least privilege. MFA alone does not fix either problem.",
    "d":"Long-term access keys with full rights are the riskiest credentials to leak. AWS prefers federation with temporary credentials for people."}}]},
 "3":{"goal":["picked"],
  "retry":"Check which service reads web requests, then which one watches logs and which one scans software.",
  "groups":[{"name":"a3-choice","label":"Services","want":"c","why":{
   "a":"AWS Shield protects against DDoS floods of traffic. Blocking SQL injection means reading each web request, which is the job of AWS WAF.",
   "b":"Needs 2 and 3 are swapped. GuardDuty watches activity in logs, such as credentials used from a malicious IP address. Inspector scans images for known vulnerabilities.",
   "c":"WAF filters web requests such as SQL injection, GuardDuty spots threats such as misused credentials in logs, Inspector scans images for known flaws, and Macie finds personal data in S3.",
   "d":"Needs 2 and 4 are swapped. Macie finds sensitive data in S3 buckets. GuardDuty is the one that detects credentials used from a malicious IP address."}}]},
 "4":{"goal":["picked"],
  "retry":"Check which service records actions by people and which records how resources were configured, then what limits a whole account.",
  "groups":[{"name":"a4-choice","label":"Tools","want":"b","why":{
   "a":"Questions 1 and 2 are swapped. CloudTrail records who took an action, such as deleting a bucket. Config records how a security group was set up over time.",
   "b":"CloudTrail shows who deleted the bucket, Config shows the security group's past settings, Artifact provides AWS's SOC report, and an SCP sets a guardrail for the organization's member accounts.",
   "c":"Trusted Advisor flags risky settings; it does not hold AWS's compliance reports, which come from AWS Artifact. An IAM policy per developer also misses other users and roles.",
   "d":"CloudWatch is for monitoring; it does not record who called which AWS action. Trusted Advisor flags issues but cannot stop an account from turning off CloudTrail."}}]}
}
};
