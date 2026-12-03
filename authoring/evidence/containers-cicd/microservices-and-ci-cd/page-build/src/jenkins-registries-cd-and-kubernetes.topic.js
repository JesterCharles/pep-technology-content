/* Activities 2 and 3 are choice checks: one retry, then every option's reason. A3's model and goal are main's functions.
   Activity 4 is a hands-on editor: it never settles, and only a passing run completes it. */
function jkTicks(text,r){return r.ticks||{};}
var TOPIC={
acts:['warmup','rows','explore','review','fix'],
init:function(){return {g:{}};},
goals:{2:['rows','right'],3:['push','state'],4:['picked'],5:['replicas','image']},
predict:{correct:'d',why:{
 a:'A tag is a name pointing at an image, and a push can move it.',
 b:'Images are not merged by a tag.',
 c:'A tag points at one image at a time, so it cannot exist twice.',
 d:'The tag now points at the new image. To pull an exact image every time, use its digest (a fingerprint of that exact image).'}},
choice:{
 2:{goal:['rows','right'],retry:'For each line, ask whether it says where the work runs, groups steps, or runs one command.',
  ticks:function(s){return {rows:!!(s.r1&&s.r2&&s.r3)};},
  groups:[
   {name:'a2-r1',label:'<code>agent any</code>',want:'runs',why:{runs:'Both say where the work runs.',job:'A job is a named group of steps; <code>agent</code> only says where they run.',run:'A <code>run</code> step executes a command; <code>agent</code> runs nothing itself.'}},
   {name:'a2-r2',label:'<code>stage(\'Test\')</code>',want:'job',why:{runs:'<code>runs-on</code> picks a machine; a stage names a group of steps.',job:'A named group of steps. The ordering default still differs.',run:'A step runs one command; a stage holds steps.'}},
   {name:'a2-r3',label:'<code>sh \'./mvnw test\'</code>',want:'run',why:{runs:'<code>sh</code> runs a command; it does not choose a machine.',job:'A job groups steps; <code>sh</code> is a single step.',run:'Both execute one shell command.'}}]},
 3:{nudge:'This state does not show an approved rollout. Check both controls.',
  settled:'The state to find is updating the Deployment under continuous delivery. A registry stores, a Deployment rolls out, and a Service gives stable access.',
  ticks:function(s,t){t.a=t.a||{};t.a[s.act]=1;return {push:!!t.a.push};},
  groups:[
   {name:'a3-act',label:'Action',want:'update',why:{push:'A push stores an image; it changes nothing in the cluster.',update:'Changing the Deployment is what rolls new Pods out.',crash:'A crashed Pod is replaced to restore the desired state; no release is involved.'}},
   {name:'a3-proc',label:'Process',want:'cdel',why:{cdel:'A person approves before production, which is the state to find.',cdep:'Production updates with no approval, so a person does not decide.'}}],
  model:function (s) {
        var g = s.proc === 'cdel' ? 'A person approves before production.' : 'Production updates automatically once checks pass.';
        if (s.act === 'push') return '<p><strong>The registry has the new tag. The cluster still runs the old image.<\/strong><\/p><p>A push stores an image; it deploys nothing. Something must change the Deployment. ' + g + '<\/p>';
        if (s.act === 'crash') return '<p><strong>Actual state falls below desired, so Kubernetes replaces the Pod.<\/strong><\/p><p>The Service keeps sending traffic to the Pods that are ready. No release is involved.<\/p>';
        return '<p><strong>The Deployment rolls out new Pods and retires old ones at a controlled rate.<\/strong><\/p><p>The Service name does not change, so callers need no update. ' + g + '<\/p>';
      },
  goal:function (s) { return s.act === 'update' && s.proc === 'cdel'; }},
 4:{goal:['picked'],retry:'Ask who decides when a change reaches production.',
  groups:[{name:'a4-choice',label:'This pipeline',want:'c',why:{
   a:'The term is about production. Production here waits for a person.',
   b:'A manual production approval is exactly how continuous delivery works.',
   c:'Every change is ready to release, and a person decides when.',
   d:'A Service gives Pods a stable way to be reached. It does not release anything.'}}]}},
editors:{
 5:{file:'deployment.yaml',starter:"spec:\n  # TODO: run as many copies as the release asks\n  replicas: 1\n  template:\n    spec:\n      containers:\n        - name: orders\n          # TODO: run the approved image\n          image: acme/orders:1.9.0\n",check:jkCheck,ticks:jkTicks}}
};
