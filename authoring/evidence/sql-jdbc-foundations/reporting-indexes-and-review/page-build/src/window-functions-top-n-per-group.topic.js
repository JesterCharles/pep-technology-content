/* sql-practice@1 page data */
var SQL_TABLES={tables:[
{name:'scores',cols:[{name:'player',type:'text',notnull:true,pk:true},{name:'team',type:'text',notnull:true},{name:'points',type:'int',notnull:true}],
 keys:[{name:'scores_pkey',cols:['player']}],fks:[],
 rows:[['ana','red',30],['ben','red',25],['cy','red',25],['dee','red',10],['eli','blue',40],['fay','blue',35],['gus','blue',20]]}
]};
/* window-function helpers shared by both editor checks */
var WIN={
 /* the queries an outer query reads: WITH steps and subqueries in FROM */
 steps:function(o,H){return (o.st.with||[]).map(function(c){return c.q;}).concat(H.nodes(o.st.from,function(x){return !!x.sub;}).map(function(f){return f.sub;}));},
 /* window calls by name inside the steps */
 inSteps:function(o,H,names){return WIN.steps(o,H).some(function(q){return H.nodes(q,function(x){return !!x.over&&(!names||names.indexOf(x.name)>=0);}).length>0;});},
 /* a WHERE on a window column's name, in the outer query or in a later step that computes no window itself */
 filtered:function(o,H){var qs=[o.st].concat(WIN.steps(o,H)),win=function(n){return H.nodes(n,function(x){return !!x.over;}).length>0;},al=[];
  qs.forEach(function(q){(q.items||[]).forEach(function(i){if(i.alias&&win(i.e)){al.push(i.alias);}});});
  (o.st.with||[]).forEach(function(c){if(c.cols){(c.q.items||[]).forEach(function(i,ix){if(c.cols[ix]&&win(i.e)){al.push(c.cols[ix]);}});}});
  return qs.some(function(q){return q.where&&!win(q.items||[])&&H.nodes(q.where,function(x){return !!x.col&&al.indexOf(x.col)>=0;}).length>0;});},
 /* window calls in the outer query's own select list */
 outer:function(o,H){return H.nodes(o.st.items,function(x){return !!x.over;}).length>0;},
 /* notes for the two ERRORs this topic is about; anything else goes to the shared explainer */
 note:function(rep,H){var o=H.errors(rep)[0];if(!o){return '';}var m=String(o.error),say=function(t){return 'In the statement that starts on line '+o.line+', '+t;},c;
  if(/^window functions are not allowed in WHERE/.test(m)){return say('a window function sits in <code>WHERE</code>. PostgreSQL computes window functions after <code>WHERE</code>, so number the rows in a step first, then filter that number in an outer query.');}
  if((c=/^column "([^"]+)" does not exist/.exec(m))&&o.st&&(o.st.items||[]).some(function(i){return i.alias===c[1];})){return say('the <code>WHERE</code> uses <code>'+c[1]+'</code>, but a column alias does not exist yet in the <code>WHERE</code> of the query that defines it. Number the rows in a step, then filter on the alias in an outer query.');}
  return H.explain(rep);}};
