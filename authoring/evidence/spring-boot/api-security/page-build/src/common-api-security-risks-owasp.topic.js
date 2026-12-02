var TOPIC={
acts:['context','risk','role','fix'],
predict:{correct:'owner',
 why:{
 owner:'The token is valid, so the missing check is whether this order belongs to this user. That is broken object level authorization, API1 on the OWASP list.',
 key:'The token is valid. The check that is missing is not about the token at all.',
 rate:'Rate limits slow scraping, but one request here already leaks data.',
 tls:'HTTPS protects the transport. No rule here asks whether the order belongs to the caller.'}},
mcq:{
 3:{correct:'no',why:{
  no:'A role check answers the function question, not the object question. Every customer passes it, so each still reads the others\' orders.',
  yes:'A role says nothing about which records the caller owns.',
  short:'Token lifetime does not change which orders a valid user can read.',
  dep:'It is not deprecated. It just does not answer this question.'}}},
code:{
 /* Activity 2: three rows (r1..r3), one radio group each. A wrong row says what to ask, never the result. */
 2:{goals:['r1','r2','r3'],
  apply:function(x){
   var ans={r1:'bola',r2:'auth',r3:'bfla'},
    ask={r1:'<strong>The invoice id</strong>: is the check that fails about this record, or about this action?',
     r2:'<strong>The old token</strong>: is the problem which record, which action, or whether the caller is who they claim?',
     r3:'<strong>The admin delete</strong>: is the check that fails about this record, or about this action for this role?'},
    miss=[],none=0;
   Object.keys(ans).forEach(function(k){var v=x.val(k);if(!v){none++;}if(v===ans[k]){x.g[k]=1;}else{x.g[k]=0;miss.push(k);}});
   if(!miss.length){return 'Each scenario has its risk.';}
   if(none){return 'Choose a risk for every scenario first, then Check.'+(none<3?' Rows with a wrong or empty choice stay unticked.':'');}
   return 'Not yet. '+miss.map(function(k){return ask[k];}).join(' ');}},
 4:{mode:'rules',file:'OrderService.java',goals:['owner'],flags:'',
  success:'Done: each user can only read their own orders.',
  limits:[{re:'\\.findById\\s*\\([\\s\\S]*(\\.equals\\s*\\(\\s*owner\\s*\\)|\\bowner\\s*\\.\\s*equals\\s*\\(|\\.filter\\s*\\()',
   msg:'a <code>findById</code> lookup followed by your own owner check. That is a valid fix, but this practice checker reads only the repository lookup that takes the owner.'}],
  rules:[
   {goal:'owner',diag:true,re:'findByIdAndOwner\\s*\\(\\s*owner\\b',no:true,msg:'The lookup\'s name lists the id first, so its arguments are in the wrong order.'},
   {goal:'owner',diag:true,re:'\\.findById\\s*\\(',no:true,msg:'The lookup still finds an order by its id alone, so any user can read any order.'},
   {goal:'owner',re:'\\borders\\s*\\.\\s*(findByIdAndOwner\\s*\\(\\s*id\\s*,\\s*(?!id\\b)\\w+\\s*\\)|findByOwnerAndId\\s*\\(\\s*(?!id\\b)\\w+\\s*,\\s*id\\s*\\))',msg:'The lookup does not use the owner as well as the id yet.'},
   {goal:'owner',re:'\\.findById\\s*\\(',no:true,msg:'A lookup by id alone is still in the method.'},
   {goal:'owner',re:'orElseThrow\\s*\\(\\s*\\(\\s*\\)\\s*->\\s*new\\s+OrderNotFound\\s*\\(\\s*id\\s*\\)\\s*\\)',msg:'An order that is not found for that owner no longer raises <code>OrderNotFound</code>.'}],
  example:{title:'Once this runs in a Spring Boot app, a client would see (an example, not run here):',
   lines:['GET /orders/1042 as its owner     200','GET /orders/1042 as someone else  404']}}}
};
