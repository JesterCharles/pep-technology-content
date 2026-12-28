/* A3 is a state finder (M2-E1): model and goal are main's PEP_CONFIG functions. A2 and A4 are workflow editors. */
var TOPIC={
acts:['warmup','file','logs','publish'],
init:function(){return {g:{}};},
goals:{2:['perm','secret'],3:['tried','state'],4:['perm','token','leak']},
predict:{correct:'u',why:{
 s:'GitHub attempts to redact registered values. It cannot recognise every transformation.',
 u:'Redaction looks for matching values, so a transformed value can get through.',
 x:'Runners do not block ordinary commands.',
 f:'Steps can use secrets. That is what they are for.'}},
choice:{3:{nudge:'This run does not both print a derived value and hide it. Check both controls.',
 settled:'The state to find is a push to this repository with the add-mask behaviour.',
 groups:[
  {name:'a3-trig',label:'Triggered by',want:'same',why:{same:'A push to this repository gets its secrets, so what the step does with them matters.',fork:'A fork run gets no repository secrets, so there is no derived value to hide.'}},
  {name:'a3-beh',label:'Step behaviour',want:'mask',why:{none:'Nothing is printed, so nothing needs hiding, and no derived value is shown.',plain:'Redaction catches this exact match, but the step still tried to print the secret.',b64:'A transformed value can slip past redaction and leak.',mask:'The derived value was registered first, so the log hides it.'}}],
 ticks:function(s,t){t.tg=t.tg||{};t.bh=t.bh||{};t.tg[s.trig]=1;t.bh[s.beh]=1;return {tried:!!(t.tg.same&&t.tg.fork&&t.bh.none&&t.bh.plain&&t.bh.b64&&t.bh.mask)};},
 model:function(s){
  if(s.trig==='fork'){return '<pre>secrets.REGISTRY_PASSWORD: (empty)\nGITHUB_TOKEN: provided</pre><p><strong>No repository secrets reach this run.</strong> Only GITHUB_TOKEN is provided, so a stranger\u2019s pull request cannot read your credentials. A step that needs the secret has nothing to use.</p>';}
  var o={none:['(no secret in the log)','Best: nothing to redact.'],
   plain:['***','Redaction caught this exact match, but the workflow still tried to leak it. Do not rely on this.'],
   b64:['[encoded value shown here, not redacted]','Leaked. Delete the log and rotate the secret. The value is hidden on this page because a real one must never be displayed.'],
   mask:['***','The derived value was registered first, so the log hides it.']}[s.beh];
  return '<pre>'+o[0]+'</pre><p><strong>'+o[1]+'</strong></p>';},
 goal:function(s){return s.trig==='same'&&s.beh==='mask';}}},
editors:{2:{file:'.github/workflows/publish.yml',starter:"name: publish\non:\n  push:\n    branches: [main]\n# TODO: let the token only read the repository contents\njobs:\n  sign-in:\n    runs-on: ubuntu-latest\n    steps:\n      - name: Sign in to the registry\n        env:\n          # TODO: read this from the repository secret\n          REGISTRY_PASSWORD: literal-pw\n        run: printenv REGISTRY_PASSWORD | docker login registry.example.com -u ci --password-stdin\n",check:secCheck2,ticks:secTicks},
 4:{file:'.github/workflows/publish.yml',starter:"name: publish\non:\n  push:\n    branches: [main]\njobs:\n  publish:\n    runs-on: ubuntu-latest\n    # TODO: grant only what this job uses\n    permissions: write-all\n    steps:\n      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1\n      - name: Push the image to GHCR\n        env:\n          # TODO: sign in with this run's own token\n          GHCR_TOKEN: ${{ secrets.GHCR_PAT }}\n        # TODO: one of these lines leaks part of the token\n        run: |\n          echo \"token ends ${GHCR_TOKEN: -6}\"\n          printenv GHCR_TOKEN | docker login ghcr.io -u ci --password-stdin\n          docker build -t ghcr.io/acme/shop-api:1.4.2 .\n          docker push ghcr.io/acme/shop-api:1.4.2\n",check:secCheck4,ticks:secTicks}}
};
