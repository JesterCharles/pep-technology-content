/* Activity 2 (rows) and 4 (state finder) are choice checks: one retry, then every option's reason. Activities 3 and 5 are
   hands-on editors: they never settle, and only a passing run completes them. A4's model and goal are main's functions. */
function ghTicks(text,r){return r.ticks||{};}
var TOPIC={
acts:['warmup','rows','build','explore','fix'],
init:function(){return {g:{}};},
goals:{2:['rows','right'],3:['needs','repo','image'],4:['events','state'],5:['repo','push']},
predict:{correct:'a',why:{
 a:'Jobs run in parallel unless one names another with <code>needs</code>, so a failing <code>test</code> cannot stop <code>build</code>.',
 b:'The order of jobs in the file sets no dependency.',
 c:'A failure only affects the jobs that depend on it through <code>needs</code>.',
 d:'A job does not wait for anyone to fix a test; with no dependency it just starts.'}},
choice:{
 2:{goal:['rows','right'],retry:'For each line, ask what it does: starts the workflow, groups steps, picks a machine, or runs one thing.',
  ticks:function(s){return {rows:!!(s.r1&&s.r2&&s.r3&&s.r4)};},
  groups:[
   {name:'a2-r1',label:'<code>on: [push, pull_request]</code>',want:'trigger',why:{trigger:'<code>on</code> lists the events that start the workflow.',job:'A job is a key under <code>jobs</code>; <code>on</code> sits outside them.',runner:'The runner is chosen by <code>runs-on</code>, inside a job.',step:'Steps are the entries under a job\'s <code>steps</code>.'}},
   {name:'a2-r2',label:'<code>test:</code> under <code>jobs</code>',want:'job',why:{trigger:'Triggers are listed under <code>on</code>, not under <code>jobs</code>.',job:'Each key under <code>jobs</code> defines one job.',runner:'A job holds a <code>runs-on</code> line; the key itself is the job.',step:'Steps are the list under a job\'s <code>steps</code>, not the job.'}},
   {name:'a2-r3',label:'<code>runs-on: ubuntu-latest</code>',want:'runner',why:{trigger:'Triggers are listed under <code>on</code>.',job:'It sits inside a job and does not define one.',runner:'<code>runs-on</code> chooses the machine the job runs on.',step:'A step runs a command or an action; this line only picks the machine.'}},
   {name:'a2-r4',label:'<code>- run: ./mvnw test</code>',want:'step',why:{trigger:'Triggers are listed under <code>on</code>.',job:'A job groups several steps; this is one entry in the list.',runner:'The machine is set by <code>runs-on</code>, not by a command.',step:'An entry under <code>steps</code> is one step; this one runs a command.'}}]},
 4:{nudge:'This push input either publishes pull requests or never publishes main. Check both events.',
  settled:'The setting to find is the expression: a pull request builds without pushing, and main pushes. Only main publishes, because <code>on: push</code> lists only main.',
  groups:[
   {name:'a4-event',label:'Event',want:'main',why:{pr:'A pull request should build the image but not publish it.',main:'After review and merge, a push to main should publish the image.'}},
   {name:'a4-push',label:'Push input',want:'expr',why:{'true':'<code>push: true</code> publishes on every event, including pull requests.',false:'<code>push: false</code> publishes on no event, so main never pushes.',expr:'The expression publishes on a push to main and only builds on a pull request.'}}],
  ticks:function(s,t){t.ev=t.ev||{};t.ev[s.event]=1;return {events:!!(t.ev.pr&&t.ev.main)};},
  model:function (s) {
        var pushes = s.push === 'true' || (s.push === 'expr' && s.event === 'main');
        var note = s.push === 'true' ? (s.event === 'pr' ? 'Unreviewed code would be published.' : 'The same value also pushes on pull requests.') : s.push === 'false' ? (s.event === 'main' ? 'Nothing is ever published.' : 'Safe, but nothing is ever published.') : (s.event === 'pr' ? 'It proves the image builds and publishes nothing.' : 'After review and merge, the image is published.');
        return '<p><strong>Image built: yes. Image pushed: ' + (pushes ? 'yes' : 'no') + '.<\/strong><\/p><p>' + note + '<\/p>';
      },
  goal:function (s) { return s.push === 'expr'; }}},
editors:{
 3:{file:'.github/workflows/ci.yml',starter:"on: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1\n      - run: ./mvnw test\n  build:\n    runs-on: ubuntu-latest\n    # TODO: run this job only after test succeeds\n    steps:\n      # TODO: get the repository onto the runner first\n      - uses: docker/build-push-action@c3c9e263c25d99ce0380d002d59b67737d91b0dc # v7.4.0\n        with:\n          # TODO: build the repository files without publishing\n",check:ghBuild,ticks:ghTicks},
 5:{file:'.github/workflows/images.yml',starter:"on:\n  push:\n    branches: [main]\n  pull_request:\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      # TODO: the build cannot see the repository\n      - uses: docker/build-push-action@c3c9e263c25d99ce0380d002d59b67737d91b0dc # v7.4.0\n        with:\n          context: .\n          # TODO: publish only from main\n          push: true\n      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1\n",check:ghImages,ticks:ghTicks}}
};
