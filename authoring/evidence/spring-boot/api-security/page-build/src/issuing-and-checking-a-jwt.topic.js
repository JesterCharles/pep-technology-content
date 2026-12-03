var TOPIC={
acts:['context','claims','responses','issue'],
predict:{correct:'unauth',
 why:{
 unauth:'The signature covers the header and the payload, so any edit makes verification fail. A failed authentication is a normal 401.',
 ok:'Readable does not mean trusted. The signature proves the payload was not changed.',
 forbidden:'The token is invalid before any role is looked at. A failed authentication gives 401, not 403.',
 error:'An invalid token is a normal, handled authentication failure, not a server error.'}},
mcq:{
 2:{correct:'readable',
  why:{
  readable:'Right. Signing proves integrity, not secrecy: anyone holding the token can decode its payload. Keep claims minimal.',
  str:'Claims can hold strings. The issue is who can read them, not what they can hold.',
  sig:'A correctly issued token is still valid. Extra claims do not break the signature; they just become readable.',
  enc:'A standard signed JWT is not encrypted. Its payload is only encoded, so anyone can read it.'}}},
code:{
 /* Activity 3: five rows (r1..r5), one radio group each. A wrong row says what to ask, never the result. */
 3:{goals:['r1','r2','r3','r4','r5'],
  apply:function(x){
   var ans={r1:'401',r2:'401',r3:'401',r4:'200',r5:'403'},
    ask={r1:'<strong>No header</strong>: is the caller authenticated at all?',
     r2:'<strong>The expired token</strong>: which check fails first, and is a role even looked at?',
     r3:'<strong>The edited token</strong>: does the signature still verify?',
     r4:'<strong>The valid token with the role</strong>: do authentication and the role check both pass?',
     r5:'<strong>The valid token without the role</strong>: authentication passes, so what does the role check say?'},
    miss=[],none=0;
   Object.keys(ans).forEach(function(k){var v=x.val(k);if(!v){none++;}if(v===ans[k]){x.g[k]=1;}else{x.g[k]=0;miss.push(k);}});
   if(!miss.length){return 'Each token has its response.';}
   if(none){return 'Choose a response for every token first, then Check.'+(none<5?' Rows with a wrong or empty choice stay unticked.':'');}
   return 'Not yet. '+miss.map(function(k){return ask[k];}).join(' ');}},
 /* Activity 4, the final: issue the claims. The old page's four rules (subject, issued-at, expiry, roles) regrouped as three goals; diag rules first. */
 4:{mode:'rules',file:'TokenService.java',goals:['sub','time','roles'],flags:'',
  success:'Done: the token carries what a resource server needs.',
  rules:[
   {goal:'sub',diag:true,re:/\.\s*subject\s*\(/.source,msg:'No subject is set yet.'},
   {goal:'sub',re:/(?:\.\s*subject\s*\(\s*user\s*\.\s*email\s*\(\s*\)\s*\)|(?:String|var)\s+(\w+)\s*=\s*user\s*\.\s*email\s*\(\s*\)\s*;[\s\S]*\.\s*subject\s*\(\s*\1\s*\))/.source,msg:'The subject is set, but not to the user\'s email yet.'},
   {goal:'time',diag:true,re:/\.\s*issuedAt\s*\(/.source,msg:'The issued-at time is not set yet.'},
   {goal:'time',diag:true,re:/\.\s*expiresAt\s*\(/.source,msg:'The expiry is not set yet.'},
   {goal:'time',diag:true,re:/\.\s*expiresAt\s*\(\s*(?:now|Instant\s*\.\s*now\s*\(\s*\))\s*\)/.source,no:true,msg:'The token expires the moment it is issued. The expiry must be later than <code>now</code>.'},
   {goal:'time',re:/\.\s*issuedAt\s*\(\s*(?:now|Instant\s*\.\s*now\s*\(\s*\))\s*\)/.source,msg:'The issued-at time is not <code>now</code> yet.'},
   {goal:'time',re:/(?:\.\s*expiresAt\s*\(\s*(?:now|Instant\s*\.\s*now\s*\(\s*\))\s*\.\s*(?:plus\s*\(\s*15L?\s*,\s*(?:[\w.]*\.)?(?:ChronoUnit\s*\.\s*)?MINUTES\s*\)|plusSeconds\s*\(\s*(?:900L?|15L?\s*\*\s*60L?|60L?\s*\*\s*15L?)\s*\)|plus\s*\(\s*(?:java\.time\.)?Duration\s*\.\s*(?:ofMinutes\s*\(\s*15L?\s*\)|ofSeconds\s*\(\s*900L?\s*\))\s*\))\s*\)|(?:var|Instant)\s+(\w+)\s*=\s*(?:now|Instant\s*\.\s*now\s*\(\s*\))\s*\.\s*(?:plus\s*\(\s*15L?\s*,\s*(?:[\w.]*\.)?(?:ChronoUnit\s*\.\s*)?MINUTES\s*\)|plusSeconds\s*\(\s*(?:900L?|15L?\s*\*\s*60L?|60L?\s*\*\s*15L?)\s*\)|plus\s*\(\s*(?:java\.time\.)?Duration\s*\.\s*(?:ofMinutes\s*\(\s*15L?\s*\)|ofSeconds\s*\(\s*900L?\s*\))\s*\))\s*;[\s\S]*\.\s*expiresAt\s*\(\s*\1\s*\))/.source,msg:'The expiry is not 15 minutes after <code>now</code> yet.'},
   {goal:'roles',diag:true,re:/\.\s*claims?\s*\(/.source,msg:'No extra claim is added yet.'},
   {goal:'roles',diag:true,re:/\.\s*claim\s*\(\s*"role"\s*,/.source,no:true,msg:'The claim is named <code>role</code>, but the ticket asks for <code>roles</code>.'},
   {goal:'roles',re:/\.\s*claim\s*\(\s*"(?:password|pwd|secret|passwordHash)"/.source,no:true,msg:'A secret is going into the token. Claims are readable by anyone holding it, so keep them minimal.'},
   {goal:'roles',re:/(?:\.\s*claim\s*\(\s*"roles"\s*,\s*user\s*\.\s*roles\s*\(\s*\)\s*\)|\.\s*claims\s*\(\s*\w+\s*->\s*\w+\s*\.\s*put\s*\(\s*"roles"\s*,\s*user\s*\.\s*roles\s*\(\s*\)\s*\)\s*\))/.source,msg:'There is no <code>roles</code> claim holding <code>user.roles()</code> yet.'}],
  example:{title:'Once this runs in a Spring Boot app, the signed token would carry a payload like (an example, not run here):',
   lines:['{"sub":"ana@example.com","iat":1793870000,"exp":1793870900,"roles":["USER"]}']}}
}};
