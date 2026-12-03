/* Activity 3 is a state finder (M2-E1): model and goal are main's PEP_CONFIG functions, verbatim except the
   shared + mixed line, which no longer claims one database cannot hold two store types. Activities 2 and 4 are choice checks:
   one retry, then every option's reason. */
var TOPIC={
acts:['warmup','match','compare','review'],
init:function(){return {g:{}};},
goals:{2:['rows','right'],3:['setups','state'],4:['picked']},
predict:{correct:'a',why:{
 a:'Every access is a lookup by key, with no joins or field queries.',
 b:'It would work, but nothing here uses joins or constraints.',
 c:'It would work, but you never query inside the value.',
 d:'It handles neither concurrency nor expiry.'}},
choice:{
 2:{goal:['rows','right'],retry:'For each row, ask how the data is read and written.',
  settled:'The access pattern, not the fashion, picked the store.',
  ticks:function(s){return {rows:!!(s.r1&&s.r2&&s.r3)};},
  groups:[
   {name:'a2-r1',label:'Orders saved together, joined by finance',want:'rel',why:{rel:'All-or-nothing writes and joins are relational strengths.',doc:'Document stores often have a narrower transaction scope, and finance wants joins.',kv:'One key, one value: no joins and no multi-row writes.'}},
   {name:'a2-r2',label:'Product catalog with varying fields',want:'doc',why:{doc:'Flexible documents with field queries fit a document store.',rel:'A table declares its columns up front, so fields that differ per category fit it poorly.',kv:'Key-value mostly reads by key, so it cannot filter by those fields.'}},
   {name:'a2-r3',label:'Login rate counter',want:'kv',why:{kv:'One key, one value, very low latency.',rel:'It would work, but nothing here needs rich SQL or joins.',doc:'Nothing searches by field here; the counter is read by one key.'}}]},
 3:{nudge:'This state does not give each service the store that fits it. Check all three controls.',
  settled:'The state to find is database per service, with orders relational and catalog on a document store. Private databases are what make it possible for two services to choose different store types.',
  groups:[
   {name:'a3-setup',label:'Database setup',want:'own',why:{shared:'One shared database means one engine for both services.',own:'Each service owns its database, so each can choose its own store.'}},
   {name:'a3-orders',label:'Orders store',want:'rel',why:{rel:'Orders need transactions and joins, which relational suits.',doc:'A document store makes multi-row, all-or-nothing writes harder.'}},
   {name:'a3-catalog',label:'Catalog store',want:'doc',why:{doc:'Varying product fields suit a document store.',rel:'Relational works, but every new product field means a schema change.'}}],
  ticks:function(s,t){t.su=t.su||{};t.su[s.setup]=1;return {setups:!!(t.su.shared&&t.su.own)};},
  model:function (s) {
        if (s.setup === 'shared' && s.orders !== s.catalog) return '<p><strong>Not possible.<\/strong> One shared database means one engine for both services.<\/p>';
        if (s.setup === 'shared') return '<p><strong>Works, with coupling.<\/strong> Both services share one store type and one schema, so changes must be coordinated.<\/p>';
        var m = 'orders: ' + (s.orders === 'rel' ? 'relational suits its transactions and joins.' : 'a document store makes multi-row, all-or-nothing writes harder.');
        var c = 'catalog: ' + (s.catalog === 'doc' ? 'a document store suits its varying fields.' : 'relational works, but every new product field means a schema change.');
        return '<p><strong>Each service chooses alone.<\/strong><\/p><p>' + m + '<\/p><p>' + c + '<\/p>';
      },
  goal:function (s) { return s.setup === 'own' && s.orders === 'rel' && s.catalog === 'doc'; }},
 4:{goal:['picked'],retry:'Check each reason against how the reports pages use the data.',
  groups:[{name:'a4-choice',label:'Best choice',want:'c',why:{
   a:'The reason ignores the access pattern entirely.',
   b:'Most key-value stores cannot filter by fields, and these pages do.',
   c:'Records nest and vary and pages filter by field, so a document store fits; every reason comes from how the data is used.',
   d:'That breaks database per service.'}}]}}
};
