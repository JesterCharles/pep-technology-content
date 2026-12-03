var TOPIC={
acts:['context','layers','setup','compare'],
predict:{correct:'hibernate',
 why:{
 hibernate:'You declare the interface, Spring Data supplies the implementation, and Hibernate issues the SQL.',
 you:'Inherited methods such as <code>findAll</code> need no query from you.',
 h2:'A database only runs the SQL it is given.',
 none:'A relational database still runs SQL. You can see it in the log.'}},
mcq:{
 3:{correct:'jpa',why:{
  jpa:'The starter brings Spring Data, the JPA API and Hibernate. H2 is only needed when the app runs, so it takes <code>runtime</code> scope, and with no URL Boot builds the embedded database itself.',
  url:'A URL tells Boot exactly where to connect, so it would try PostgreSQL instead of building an embedded database.',
  jdbc:'The JDBC starter has no JPA, so there are no repositories to declare. A database alone does not give you Spring Data.',
  bare:'Without a database driver on the classpath and without a URL, startup fails with <code>Failed to configure a DataSource</code>.'}},
 4:{correct:'log',why:{
  log:'You write no SQL, but it still exists: Hibernate issues a <code>select count</code>, and you can read it in the log. What moves into the framework is the connection, statement and result-set code.',
  none:'JPA does not store objects directly. A relational database still runs SQL, and Hibernate sends it.',
  faster:'Fewer lines of code are not fewer or faster statements. A careless JPA call can even be slower than a tuned query.',
  h2:'Hibernate supports many relational databases and issues the SQL for each, so a repository is not tied to H2.'}}},
code:{
 /* Activity 2: three rows, one radio group each (r1..r3), restored from main. A wrong row says what to ask, never the layer. */
 2:{goals:['r1','r2','r3'],
  apply:function(x){
   var ans={r1:'spring',r2:'jakarta',r3:'hibernate'},
    ask={r1:'<strong>Generates an implementation of your repository interface</strong>: you write only the interface; which layer creates the implementation?',
     r2:'<strong>Defines <code>@Entity</code> and <code>EntityManager</code></strong>: these are names every provider must support; which layer is the specification?',
     r3:'<strong>Issues the SQL statements seen in the log</strong>: which layer translates entity operations into SQL?'},
    miss=[],none=0;
   Object.keys(ans).forEach(function(k){var v=x.val(k);if(!v){none++;}if(v===ans[k]){x.g[k]=1;}else{x.g[k]=0;miss.push(k);}});
   if(!miss.length){return 'Each statement sits with its layer.';}
   if(none){return 'Choose a layer for every statement first, then Check rows.'+(none<3?' Rows with a wrong or empty choice stay unticked.':'');}
   return 'Not yet. '+miss.map(function(k){return ask[k];}).join(' ');}}}
};
