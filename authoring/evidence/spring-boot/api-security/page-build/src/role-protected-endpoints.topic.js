var TOPIC={
acts:['context','rules','order','tests'],
predict:{correct:'split',
 why:{
 split:'401 means not authenticated, and 403 means authenticated but not allowed. The caller with no token is not known, and the USER caller is known but lacks the role.',
 both403:'A caller with no token has not been authenticated at all, so it gets 401.',
 both401:'The USER caller is authenticated. The missing permission is a 403.',
 hidden:'That is not the default behaviour. A refused caller gets 401 or 403, not a 404.'}},
mcq:{
 3:{correct:'startup',
  why:{
  startup:'Right. Later rules could never match, so it fails fast.',
  sorted:'The order is the order you write. It is not sorted for you.',
  open:'This configuration does not start at all.',
  admin:'No rule says that.'}}},
code:{
 /* Activity 2: the old page's three rules (GET public, DELETE ADMIN, anyRequest authenticated last), diag rules first. */
 2:{norm:function(s,H){return s.replace(/"\/workshops\/?" ?, ?("\/workshops\/\*\*")|("\/workshops\/\*\*") ?, ?"\/workshops\/?"/g,function(m,a,b){return a||b;});},mode:'rules',file:'SecurityConfig.java',goals:['get','del','rest'],flags:'',
  success:'Done: the rules match by method and path, with a safe default.',
  rules:[
   {goal:'get',diag:true,re:/requestMatchers\s*\(\s*(?:HttpMethod\s*\.\s*)?GET\b/.source,msg:'No rule for GET requests yet.'},
   {goal:'get',diag:true,re:/GET\s*,\s*"\/workshops\/\*\*"/.source,msg:'The GET rule does not cover <code>/workshops/**</code> yet.'},
   {goal:'get',diag:true,re:/GET\s*,\s*"\/workshops\/\*\*"\s*\)\s*\.\s*(?:authenticated|hasRole|hasAnyRole|hasAuthority|denyAll)/.source,no:true,msg:'The GET rule still asks for a signed-in caller or a role; reads should be open to anyone.'},
   {goal:'get',re:/requestMatchers\s*\(\s*(?:HttpMethod\s*\.\s*)?GET\s*,\s*"\/workshops\/\*\*"\s*\)\s*\.\s*permitAll\s*\(\s*\)/.source,msg:'Reads of <code>/workshops/**</code> are not open to everyone yet.'},
   {goal:'del',diag:true,re:/requestMatchers\s*\(\s*(?:HttpMethod\s*\.\s*)?DELETE\b/.source,msg:'No rule for DELETE requests yet.'},
   {goal:'del',diag:true,re:/hasRole\s*\(\s*"ROLE_/.source,no:true,msg:'<code>hasRole</code> adds the <code>ROLE_</code> prefix itself, so give it just the role name.'},
   {goal:'del',diag:true,re:/hasAuthority\s*\(\s*"ADMIN"/.source,no:true,msg:'<code>hasAuthority</code> compares the whole authority, which for a role is <code>ROLE_ADMIN</code>. <code>hasRole</code> adds the prefix for you.'},
   {goal:'del',diag:true,re:/DELETE\s*,\s*"\/workshops\/\*\*"\s*\)\s*\.\s*(?:permitAll|authenticated)/.source,no:true,msg:'The DELETE rule lets in more callers than ADMIN.'},
   {goal:'del',re:/requestMatchers\s*\(\s*(?:HttpMethod\s*\.\s*)?DELETE\s*,\s*"\/workshops\/\*\*"\s*\)\s*\.\s*(?:(?:hasRole|hasAnyRole)\s*\(\s*"ADMIN"\s*\)|(?:hasAuthority|hasAnyAuthority)\s*\(\s*"ROLE_ADMIN"\s*\))/.source,msg:'Deletes on <code>/workshops/**</code> are not limited to ADMIN yet.'},
   {goal:'rest',diag:true,re:/anyRequest\s*\(\s*\)\s*\.\s*permitAll/.source,no:true,msg:'Everything else is left open; it should need a signed-in caller.'},
   {goal:'rest',re:/anyRequest\s*\(\s*\)[\s\S]*requestMatchers/.source,no:true,msg:'A rule comes after <code>anyRequest()</code>. The catch-all has to be the last rule.'},
   {goal:'rest',re:/anyRequest\s*\(\s*\)\s*\.\s*authenticated\s*\(\s*\)/.source,msg:'Every other request does not need a signed-in caller yet.'}],
  example:{title:'Once this runs in a Spring Boot app, a client would see (an example, not run here):',
   lines:['GET /workshops/1, no token  200','DELETE /workshops/1, USER  403','DELETE /workshops/1, ADMIN  204','GET /reports, no token  401']}},
 /* Activity 4, the final: MockMvc tests for two callers. @WithMockUser(roles = "USER") is a common correct form and now passes; the jwt() helper stays a limit. */
 4:{mode:'rules',file:'SecurityTest.java',goals:['anon','user'],flags:'',
  success:'Done: the rules are tested for an anonymous caller and for a USER.',
  limits:[{re:/\.\s*with\s*\(\s*jwt\s*\(/.source,msg:'the <code>jwt()</code> request helper. It is valid, but here attach the user to the request with <code>.with(user(...).roles(...))</code>.'}],
  rules:[
   {goal:'anon',diag:true,re:/anonymousIsRejected\s*\([^}]*isForbidden\s*\(|anonymousIsRejected\s*\([^}]*is\s*\(\s*403\s*\)/.source,no:true,msg:'A caller with no token has not been identified, so the refusal is "not authenticated", not "not allowed".'},
   {goal:'anon',re:/anonymousIsRejected\s*\(\s*\)\s*throws\s+\w+\s*\{\s*mvc\s*\.\s*perform\s*\(\s*delete\s*\(\s*"\/workshops\/1"\s*\)\s*\)\s*\.\s*andExpect\s*\(\s*status\s*\(\s*\)\s*\.\s*(?:isUnauthorized\s*\(\s*\)|is\s*\(\s*401\s*\))\s*\)/.source,msg:'The anonymous request does not yet expect the "not authenticated" status.'},
   {goal:'user',diag:true,re:/userCannotDelete\s*\([^}]*(?:isUnauthorized\s*\(|is\s*\(\s*401\s*\))/.source,no:true,msg:'A USER is authenticated, so being refused for lack of permission is the "not allowed" status.'},
   {goal:'user',diag:true,re:/@WithMockUser[^@]*void\s+userCannotDelete|userCannotDelete\s*\([^}]*\.\s*with\s*\(/.source,msg:'The second request is not sent as any user yet.'},
   {goal:'user',re:/(?:userCannotDelete\s*\(\s*\)\s*throws\s+\w+\s*\{\s*mvc\s*\.\s*perform\s*\(\s*delete\s*\(\s*"\/workshops\/1"\s*\)\s*\.\s*with\s*\(\s*user\s*\(\s*"[^"]*"\s*\)\s*(?:\.\s*(?:roles\s*\(\s*"USER"\s*\)|authorities\s*\(\s*new\s+SimpleGrantedAuthority\s*\(\s*"ROLE_USER"\s*\)\s*\)))?\s*\)(?:\s*\.\s*with\s*\(\s*\w+\s*\(\s*\)\s*\))*\s*\)\s*\.\s*andExpect\s*\(\s*status\s*\(\s*\)\s*\.\s*(?:isForbidden\s*\(\s*\)|is\s*\(\s*403\s*\))\s*\)|@WithMockUser(?:\s*\(\s*(?:(?:username\s*=\s*)?"\w+"\s*(?=\))|username\s*=\s*"\w+"\s*,\s*(?=roles))?(?:(?:roles\s*=\s*)?(?:\{\s*)?"USER"\s*\}?\s*)?\))?\s*(?:@\w+\s*)?void\s+userCannotDelete\s*\(\s*\)\s*throws\s+\w+\s*\{\s*mvc\s*\.\s*perform\s*\(\s*delete\s*\(\s*"\/workshops\/1"\s*\)\s*\)\s*\.\s*andExpect\s*\(\s*status\s*\(\s*\)\s*\.\s*(?:isForbidden\s*\(\s*\)|is\s*\(\s*403\s*\))\s*\))/.source,msg:'The second test does not yet run as a USER and expect the "not allowed" status.'}],
  example:{title:'Once this runs in a Spring Boot app, the tests would report (an example, not run here):',
   lines:['Tests run: 2, Failures: 0']}}
}};
