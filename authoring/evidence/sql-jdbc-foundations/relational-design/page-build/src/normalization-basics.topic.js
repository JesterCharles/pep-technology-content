var TOPIC=(function(){
function sheet(){return {rows:[[1,'Ana','ana@example.com','Kindred','2026-11-01'],[2,'Ana','ana@example.com','Beloved','2026-11-08'],[3,'Ben','ben@example.com','Kindred','2026-11-03']],changed:{},seen:{}};}
function sheetTable(t,esc){
  var head=['loan_id','member_name','member_email','book_title','due_on'];
  return '<table class="dtab"><caption>loan_sheet</caption><tr>'+head.map(function(h){return '<th scope="col">'+esc(h)+'</th>';}).join('')+'</tr>'+
    t.rows.map(function(r){return '<tr>'+r.map(function(c,i){return '<td'+(i===2&&t.changed[r[0]]?' class="chg"':'')+'>'+esc(c)+'</td>';}).join('')+'</tr>';}).join('')+'</table>';}
var BASE={guests:[['id','primary key']],rooms:[['room_no','primary key']],bookings:[['booking_id','primary key'],['room_no','foreign key to rooms.room_no']]};
var COLS={name:'guest_name',email:'guest_email',type:'room_type',nights:'nights',gid:'guest_id'};
function preview(at,esc){
  var order=['guests','rooms','bookings'],cols={};
  order.forEach(function(t){cols[t]=BASE[t].map(function(c){return {c:c,fresh:false};});});
  Object.keys(COLS).forEach(function(k){var t=at[k];if(t&&cols[t]){cols[t].push({c:[COLS[k],k==='gid'&&t!=='guests'?'foreign key to guests.id':''],fresh:true});}});
  return order.map(function(t){
    return '<table class="dtab"><caption>'+t+'</caption><tr><th scope="col">column</th><th scope="col">key</th></tr>'+
      cols[t].map(function(x){return '<tr'+(x.fresh?' class="new"':'')+'><td'+(x.c[1]?' class="key"':'')+'>'+esc(x.c[0])+'</td><td>'+esc(x.c[1])+'</td></tr>';}).join('')+'</table>';}).join('');}
return {
predict:{correct:'b',why:{
  a:'Changing one cell leaves Ana\'s other loan row with the old email.',
  b:'Ana has two loans, and her email is copied into each loan row, so both copies must change.',
  c:'Only Ana\'s rows hold her email; Ben\'s row holds his own.',
  d:'A copied value never updates itself; each copy is separate.'}},
tasks:{
 2:{prompt:'Change:',plain:true,init:sheet,render:sheetTable,
  stmts:{
   one:{sql:"Ana's email in row 1 only",run:function(t){t.rows[0][2]='ana@new.example';t.changed={'1':1};var e=t.rows[0][2]!==t.rows[1][2];if(e){t.seen.bad=1;}
    return {ok:true,out:[['o','1 cell changed.'],e?['e','Row 1 says ana@new.example; row 2 says ana@example.com.']:['o','Both of Ana\'s rows match.']],note:e?'One member now has two different emails: an update anomaly.':'Both rows already held the new email.'};}},
   all:{sql:"Ana's email in every row where member_name is Ana",run:function(t){var n=0;t.changed={};t.rows.forEach(function(r){if(r[1]==='Ana'){if(r[2]!=='ana@new.example'){n++;}r[2]='ana@new.example';t.changed[r[0]]=1;}});
    return {ok:true,out:[['o',n+' cell'+(n===1?'':'s')+' changed.'],['o','Every copy of Ana\'s email now matches.']],note:'Changing every copy works, but only because you knew every copy existed.'};}},
   reset:{sql:'Put the sheet back',run:function(t){var s=t.seen,f=sheet();t.rows=f.rows;t.changed={};t.seen=s;return {ok:true,out:[['o','Sheet restored to the original emails.']],note:'The sheet is back to the start, so you can try the other change.'};}}},
  goals:function(t){var a=t.rows.filter(function(r){return r[1]==='Ana';});return {bad:!!t.seen.bad,good:a.every(function(r){return r[2]==='ana@new.example';})};}},
 3:{done:'Each problem comes from storing one fact in many rows, or several facts in one cell.',
  hint:'ask what went wrong: a change that missed a copy (update), something you could not add (insert), something lost (delete), or two values in one cell.',
  goals:{anoms:['u','i','d'],cell:['m']},
  items:{
   u:{label:'Changed in one row only',ok:'update',why:{update:'one fact in many rows had to change everywhere, and one copy was missed.',insert:'nothing new was added; an existing fact was changed in only one place.',delete:'nothing was removed; two copies now disagree.',multi:'each cell holds one email; the problem is the copies disagreeing.'}},
   i:{label:'Chen with no loan',ok:'insert',why:{update:'nothing that exists is changing; a new fact cannot be stored.',insert:'a member can only be stored inside a loan row, so a member without a loan cannot be added.',delete:'nothing is being removed.',multi:'no cell holds two values here.'}},
   d:{label:'Ben\'s email disappears',ok:'delete',why:{update:'nothing was edited; a row was removed.',insert:'nothing was added.',delete:'removing the loan also removed the only copy of Ben\'s email.',multi:'no cell holds two values here.'}},
   m:{label:'“Kindred, Beloved” in one cell',ok:'multi',why:{update:'the problem is how the cell is filled, not a missed change.',insert:'rows can be added; the cell itself holds two facts.',delete:'nothing was removed.',multi:'two titles in one cell hide two facts; each needs a row of its own.'}}}},
 4:{done:'Each fact now lives once: member facts in members, book facts in books, and each loan points at both by key.',
  hint:'ask “whose fact is this?”: a member\'s, a book\'s, or one loan\'s.',
  goals:{cols:['name','email','title','due'],link:['link']},
  items:{
   name:{label:'member_name',ok:'members',why:{members:'a name describes a member, so it is stored once in members.',books:'a name describes a member, not a book.',loans:'kept in loans, the name would repeat on every loan again.'}},
   email:{label:'member_email',ok:'members',why:{members:'one email per member, stored once, so changing it touches one cell.',books:'an email describes a member, not a book.',loans:'kept in loans, the email would repeat and drift again.'}},
   title:{label:'book_title',ok:'books',why:{members:'a title describes a book.',books:'a title is a fact about one book, stored once.',loans:'kept in loans, Kindred\'s title would repeat for every loan of it.'}},
   due:{label:'due_on',ok:'loans',why:{members:'a member has many loans with different due dates.',books:'a book is lent many times with different due dates.',loans:'a due date describes one loan, so it stays in loans.'}},
   link:{label:'Loan to member',ok:'fk',why:{copy:'copying the name and email brings back the repeated data.',fk:'the loan stores only the member\'s key; the details live once in members.',none:'without a link you could not tell whose loan it is.'}}}},
 5:{done:'Guest facts live once in <code>guests</code>, the room type once in <code>rooms</code>, and each booking keeps its <code>nights</code> and points at its guest with <code>guest_id</code>.',
  preview:preview,
  tableLabel:{guests:'guests',rooms:'rooms',bookings:'bookings'},
  goals:{guest:['name','email'],room:['type'],booking:['nights','gid']},
  items:{
   name:{label:'guest_name',ok:'guests',why:{guests:'a name describes a guest, so it is stored once in guests.',rooms:'a name describes a guest, not a room.',bookings:'kept in bookings, Mia\'s name would still repeat on every stay.'}},
   email:{label:'guest_email',ok:'guests',why:{guests:'one email per guest, stored once.',rooms:'an email describes a guest, not a room.',bookings:'kept in bookings, Mia\'s email would still repeat and could drift.'}},
   type:{label:'room_type',ok:'rooms',why:{guests:'a room type describes a room, not a guest.',rooms:'each room has one type, stored once in its row of rooms.',bookings:'kept in bookings, room 12\'s type would repeat for every stay in it.'}},
   nights:{label:'nights',ok:'bookings',why:{guests:'Mia stays a different number of nights each time.',rooms:'a room is booked for different lengths of stay.',bookings:'the number of nights describes one booking, so it stays there.'}},
   gid:{label:'guest_id, the link to a guest',ok:'bookings',why:{guests:'guests already has its own id; one column there could point at only one booking, but a guest has many.',rooms:'a room is not linked to one guest; each booking is.',bookings:'each booking has one guest and a guest has many bookings, so the foreign key sits on the many side.'}}}}}
};})();
