var SQLCHK={
  show:function(v){return v===null?null:LESSON_EDITOR_SQL.show(v);},
  rows:function(res){return res.rows.map(function(r){return r.map(SQLCHK.show);});},
  selects:function(rep){return (rep.outcomes||[]).filter(function(o){return o.res;});},
  errors:function(rep){return (rep.outcomes||[]).filter(function(o){return o.error;});},
  of:function(rep,type,table){return (rep.outcomes||[]).filter(function(o){return o.type===type&&!o.error&&!o.limit&&(!table||o.st.table===table);});},
  col:function(res,name){return res.cols.indexOf(name);},
  key:function(r){return JSON.stringify(r);},
  sameList:function(a,b){return SQLCHK.key(a)===SQLCHK.key(b);},
  sameSet:function(a,b){return a.length===b.length&&SQLCHK.key(a.map(SQLCHK.key).sort())===SQLCHK.key(b.map(SQLCHK.key).sort());},
  pick:function(res,names){var idx=names.map(function(n){return res.cols.indexOf(n);});if(idx.some(function(i){return i<0;})){return null;}return SQLCHK.rows(res).map(function(r){return idx.map(function(i){return r[i];});});},
  table:function(rep,name){var t=rep.db&&rep.db[name];return t?t.rows.map(function(r){return r.map(SQLCHK.show);}):[];},
  orderCols:function(o){return (o.st.order||[]).map(function(k){return k.e&&k.e.col?k.e.col:null;});},
  nodes:function(n,pred,acc){acc=acc||[];if(n&&typeof n==='object'){if(!Array.isArray(n)&&pred(n)){acc.push(n);}Object.keys(n).forEach(function(k){SQLCHK.nodes(n[k],pred,acc);});}return acc;},
  calls:function(n,name){return SQLCHK.nodes(n,function(x){return x.op==='call'&&x.name===name;});},
  /* Plain-words reading of the first PostgreSQL ERROR in a run. The practice editor knows only the line on which the
     statement starts, so the message says so and points there. Returns '' when the run had no ERROR. */
  explain:function(rep){var o=SQLCHK.errors(rep)[0];if(!o){return '';}
    var m=String(o.error),x,say=function(t){return 'In the statement that starts on line '+o.line+', '+t;};
    var refs=(o.st&&o.st.from)||[],withCol=function(c){return refs.filter(function(f){var t=rep.db&&rep.db[f.name];return t&&t.def.cols.some(function(k){return k.name===c;});}).map(function(f){return f.alias||f.name;});};
    if((x=/^column reference "([^"]+)" is ambiguous/.exec(m))){var q=withCol(x[1]);return say('two of your tables both have a column named <code>'+x[1]+'</code>, so PostgreSQL cannot tell which one you mean. Put a table alias and a dot in front of it everywhere it appears'+(q.length?', for example <code>'+q[0]+'.'+x[1]+'</code>'+(q[1]?' or <code>'+q[1]+'.'+x[1]+'</code>':'')+', whichever table you mean':'')+'.');}
    if((x=/^missing FROM-clause entry for table "([^"]+)"/.exec(m))){return say('<code>'+x[1]+'.</code> names a table or alias that FROM and JOIN do not define. Use the alias you gave the table, or add the table to FROM.');}
    if((x=/^invalid reference to FROM-clause entry for table "([^"]+)"/.exec(m))){var dup=refs.filter(function(f){return f.name===x[1];}).length>1;return say(dup?'<code>'+x[1]+'</code> appears twice. When a table is joined to itself, give each copy its own alias, as in the example, and write that alias in front of each column.':'you gave <code>'+x[1]+'</code> an alias, so use the alias, not the table name, in front of its columns.');}
    if((x=/^column "([^"]+)" of relation "([^"]+)" does not exist/.exec(m))){return say('the table <code>'+x[2]+'</code> has no column <code>'+x[1]+'</code>. Check the column list against the sample table.');}
    if((x=/^column "([^"]+)" does not exist/.exec(m))||(x=/^column (\S+) does not exist/.exec(m))){return say('there is no column <code>'+x[1]+'</code> in the tables this statement reads. Check its spelling against the sample table, and check that its table is in FROM or a JOIN.');}
    if((x=/^relation "([^"]+)" does not exist/.exec(m))){return say('there is no table named <code>'+x[1]+'</code> here. Check the spelling against the sample tables.');}
    if(/must appear in the GROUP BY clause or be used in an aggregate function/.test(m)){return say('a selected column is neither in GROUP BY nor inside an aggregate such as COUNT. Add it to GROUP BY, put it inside an aggregate, or remove it from the SELECT list.');}
    if(/^aggregate functions are not allowed in WHERE/.test(m)){return say('WHERE runs before any group exists, so it cannot use COUNT, SUM or another aggregate. Move that condition into HAVING, after GROUP BY.');}
    if(/^aggregate functions are not allowed/.test(m)){return say('an aggregate such as COUNT or SUM sits in a clause that works one row at a time. Keep aggregates in the SELECT list, HAVING or ORDER BY.');}
    if(/^insert or update on table .* violates foreign key constraint/.test(m)){return say('a new row points at a row that does not exist yet. Insert the row it points at first, earlier in the file.');}
    if(/^update or delete on table .* violates foreign key constraint/.test(m)){return say('another table still has rows that point at the row you are removing. Remove or change those rows first.');}
    if(/^duplicate key value violates unique constraint/.test(m)){return say('a row with that key or unique value already exists. Use a value no other row has, or change the existing row with UPDATE.');}
    if((x=/^null value in column "([^"]+)"/.exec(m))){return say('the column <code>'+x[1]+'</code> must have a value. Name it in the column list and give it a value in every row.');}
    if(/^INSERT has more expressions than target columns/.test(m)){return say('a row has more values than the columns you named. Give exactly one value per named column, in the same order.');}
    if(/^INSERT has more target columns than expressions/.test(m)){return say('a row has fewer values than the columns you named. Give exactly one value per named column, in the same order.');}
    if(/^invalid input syntax for type/.test(m)){return say('a value cannot be read as the type it needs. Check that every value in one column, or in one COALESCE or CASE, is the same kind: all text or all numbers. Text goes in single quotes; numbers and NULL do not.');}
    if(/^operator does not exist/.test(m)){return say('PostgreSQL has no operator for the two kinds of value on either side, for example a number and text. Check that both sides are the same kind of value.');}
    return say('PostgreSQL would stop with the ERROR shown in Output. Read its first line, then compare that statement with the example in the reading column.');}
};

/* Render controller (context-first path page, SQL practice editors). Merges the approved pilot's runtime (guess that
   morphs Continue -> Check -> Continue, lesson-path rows that move with the activity, Topic complete panel, Quick
   reference modal) with the source page's editor-run rules: every Run starts from the starting rows, two runs that
   still miss settle the activity without revealing a statement, and a later passing run still completes it. */
