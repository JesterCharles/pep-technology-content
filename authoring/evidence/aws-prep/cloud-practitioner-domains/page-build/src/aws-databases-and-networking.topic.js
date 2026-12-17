/* aws-databases-and-networking has no editor or terminal: its activities are a context guess and three choice checks (one retry, then every option's reason). */
var TOPIC={
acts:["warmup","database","vpc","ways-in"],
init:function(){return {g:{}};},
goals:{2:['picked'],3:['picked'],4:['picked']},
predict:{"correct":"b","why":{
 "a":"An internet gateway gives a subnet a route to the internet. It opens the way out and in; it does not limit who reaches the database.",
 "b":"A security group guards an instance with allow rules only, and a rule can name another security group as the source. Allowing 5432 only from the API's group plays the role of Compose's unpublished port.",
 "c":"Route 53 turns names into addresses. Hiding a name does not stop anyone who has the address from connecting.",
 "d":"CloudFront caches files at edge locations for users. It does not sit between the API and the database or control who connects."}},
choice:{
 "2":{"goal":["picked"],
  "retry":"Keep the database relational and managed, then ask which tool copies changes while the shop stays open.",
  "groups":[
   {"name":"a2-db","label":"Database","want":"c","why":{
    "a":"PostgreSQL on EC2 keeps the code, but the team would patch, back up and plan failover itself. Nobody wants that work.",
    "b":"DynamoDB is a NoSQL key-value and document database. Redesigning the tables means rewriting the SQL joins and JPA code.",
    "c":"RDS runs PostgreSQL for you and automates provisioning, setup, patching and backups. The SQL and JPA code keep working.",
    "d":"ElastiCache is an in-memory cache in front of a database. It is not where the orders of record should live."}},
   {"name":"a2-move","label":"Migration tool","want":"a","why":{
    "a":"DMS copies the data, then keeps replicating new changes so the old and new databases stay in sync until you switch.",
    "b":"SCT converts a schema to a different engine. PostgreSQL to PostgreSQL keeps the same engine, and SCT does not move the data.",
    "c":"Restoring last night's backup loses every order placed since then, and the shop would have to stop for the switch.",
    "d":"Storage Gateway lets on-premises apps use cloud storage. It is not a database migration tool."}}]},
 "3":{"goal":["picked"],
  "retry":"Check where users can reach the load balancer, then how the API calls out without letting the internet in.",
  "groups":[{"name":"a3-choice","label":"Layout","want":"d","why":{
   "a":"Public subnets have a route to the internet gateway. Use private subnets for the API and database, which should not be reached from the internet.",
   "b":"A private subnet has no route to the internet gateway, so users on the internet cannot reach a load balancer placed there.",
   "c":"A private subnet has no direct route to the internet. Without a NAT gateway, the API cannot call the payment service.",
   "d":"The load balancer in public subnets takes user traffic. The API and database stay private, and the NAT gateway lets the API call out while nothing outside can open a connection in."}}]},
 "4":{"goal":["picked"],
  "retry":"Check which service caches files near users, then which office link runs over the internet.",
  "groups":[{"name":"a4-choice","label":"Services","want":"a","why":{
   "a":"Route 53 maps the name to the load balancer. CloudFront caches files at edge locations. Site-to-Site VPN builds an encrypted tunnel over the internet. Direct Connect is a dedicated line that avoids it.",
   "b":"Global Accelerator routes traffic over the AWS network but does not cache files. Client VPN connects single users, not a whole warehouse network.",
   "c":"Route 53 handles names and CloudFront caches files, so needs 1 and 2 are swapped. Transit Gateway is a hub for networks, not a dedicated line.",
   "d":"Needs 3 and 4 are swapped. Site-to-Site VPN runs over the internet; Direct Connect is the dedicated private line."}}]}
}
};
