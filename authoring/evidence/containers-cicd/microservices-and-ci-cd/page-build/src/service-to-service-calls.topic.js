/* A3 is a state finder (M2-E1): model and goal are main's PEP_CONFIG functions. Client is a preview-only control (M2-E4):
   it feeds the preview and never counts. A4 is a choice check; A2 and A5 are file editors. */
var TOPIC={
acts:['warmup','call','settings','status','fix'],
init:function(){return {g:{}};},
goals:{2:['lim','tok'],3:['tried','state'],4:['rows','right'],5:['wait','status']},
predict:{correct:'c',why:{
 a:'Five seconds is the HTTPX default, but this code turned the limit off.',
 b:'No error has happened, and nothing sends a 502 for you.',
 c:'With <code>timeout=None</code> nothing ends the wait.',
 d:'The call has not finished, so the handler has nothing to return.'}},
choice:{
 3:{nudge:'This state does not end a hung call within 3 seconds. Check Downstream and Setting.',
  settled:'The state to find has the downstream service hanging and the explicit limits set, on either client.',
  groups:[
   {name:'a3-set',label:'Setting',want:'explicit',why:{default:'Nothing set means a default you did not choose: HTTPX gives up after 5 s, a JDK-backed RestClient never gives up reading.',off:'Turned off means no limit on either client.',explicit:'Explicit limits end the wait in about 3 s on either client.'}},
   {name:'a3-down',label:'Downstream',want:'hang',why:{ok:'A healthy service returns quickly, so no limit is tested.',hang:'Only a service that connects, then hangs, tests the read limit.',refused:'A refused connection fails quickly: nothing waits.'}}],
  ticks:function(s,t){t.sv=t.sv||{};t.sv[s.set]=1;return {tried:!!(t.sv['default']&&t.sv.off&&t.sv.explicit)};},
  model:function(s){
   var label=s.client==='httpx'?{'default':'httpx.AsyncClient()',off:'timeout=None',explicit:'explicit connect and read limits'}[s.set]:{'default':'no timeouts on the factory',off:'no timeouts on the factory (same as nothing set)',explicit:'connectTimeout 2 s, setReadTimeout 3 s'}[s.set];
   var out;
   if(s.down==='ok'){out=['Returns 200 quickly.','A timeout changes nothing while the service is healthy, which is why this bug hides until an outage.'];}
   else if(s.down==='refused'){out=['Fails quickly with a connection error.','Nothing is listening, so there is nothing to wait for. Your code must still turn this into a clear response.'];}
   else if(s.set==='explicit'){out=['Stops after about 3 s with a timeout error.','Your handler can now catch it and answer with a clear error.'];}
   else if(s.client==='httpx'&&s.set==='default'){out=['Stops after about 5 s with a timeout error.','The HTTPX default protects you, but the limit was never chosen for this call.'];}
   else{out=['Keeps waiting, with no limit.','The request stays open for as long as the downstream service hangs.'];}
   return '<pre>'+label+'</pre><p><strong>'+out[0]+'</strong></p><p>'+out[1]+'</p>';},
  goal:function(s){return s.set==='explicit'&&s.down==='hang';}},
 4:{goal:['rows','right'],retry:'For each row, ask what actually happened to the call.',
  settled:'Each status tells the caller what actually happened.',
  ticks:function(s){return {rows:!!(s.r1&&s.r2&&s.r3)};},
  groups:[
   {name:'a4-r1',label:'The read timeout of 3 seconds expired.',want:'504',why:{'502':'A reply never arrived, so there was no invalid reply to report.','503':'That is a refusal to take work now; here no timely response arrived.','504':'No timely response arrived.'}},
   {name:'a4-r2',label:'<code>api</code> replied with a body your code cannot parse.',want:'502',why:{'502':'An invalid response came back.','503':'The service replied; it was not refusing work.','504':'A reply did arrive; it was not late.'}},
   {name:'a4-r3',label:'You stopped calling <code>api</code> for 30 seconds after repeated failures.',want:'503',why:{'502':'No invalid reply came back: you did not call.','503':'You are refusing work for now.','504':'Nothing timed out; you chose not to call.'}}]}},
editors:{2:{file:'main.py',starter:"@app.get(\"/reports/{report_id}/owner\")\nasync def owner(report_id: int, authorization: str = Header()):\n    # TODO: give the client a 2 s connect and 3 s read limit\n    async with httpx.AsyncClient() as client:\n        # TODO: send the caller's token to api\n        resp = await client.get(f\"{API_URL}/users/me\")\n    return resp.json()\n",check:s2Check,ticks:s2Ticks},
 5:{file:'main.py',starter:"@app.get(\"/reports/{report_id}/totals\")\nasync def totals(report_id: int, authorization: str = Header()):\n    headers = {\"Authorization\": authorization}\n    # TODO: make the wait on api end\n    async with httpx.AsyncClient(timeout=None) as client:\n        # TODO: answer a timeout with a clear status\n        resp = await client.get(f\"{API_URL}/reports/{report_id}/totals\", headers=headers)\n    resp.raise_for_status()\n    return resp.json()\n",check:s5Check,ticks:s2Ticks}}
};
