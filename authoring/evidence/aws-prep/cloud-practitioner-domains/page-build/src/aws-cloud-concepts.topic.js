/* aws-cloud-concepts has no editor or terminal: its activities are a context guess and three choice checks (one retry, then every option's reason). */
var TOPIC={
acts:["warmup","plan","place","split"],
init:function(){return {g:{}};},
goals:{2:['picked'],3:['picked'],4:['picked']},
predict:{"correct":"a","why":{
 "a":"You add capacity when demand rises and remove it after, paying only while it runs. Paying only while the extra servers run, instead of buying for the peak, is trading fixed expense for variable expense; growing and shrinking with demand is elasticity.",
 "b":"AWS does not hold hardware you bought. You rent capacity by the hour or second, so you never buy for the peak.",
 "c":"Extra capacity is billed like any other. The saving is that you stop paying for it when the peak ends.",
 "d":"On premises the peak sets your size. In the cloud you can scale out for the peak and back in after, so the peak no longer sets what you pay all year."}},
choice:{
 "2":{"goal":["picked"],
  "retry":"Read what the comment says the change is for, then what step one changes in the app.",
  "groups":[
   {"name":"a2-pillar","label":"Pillar","want":"b","why":{
    "a":"Performance efficiency is about using resources well to meet demand, such as choosing the right instance type for the work. The comment's stated goal is the bill.",
    "b":"The comment stops paying for idle servers and sizes servers from measured use. Both are cost-optimization practices: pay only for what the workload needs.",
    "c":"Reliability is about recovering from failures and meeting demand without breaking. Stopping staging at night does not make production more reliable.",
    "d":"Operational excellence is about running and improving the workload: automation, small changes, learning from failures. The comment is about money spent on idle capacity."}},
   {"name":"a2-strategy","label":"Strategy","want":"c","why":{
    "a":"Refactoring changes the application's code or architecture, for example splitting it into services. Step one changes no code.",
    "b":"Replatforming swaps a part for a managed service while the app stays mostly the same, as the later move of PostgreSQL to a managed database would.",
    "c":"Rehosting, often called lift and shift, moves the application as it is onto cloud servers. Running the same jar on EC2 with no code changes is rehosting.",
    "d":"Repurchasing replaces the application with a different product, usually software as a service. The team keeps its own Spring Boot app."}}]},
 "3":{"goal":["picked"],
  "retry":"Check which options keep the data in the EU, then what still serves orders when one AZ fails.",
  "groups":[{"name":"a3-choice","label":"Placement","want":"b","why":{
   "a":"A single AZ is a single point of failure: if it goes down, orders stop until you restore from the backup. Backups protect data, not uptime.",
   "b":"An EU Region keeps the data in the EU and close to German users. API servers in two AZs and a database standby in a second AZ keep orders working when one AZ fails.",
   "c":"The database would sit in the US, which breaks the EU data rule. CloudFront speeds up delivery from edge locations, but it does not move where the data is stored.",
   "d":"Edge locations cache content close to users; they are not where you run your API servers and database. The app runs in a Region's AZs."}}]},
 "4":{"goal":["picked"],
  "retry":"Check who manages the operating system on EC2 and the engine on RDS, then whose decision task 4 is.",
  "groups":[{"name":"a4-choice","label":"Split","want":"a","why":{
   "a":"On EC2 you manage the guest operating system, so its patches are yours. RDS is managed, so AWS patches the engine. The data center is AWS's. Who may delete your data, and encrypting it, are always yours.",
   "b":"EC2 gives you a virtual server with its operating system; AWS does not patch that operating system for you.",
   "c":"On Amazon RDS, AWS patches the database engine. You choose a maintenance window, but the patching is AWS's.",
   "d":"RDS offers encryption and access controls, but you decide who may delete the database and whether data is encrypted. Your data and access are always your side."}}]}
}
};
