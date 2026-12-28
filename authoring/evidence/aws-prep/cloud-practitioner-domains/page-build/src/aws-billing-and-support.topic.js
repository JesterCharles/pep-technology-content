/* aws-billing-and-support has no editor or terminal: its activities are a context guess and three choice checks (one retry, then every option's reason). */
var TOPIC={
acts:["warmup","pricing","billing","support"],
init:function(){return {g:{}};},
goals:{2:['picked'],3:['picked'],4:['picked']},
predict:{"correct":"b","why":{
 "a":"AWS Artifact holds AWS's compliance reports and agreements, not your invoices. It sends no cost alerts.",
 "b":"AWS Budgets watches cost and usage and alerts you when they pass, or are forecast to pass, the amount you set. A forgotten demo shows up as an alert, not as a surprise bill.",
 "c":"Pricing Calculator estimates a design before you build it. It does not watch what is actually running in the account.",
 "d":"Cost and Usage Reports hold the most detailed line items, but they are files to analyze, not an alert. Someone would have to read them in time."}},
choice:{
 "2":{"goal":["picked"],
  "retry":"Check which model suits work that can stop and rerun, then which commitment rewards steady use on Fargate.",
  "groups":[
   {"name":"a2-runners","label":"Runners","want":"c","why":{
    "a":"Dedicated Instances run on single-tenant hardware, which matters for isolation rules, not for cheap builds that can rerun.",
    "b":"A three-year Reserved Instance suits steady use. Builds run at random times, so a reserved server would sit idle much of the day.",
    "c":"Spot uses spare EC2 capacity at a lower price. EC2 can interrupt it, but a build that simply reruns loses little, so Spot fits build runners.",
    "d":"Capacity Reservations hold capacity in one Availability Zone so it is there when you need it. Builds that can rerun do not need held capacity, and Spot costs less."}},
   {"name":"a2-api","label":"API","want":"b","why":{
    "a":"On-Demand is right while the load is unknown. For steady use expected for three years, a commitment gives a lower rate.",
    "b":"A Compute Savings Plan trades a one- or three-year commitment for a lower rate and covers Fargate, where the API runs. Steady use is exactly what it rewards.",
    "c":"Spot capacity can be interrupted, so it does not suit an API that must answer customers around the clock.",
    "d":"A Dedicated Host is a whole physical server set aside for your instances. A steady API on Fargate needs a lower rate, which a Savings Plan gives."}}]},
 "3":{"goal":["picked"],
  "retry":"Check which tool estimates before building and which one looks back by tag, then what joins several accounts into one bill.",
  "groups":[{"name":"a3-choice","label":"Tools","want":"d","why":{
   "a":"Budgets warns about spend against an amount you set. To see what a tag spent last quarter, activate the tag and filter Cost Explorer. If the tag was not active then, also request a backfill, which covers up to 12 months.",
   "b":"Cost Explorer shows costs that already exist, so it cannot price a staging setup no one has built. Pricing Calculator does that, and it does not produce line items for finance.",
   "c":"A Savings Plan is a way to pay less for compute, not a way to join bills. Consolidated billing in AWS Organizations gives one bill for several accounts.",
   "d":"Pricing Calculator estimates before building, activated tags let Cost Explorer show the checkout team's spend, consolidated billing joins the accounts, and Cost and Usage Reports deliver detailed line items."}}]},
 "4":{"goal":["picked"],
  "retry":"Check which plans include 24/7 technical support, then which service queues work for one worker and which pushes to many subscribers.",
  "groups":[{"name":"a4-choice","label":"Choices","want":"a","why":{
   "a":"Business Support+ is the minimum plan AWS recommends for production and includes 24/7 technical support. re:Post holds community answers, SQS queues the emails for the worker, and SNS pushes one message to many subscribers.",
   "b":"Basic Support covers customer service, documentation and re:Post. 24/7 technical support by phone comes with the paid plans.",
   "c":"Needs 3 and 4 are swapped. SQS holds messages until a worker takes them. SNS pushes one message to many subscribers, such as email and SMS.",
   "d":"Professional Services runs expert-led projects, not quick answers to an SDK error. AWS Marketplace sells third-party software; it does not send notifications."}}]}
}
};
