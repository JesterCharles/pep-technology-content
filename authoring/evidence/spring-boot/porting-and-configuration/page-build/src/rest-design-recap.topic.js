var TOPIC={
acts:['context','routes','retry','errors'],
predict:{correct:'gone',
 why:{
 gone:'Tools treat GET as safe and follow GET links freely, while the server runs whatever the handler does. That is why a delete belongs on <code>DELETE /playlists/{id}</code>.',
 none:'What the client means to do does not matter: the handler runs for every GET it receives, whoever sends it.',
 m405:'HTTP does not stop a handler from changing data. A 405 means the resource does not support the request\'s method, and here a GET handler exists (RFC 9110, section 15.5.6).',
 nostart:'Spring maps any path string you give it, so a verb in a path does not stop the app from starting.'}},
code:{},
mcq:{
 2:{correct:'b',why:{
  a:'The server picks the id, so the request goes to the collection, and <code>POST</code> is the method that creates there.',
  b:'Replacing one known playlist is <code>PUT</code> on its own path, so a repeat leaves the same result. <code>POST</code> asks the server to process something under that path and is not idempotent, so a resend could act twice.',
  c:'The song goes into playlist 7, so a <code>POST</code> to that playlist\'s songs adds it there, as the reviews row of the table does.',
  d:'<code>DELETE</code> on the playlist\'s own path says exactly what happens to it.'}},
 3:{correct:'a',why:{
  a:'Each of these is idempotent: sending it again has the same intended effect as sending it once, so a resend after a timeout is harmless.',
  b:'A timeout tells the client nothing about whether the server acted, so a resent <code>POST</code> could add the song a second time.',
  c:'<code>GET</code> is safe, but <code>PUT</code> and <code>DELETE</code> are idempotent too, so resending them changes nothing more.',
  d:'<code>POST</code> is not idempotent, so a resend could add a second copy, and <code>GET</code> repeats harmlessly too.'}},
 4:{correct:'a',why:{
  a:'The request is valid in itself but clashes with what playlist 7 already holds, which is what 409 says, and the body uses the API\'s one shape, so clients reuse their error handling.',
  b:'400 says the request itself is malformed or invalid; this one is well-formed and would work on a playlist without song 12.',
  c:'404 says the target does not exist, but playlist 7 does; nothing is missing.',
  d:'The status fits, but a second body shape makes every client special-case this endpoint.'}}}
};
