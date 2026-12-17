/* aws-practice-exam-1 has no editor or terminal: its activities are a context guess and three choice checks (one retry, then every option's reason). */
var TOPIC={
acts:["warmup","qualifier","answerall","review"],
init:function(){return {g:{}};},
goals:{2:['picked'],3:['picked'],4:['picked']},
predict:{"correct":"a","why":{
 "a":"At about 80 seconds a question, three minutes on one item takes time from easier ones later. Answer now so nothing is blank, flag it, and come back from the review screen at the end if time is left.",
 "b":"Every question gets about 80 seconds. One that eats five minutes takes time from easier ones you could answer fast, and you may still be unsure.",
 "c":"A blank is marked wrong. Put down your best guess now and flag it; if time runs out, the guess still has a chance.",
 "d":"You can move between questions, but jumping around costs time and focus. Work in order, flag what is slow, and return at the end."}},
choice:{
 "2":{"goal":["picked"],
  "retry":"Read the last line of each question first, then ask who manages the server in each option.",
  "groups":[
   {"name":"a2-q1","label":"Question 1","want":"a","why":{
    "a":"Amazon RDS runs PostgreSQL for you: AWS installs and patches the operating system and the database, and handles backups. Your team keeps the schema, the data and access. That is the least work to keep it running.",
    "b":"DynamoDB is a managed NoSQL database. Moving to it means rewriting the shop's SQL queries, which is more work, not less.",
    "c":"On EC2 you install, patch and back up PostgreSQL and its operating system yourself. It works, but it carries the most operational overhead.",
    "d":"Redshift is a data warehouse for analytics over large data sets, not the database that takes the shop's orders."}},
   {"name":"a2-q2","label":"Question 2","want":"c","why":{
    "a":"On Amazon RDS, AWS installs and patches the operating system, so your team has the least control over it. That fits question 1, not this one.",
    "b":"DynamoDB gives you tables behind an API. AWS runs the servers, so there is no operating system for your team to control.",
    "c":"With PostgreSQL on EC2 your team installs and patches the operating system, so it has the most control and can add the agent. More control comes with more work, and this question asked for control.",
    "d":"Redshift is a managed data warehouse built for analytics. AWS runs its servers, and it does not fit an order database."}}]},
 "3":{"goal":["picked"],
  "retry":"Check what a blank answer earns, then how many options the Choose TWO asks for.",
  "groups":[{"name":"a3-choice","label":"Last minutes","want":"d","why":{
   "a":"There is no penalty for guessing, and a blank is marked wrong. A guess can only help.",
   "b":"The Choose TWO counts like any other question. Skipping it gives up a chance; strike what you know is wrong and pick two.",
   "c":"The question asks for two responses. With only one marked, your answer is incomplete. Mark two, even if the second is a guess.",
   "d":"A blank is marked wrong and a guess is not penalized, so answer everything. On the Choose TWO, strike the weakest options and mark exactly two."}}]},
 "4":{"goal":["picked"],
  "retry":"Multiply each domain's miss rate by its weight, then compare.",
  "groups":[{"name":"a4-choice","label":"Review order","want":"b","why":{
   "a":"Half of Domain 4 was missed, but it is only 12% of the exam. Its priority, 50% times 12, is about 6, tied for lowest with Domain 1.",
   "b":"Miss rate times weight gives Domain 2 about 9.5 (32% times 30) and Domain 3 about 7.7 (23% times 34). Those two gaps cost the most, so they come first.",
   "c":"Domain 3 has the most weight, but Sam missed only 23% of it. Its priority, about 7.7, comes after Domain 2's 9.5.",
   "d":"Equal time spends as long on a small gap as on a large one. Put the time where the misses cost the most."}}]}
}
};
