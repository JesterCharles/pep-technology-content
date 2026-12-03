/* Activity 2 is a state finder (M2-E1): model and goal are main's PEP_CONFIG functions, verbatim.
   Activities 3 and 4 are choice checks: one retry, then every option's reason. */
var TOPIC={
acts:['warmup','gateway','discovery','compose'],
init:function(){return {g:{}};},
goals:{2:['settings','state'],3:['rows','right'],4:['picked']},
predict:{correct:'d',why:{
 a:'HTTP goes to the address it is given.',
 b:'The clients still hold the old addresses.',
 c:'Dockerfiles build images; they do not tell clients where to go.',
 d:'Clients that know addresses change when the layout does.'}},
choice:{
 2:{nudge:'This trace does not show that rejection. Check both controls.',
  settled:'The state to find is the gateway on with a request that has no token. The gateway ran the check once, and no service had to; every outside request now depends on this one component.',
  groups:[
   {name:'a2-gw',label:'Gateway',want:'on',why:{off:'Without a gateway, each public service repeats the check itself, so a service is still called.',on:'The gateway can run the shared check at the entry point, before any service.'}},
   {name:'a2-sit',label:'Situation',want:'anon',why:{route:'A valid request shows routing, not a rejection.',moved:'A moved service shows a route change, not a rejection.',anon:'A request with no token is the one a shared check can reject.'}}],
  ticks:function(s,t){t.gw=t.gw||{};t.gw[s.gw]=1;return {settings:!!(t.gw.off&&t.gw.on)};},
  model:function (s) {
        var t = {
          'off/route': ['client -> orders', 'The client must know the orders address.'],
          'off/moved': ['client -> old reports address: fails', 'Every client must be updated with the new address.'],
          'off/anon': ['client -> reports -> reports rejects with 401', 'Every public service must repeat the authentication check.'],
          'on/route': ['client -> gateway -> orders', 'The client knows one address. The gateway routes by path.'],
          'on/moved': ['client -> gateway -> new reports address', 'You change the route in the gateway, and clients change nothing.'],
          'on/anon': ['client -> gateway: rejected with 401', 'No service was called. The shared check ran once, at the entry point.'],
        }[s.gw + '/' + s.sit];
        return '<pre>' + t[0].replace(/>/g, '&gt;') + '<\/pre><p>' + t[1] + '<\/p>';
      },
  goal:function (s) { return s.gw === 'on' && s.sit === 'anon'; }},
 3:{goal:['rows','right'],retry:'For each row, ask who does the lookup.',
  settled:'The difference is who does the lookup.',
  ticks:function(s){return {rows:!!(s.r1&&s.r2&&s.r3)};},
  groups:[
   {name:'a3-r1',label:'Caller fetches from the registry and picks',want:'client',why:{client:'The caller does the lookup and the choice.',server:'No router is involved here: the caller itself asks the registry.'}},
   {name:'a3-r2',label:'Caller sends to a load balancer',want:'server',why:{server:'The router looks it up.',client:'The caller never asks the registry; the load balancer does.'}},
   {name:'a3-r3',label:'Proxy on each machine',want:'server',why:{server:'The proxy finds it.',client:'The caller does no lookup; the proxy forwards the call.'}}]},
 4:{goal:['picked'],retry:'Think about which calls the gateway carries.',
  groups:[{name:'a4-choice',label:'What still works',want:'b',why:{
   a:'Only outside requests enter through the gateway; calls between services do not.',
   b:'Outside traffic stops at the gateway; inside, the Compose name still works.',
   c:'Clients know only the gateway address, so they have no other address to use.',
   d:'A registry tracks service addresses; it does not stand in for the gateway.'}}]}}
};
