var TOPIC={
acts:['context','records','binding','handler'],
predict:{correct:'all',
 why:{
 all:'Serialization writes the properties it can see, so an internal field such as <code>staffNotes</code> leaks unless you shape the response.',
 hidden:'JPA has no idea which fields are internal.',
 error:'Returning entities works, which is why this mistake is easy to make.',
 id:'<code>@Id</code> marks the primary key. It does not limit the JSON.'}},
mcq:{
 3:{correct:'a',why:{
  a:'This is mass assignment: binding fills any matching field, so only bind what the client may set.',
  b:'Binding sets any matching property it can reach; it does not know which fields are internal.',
  c:'Here <code>vip</code> is a known field on the entity, so it binds.',
  d:'The database stores what it is given, if the column allows it.'}}},
code:{
 /* Activity 2: the strict rules decide each tick; the diag rules before them only name the gap. */
 2:{mode:'rules',file:'AttendeeDtos.java',goals:['req','resp'],flags:'',
  success:'Done: the contract is explicit in both directions.',
  rules:[
   {goal:'req',diag:true,re:'\\brecord\\s+NewAttendee\\b',msg:'<code>NewAttendee</code> is not declared as a record yet.'},
   {goal:'req',re:'record\\s+NewAttendee\\s*\\([^)]*___',no:true,msg:'The <code>___</code> placeholder is still in <code>NewAttendee</code>.'},
   {goal:'req',re:'record\\s+NewAttendee\\s*\\([^)]*\\b(id|vip|staffNotes)\\b',no:true,msg:'<code>NewAttendee</code> carries a field the server owns; a client must not be able to send it.'},
   {goal:'req',re:'record\\s+NewAttendee\\s*\\(([^()]|\\([^()]*\\))*\\bString\\s+name\\b',msg:'<code>NewAttendee</code> does not have a <code>String name</code> yet.'},
   {goal:'req',re:'record\\s+NewAttendee\\s*\\(([^()]|\\([^()]*\\))*\\bString\\s+email\\b',msg:'<code>NewAttendee</code> does not have a <code>String email</code> yet.'},
   {goal:'resp',diag:true,re:'\\brecord\\s+AttendeeResponse\\b',msg:'<code>AttendeeResponse</code> is not declared as a record yet.'},
   {goal:'resp',re:'record\\s+AttendeeResponse\\s*\\([^)]*___',no:true,msg:'The <code>___</code> placeholder is still in <code>AttendeeResponse</code>.'},
   {goal:'resp',re:"record\\s+AttendeeResponse\\s*\\([^)]*\\b(staffNotes|vip|[pP]assword\\w*)\\b",no:true,msg:'<code>AttendeeResponse</code> carries an internal field; a response may expose only what the contract promises.'},
   {goal:'resp',re:'record\\s+AttendeeResponse\\s*\\(([^()]|\\([^()]*\\))*\\b(long|Long)\\s+id\\b',msg:'<code>AttendeeResponse</code> does not have a <code>long id</code> yet.'},
   {goal:'resp',re:'record\\s+AttendeeResponse\\s*\\(([^()]|\\([^()]*\\))*\\bString\\s+email\\b',msg:'<code>AttendeeResponse</code> does not have a <code>String email</code> yet.'}]},
 /* Activity 4, the final: the handler stops returning the entity. */
 4:{mode:'rules',file:'AttendeeController.java',goals:['type','conv'],flags:'',
  success:'Done: the entity no longer appears in the controller contract.',
  rules:[
   {goal:'type',re:'\\bAttendee\\s+one\\s*\\(',no:true,msg:'The handler still returns the <code>Attendee</code> entity.'},
   {goal:'type',re:'\\bAttendeeResponse\\s*>?\\s+one\\s*\\(',msg:'The handler does not return <code>AttendeeResponse</code> yet.'},
   {goal:'conv',diag:true,re:'\\bservice\\s*\\.\\s*get\\s*\\(',msg:'The handler no longer loads the attendee through <code>service.get</code>.'},
   {goal:'conv',diag:true,re:'\\.\\s*from\\s*\\(',msg:'The return does not convert with a <code>from</code> factory yet.'},
   {goal:'conv',re:'\\bAttendeeResponse\\s*\\.\\s*from\\s*\\(\\s*(this\\s*\\.\\s*)?service\\s*\\.\\s*get\\s*\\(\\s*\\w+\\s*\\)\\s*\\)|(Attendee|var)\\s+(\\w+)\\s*=\\s*(this\\s*\\.\\s*)?service\\s*\\.\\s*get\\s*\\(\\s*\\w+\\s*\\)\\s*;\\s*return\\s+AttendeeResponse\\s*\\.\\s*from\\s*\\(\\s*\\3\\s*\\)',msg:'The return does not convert what <code>service.get</code> returns with <code>AttendeeResponse.from</code> yet.'}]}}
};