var TOPIC={
predict:{correct:'b',
 why:{a:'That is what <code>GROUP BY team</code> would do. A window function keeps every input row.',
  b:'<code>OVER</code> turns <code>MAX</code> into a window function: every input row stays, and each row gets the maximum of its own partition.',
  c:'Without <code>PARTITION BY</code> that would be true; with it, each team has its own maximum.',
  d:'That error comes from a plain <code>MAX(points)</code> without <code>OVER</code>. With <code>OVER</code>, the other columns need no <code>GROUP BY</code>.'}},
tasks:{
 2:{done:'Ties share a place with <code>RANK</code> and <code>DENSE_RANK</code>; only <code>RANK</code> then skips. <code>ROW_NUMBER</code> never shares.',
  hint:'for a tie, ask whether the function shares one number, and if so, whether the next number counts the rows before it or the distinct scores before it.',
  goals:{tie:['cyr','cyd'],after:['deer','deed','deen']},
  items:{
   cyr:{label:'RANK() for cy',ok:'n2',why:{n2:'cy ties with ben on 25, so both share rank 2.',n3:'Tied rows share one rank; cy is not ranked after ben.',n4:'4 is dee\'s rank, after the tie.'}},
   cyd:{label:'DENSE_RANK() for cy',ok:'n2',why:{n2:'cy and ben share dense rank 2.',n3:'Tied rows share a dense rank too.',n4:'Dense ranks never skip, and cy is in the second distinct score.'}},
   deer:{label:'RANK() for dee',ok:'n4',why:{n4:'Three rows come before dee, so <code>RANK</code> skips 3 and gives 4.',n2:'Only ben and cy share 2.',n3:'<code>RANK</code> leaves a gap after a tie; 3 is the dense rank.'}},
   deed:{label:'DENSE_RANK() for dee',ok:'n3',why:{n3:'Two distinct scores, 30 and 25, come before dee, so the dense rank is 3.',n2:'dee has a lower score than the tie, so a new rank starts.',n4:'<code>DENSE_RANK</code> does not leave a gap.'}},
   deen:{label:'ROW_NUMBER() for dee',ok:'n4',why:{n4:'<code>ROW_NUMBER</code> gives each row its own number, so dee is fourth whichever way ben and cy are ordered.',n2:'Only one row can be number 2.',n3:'ben and cy take 2 and 3 between them.'}}}}},
mcq:{
 3:{A:{correct:'c',
   why:{a:'Window functions run after <code>WHERE</code>: <code>ERROR: window functions are not allowed in WHERE</code>.',
    b:'<code>rn</code> is defined in the same <code>SELECT</code> that the <code>WHERE</code> filters: <code>ERROR: column "rn" does not exist</code>.',
    c:'The <code>WITH</code> step numbers each team\'s rows; the main query keeps numbers 1 and 2: eli and fay, then ana and either ben or cy.',
    d:'<code>LIMIT 2</code> keeps two rows in total, eli and fay, not two per team.'},
   hint:'Filter in an outer query.'},
  B:{correct:'a',
   why:{a:'A subquery in <code>FROM</code> computes <code>rn</code>, and the outer query keeps number 1 of each team.',
    b:'<code>rn</code> does not exist yet in the <code>WHERE</code> of the query that defines it.',
    c:'Without <code>PARTITION BY team</code> the numbering runs across all seven rows, so only eli is number 1.',
    d:'<code>LIMIT 1</code> returns one row in total, eli.'}}}},
sql:{
4:{file:'keep-ties.sql',goals:['shared','three'],explain:false,
  starter:'-- scores(player, team, points): red ana 30, ben 25, cy 25, dee 10; blue eli 40, fay 35, gus 20\n-- TODO: Number team red\'s rows, highest points first, so that players who tie share a number.\n-- TODO: Keep the top two places in an outer query, ties included.\nSELECT player, points\nFROM scores\nWHERE team = \'red\';\n',
  starterNote:'That is still the starting query: it lists every red player. Number the rows and keep the top two places as the TODOs ask, then press <em>Run</em>.',
  fallback:'For team red, number the rows highest points first with a function that gives tied players the same number, in a step, then keep the top two places in the outer query so that no tied player is left out.',
  check:function(rep,H){var done={},notes=[],near=false,all=H.selects(rep),o=all[all.length-1],err=H.errors(rep)[0];
    if(err){notes.push(WIN.note(rep,H));}
    if(!o){if(!err){notes.push('No result yet. Write the query, then press <em>Run</em>.');}return {done:done,notes:notes,near:false};}
    var shares=WIN.inSteps(o,H,['rank','dense_rank']),numbers=WIN.inSteps(o,H,['row_number']),filtered=WIN.filtered(o,H);
    if(shares&&filtered){done.shared=true;}
    else if(numbers&&!shares){notes.push('<code>ROW_NUMBER</code> gives ben and cy different numbers even though they tie, so one of them is left out. Use a numbering that gives tied rows the same number.');}
    else if(shares){notes.push('The numbering is in a step, but no outer query filters that number yet. Add a <code>WHERE</code> on it in a query that reads that step.');}
    else if(WIN.outer(o,H)){notes.push('The numbers are computed in the same query that returns the rows, so nothing can filter them yet. Make the numbering query a step, then filter the number in an outer query.');}
    else{notes.push('This query does not number the rows in a step. Number team red\'s rows with a window function that shares a place on ties, in a <code>WITH</code> step or a subquery in <code>FROM</code>, then filter that number in the outer query.');}
    var rows=H.pick(o.res,['player']);
    if(!rows){notes.push('The result needs a <code>player</code> column.');return {done:done,notes:notes,near:false};}
    var names=rows.map(function(r){return r[0];});
    if(H.sameSet(rows,[['ana'],['ben'],['cy']])){if(done.shared){done.three=true;}}
    else if(names.some(function(p){return ['eli','fay','gus'].indexOf(p)>=0;})){notes.push('The result includes blue players. The coach asked for team red only.');}
    else if(names.length===2&&names.indexOf('ana')>=0){if(!numbers||shares){notes.push('Only two red players come back, so one of the tied players is left out. Keep every player whose place is 1 or 2.');}}
    else if(names.indexOf('dee')>=0&&names.length>1){notes.push('dee is in the result, but dee is fourth by points, behind the tie on 25. Keep only the top two places, and check that the numbering orders the highest points first.');}
    else{notes.push('The result has '+rows.length+' row'+(rows.length===1?'':'s')+(rows.length?': '+names.join(', '):'')+'. The top two places of team red, ties included, are the highest score and everyone who shares the next one.');}
    if(done.shared!==done.three){near=notes.length===1;}
    return {done:done,notes:notes,near:near};}}}};
/* /sql-practice page data */
