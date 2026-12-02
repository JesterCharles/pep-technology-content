var TOPIC={
acts:['context','compare','csrf','choose'],
predict:{correct:'session',
 why:{
 session:'With sessions the server holds the login state, so deleting the session ends access at once. A plain JWT is checked only for its signature and expiry, so it keeps working until it expires.',
 jwt:'Newer is not the point. A valid signed token keeps working until it expires unless you add a server-side check.',
 both:'A plain JWT check verifies the signature and expiry and holds no revocation information, so the server has nothing to look up.',
 neither:'Deleting a server-side session works whatever the client does, so logout is not only a client action.'}},
code:{
 /* Activity 2: four rows (r1..r4), one radio group each, main's classify. */
 2:{goals:['r1','r2','r3','r4'],
  apply:function(x){
   var ans={r1:'session',r2:'jwt',r3:'session',r4:'jwt'},
    ask={r1:'<strong>Revoked at once</strong>: where does the state live, and who can delete it?',
     r2:'<strong>Any instance with only the key</strong>: which one is proved by its signature, with no lookup?',
     r3:'<strong>Shared store</strong>: which one has data that every instance must be able to find?',
     r4:'<strong>Grows with more claims</strong>: which one carries the claims on every request?'},
    miss=[],none=0;
   Object.keys(ans).forEach(function(k){var v=x.val(k);if(!v){none++;}if(v===ans[k]){x.g[k]=1;}else{x.g[k]=0;miss.push(k);}});
   if(!miss.length){return 'Each property is matched to its approach.';}
   if(none){return 'Choose an approach for every property first, then Check.'+(none<4?' Rows with a wrong or empty choice stay unticked.':'');}
   return 'Not yet. '+miss.map(function(k){return ask[k];}).join(' ');}},
 /* Activity 3: main's explore (credential select) as one row; strict or bearer reaches the goal. */
 3:{goals:['c'],
  apply:function(x){
   var v=x.val('c');
   if(!v){return 'Choose a credential first, then Check.';}
   if(v==='strict'||v==='bearer'){x.g.c=1;return v==='strict'?'The cross-site request does not carry the cookie. SameSite=Strict blocks this cross-site send.':'The cross-site request carries no credential. The browser never attaches this header on its own.';}
   x.g.c=0;return 'The cross-site request carries the cookie. CSRF is possible; add a CSRF token. Which transport does the browser add automatically, and which does your code add?';}}},
mcq:{
 4:{correct:'short',why:{
  short:'Every service can verify a short-lived JWT with only the key, and a ban takes effect when the token expires, which fits a few minutes of delay.',
  mem:'Other services cannot see sessions held in one service\'s memory, so they could not check the caller.',
  forever:'A stolen token would then work for ever, and a ban would never take effect.',
  pw:'That sends the password to every service on every request, which spreads the secret the most.'}}}
};
