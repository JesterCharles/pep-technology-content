var TOPIC={
acts:['context','review','prefix','service'],
predict:{correct:'bcrypt',
 why:{
 bcrypt:'Slow means fewer guesses per second, and a salt stops attackers reusing one list of pre-hashed guesses.',
 sha:'SHA-256 is strong for other uses, but it is so fast that attackers can try billions of guesses a second.',
 same:'Speed and salting make a huge difference to how fast an attacker can guess.',
 long:'The length of the output does not slow down the guessing.'}},
mcq:{
 2:{correct:'hash',
  why:{
  hash:'Right. Encryption is reversible, so a leaked key would expose every password. A slow, salted hash cannot be read back.',
  aes:'A cipher and a password hash do different jobs. Being reversible is exactly the problem here.',
  sha:'Fast is what you do not want for password storage: an attacker can try billions of guesses a second.',
  plain:'Access controls fail. A leak would expose every password.'}},
 3:{correct:'works',
  why:{
  works:'Right. The encoder reads the <code>{bcrypt}</code> prefix and checks the hash with bcrypt, so old hashes keep working. Only new passwords use the new default.',
  fails:'<code>matches</code> does not use only the default. The prefix on the stored hash decides which algorithm checks it.',
  bulk:'No bulk job is needed. A hash can be upgraded later, when its user next logs in, but it checks fine until then.',
  ignore:'The prefix is what the encoder reads to pick the algorithm. Without it, a hash has no matching delegate.'}}},
code:{
 /* Activity 4, the final: the old page's patterns (encode of raw, matches(raw, stored), no equals), with the diag rules first. */
 4:{mode:'rules',file:'UserService.java',goals:['reg','login'],flags:'',
  success:'Done: passwords are stored as slow, salted hashes and checked with the encoder.',
  rules:[
   {goal:'reg',diag:true,re:/MessageDigest|[Ss][Hh][Aa]-?256/.source,no:true,msg:'A plain SHA-256 digest is fast and unsalted. The encoder\'s own method produces a slow, salted hash.'},
   {goal:'reg',re:/new\s+User\s*\(\s*email\s*,\s*raw\s*\)/.source,no:true,msg:'Registration still stores the raw password.'},
   {goal:'reg',re:/___/.source,no:true,msg:'A <code>___</code> placeholder is still in the code.'},
   {goal:'reg',re:/(this\s*\.\s*)?(encoder|passwordEncoder)\s*\.\s*encode\s*\(\s*raw\s*\)/.source,msg:'The password is not encoded with the encoder yet, so nothing hashed reaches <code>save</code>.'},
   {goal:'login',diag:true,re:/(this\s*\.\s*)?(encoder|passwordEncoder)\s*\.\s*encode\s*\([^)]*\)\s*\.\s*equals\s*\(|\.\s*equals\s*\(\s*(this\s*\.\s*)?(encoder|passwordEncoder)\s*\.\s*encode/.source,no:true,msg:'Encoding the typed password again gives a new salt, so the two strings never match. Ask the encoder to do the comparison.'},
   {goal:'login',diag:true,re:/\bmatches\s*\(\s*stored\s*,\s*raw\s*\)/.source,no:true,msg:'<code>matches</code> takes the raw password first, then the stored hash.'},
   {goal:'login',re:/\.\s*equals\s*\(/.source,no:true,msg:'Login still compares the two strings with <code>equals</code>, which cannot match a salted hash.'},
   {goal:"login",no:true,re:"return\\s*\\(?\\s*!\\s*\\(?\\s*(?:this\\s*\\.\\s*)?(?:encoder|passwordEncoder)\\s*\\.\\s*matches",msg:"<code>login</code> returns the opposite: a wrong password would get in and the right one would not."},
   {goal:'login',re:/(this\s*\.\s*)?(encoder|passwordEncoder)\s*\.\s*matches\s*\(\s*raw\s*,\s*stored\s*\)/.source,msg:'Login does not ask the encoder to compare the raw password with the stored hash yet.'}],
  example:{title:'Once this runs in a Spring Boot app, a client would see (an example, not run here):',
   lines:['register("ana@example.com", "pw1")  stores {bcrypt}$2a$10$N9qo8uLOickgx2ZMRZoMye...','login("pw1", stored)  true;  login("wrong", stored)  false']}}
}};
