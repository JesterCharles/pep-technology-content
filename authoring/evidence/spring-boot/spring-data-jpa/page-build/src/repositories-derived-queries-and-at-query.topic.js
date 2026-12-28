var TOPIC={
acts:['context','derived','jpql','startup'],
predict:{correct:'name',
 why:{
 name:'The method name is the query definition: Spring Data reads it and builds a case-insensitive query for titles that contain the text.',
 fail:'Repository interfaces have no bodies. Spring Data supplies the implementation.',
 empty:'<code>@Query</code> is optional. The name alone is enough here.',
 fulltext:'It builds an ordinary query with a case-insensitive <code>like</code>.'}},
code:{
 /* Activity 2: diag rules name the gap first; only the strict rules decide each tick. */
 2:{mode:'rules',file:'Bookings.java',goals:['ext','email','note','del'],flags:'',
  success:'Done: the repository and the cleanup are in place.',
  rules:[
   {goal:'ext',diag:true,re:R(/interface\s+BookingRepository\s+extends\b/),msg:'<code>BookingRepository</code> does not extend a repository type yet.'},
   {goal:'ext',diag:true,re:R(/extends\s+\w*Repository\s*<\s*Long\s*,/),no:true,msg:'The type arguments are the wrong way round: the entity comes first, then its id type.'},
   {goal:'ext',diag:true,re:R(/extends\s+\w*Repository\s*<\s*Booking\s*,\s*(?!Long\s*>)/),no:true,msg:'The id type is not <code>Long</code>, the type of the <code>Booking</code> id.'},
   {goal:'ext',re:R(/interface\s+BookingRepository\s+extends\s+(JpaRepository|CrudRepository|ListCrudRepository|PagingAndSortingRepository|ListPagingAndSortingRepository)\s*<\s*Booking\s*,\s*Long\s*>/),msg:'<code>BookingRepository</code> is not a repository for <code>Booking</code> with a <code>Long</code> id yet.'},
   {goal:'email',diag:true,re:R(/\b(find|read|get|query|search|stream)(All|Distinct)?By(?!Email|Note|Id\b)[A-Z]\w*\s*\(/),no:true,msg:'A name after <code>By</code> must be a property <code>Booking</code> has: <code>id</code>, <code>email</code> or <code>note</code>.'},
   {goal:'email',diag:true,re:R(/By\w*Email/),msg:'No finder for the email yet.'},
   {goal:'email',diag:true,re:R(/By\w*Email(Containing|IsContaining|Contains|Like|StartingWith|EndingWith)/),no:true,msg:'That email finder matches part of the text; the ticket asks for bookings whose email equals the parameter.'},
   {goal:'email',diag:true,re:R(/\b(List|Collection|Set|Iterable|Stream)<Booking>\s+\w*By\w*Email/),msg:'The email finder does not return a collection of <code>Booking</code> yet.'},
   {goal:'email',re:R(/\b(List|Collection|Set|Iterable|Stream)<Booking>\s+(find|read|get|query|search|stream)(All|Distinct)?ByEmail(Is|Equals)?\s*\(\s*(final\s+)?String\s+\w+\s*\)\s*;/),msg:'The email finder does not match the checklist item yet: check its name, return type and parameter.'},
   {goal:'note',diag:true,re:R(/\b(find|read|get|query|search|stream)(All|Distinct)?By(?!Email|Note|Id\b)[A-Z]\w*\s*\(/),no:true,msg:'A name after <code>By</code> must be a property <code>Booking</code> has: <code>id</code>, <code>email</code> or <code>note</code>.'},
   {goal:'note',diag:true,re:R(/By\w*Note/),msg:'No finder for the note yet.'},
   {goal:'note',diag:true,re:R(/ByNoteLike\b/),no:true,msg:'<code>Like</code> expects you to supply the wildcards yourself. A keyword exists for “contains”.'},
   {goal:'note',diag:true,re:R(/ByNote(Is|Equals)?\s*\(/),no:true,msg:'That name matches the whole note; the keyword for “contains” is missing.'},
   {goal:'note',diag:true,re:R(/ByNote(Is)?(Containing|Contains)\b/),msg:'The note finder is missing the keyword for “contains”.'},
   {goal:'note',diag:true,re:R(/ByNote\w*(IgnoreCase|IgnoringCase)\b/),msg:'The note finder does not ignore case yet.'},
   {goal:'note',re:R(/\b(List|Collection|Set|Iterable|Stream)<Booking>\s+(find|read|get|query|search|stream)(All|Distinct)?ByNote(Is)?(Containing|Contains)(IgnoreCase|IgnoringCase)\s*\(\s*(final\s+)?String\s+\w+\s*\)\s*;/),msg:'The note finder does not match the checklist item yet: check its name, return type and parameter.'},
   {goal:'del',diag:true,re:R(/\brepo\s*\.\s*delete\s*\(\s*\w+\s*\)/),no:true,msg:'<code>delete</code> takes a whole <code>Booking</code>, not an id.'},
   {goal:'del',diag:true,re:R(/\brepo\s*\.\s*(remove\w*|deleteBy(?!Id\s*\()\w*|deleteBooking\w*)\s*\(/),no:true,msg:'The repository does not inherit that method; <code>cancel</code> needs one it already has.'},
   {goal:'del',re:R(/\bvoid\s+cancel\s*\(\s*(final\s+)?(long|Long)\s+(\w+)\s*\)\s*\{[^}]*?\b(this\s*\.\s*)?repo\s*\.\s*(deleteById\s*\(\s*\3\s*\)|findById\s*\(\s*\3\s*\)\s*\.\s*ifPresent\s*\(\s*(this\s*\.\s*)?repo\s*::\s*delete\s*\))\s*;/),msg:'<code>cancel</code> does not delete the booking with this id through an inherited method yet.'}]},
 /* Activity 3: the JPQL query and its parameter. The string-split limit is ported from the page this replaces. */
 3:{mode:'rules',file:'WorkshopRepository.java',goals:['q','p'],flags:'',
  limits:[{re:R(/^(?![\s\S]*([^"\s]\s*\+|\+\s*[^"\s]))[\s\S]*"\s*\+\s*"/),msg:'a query split across several string literals.'}],
  success:'Done: the query selects the open workshops of one city.',
  rules:[
   {goal:'q',diag:true,re:R(/\.city\s*=\s*'/),no:true,msg:'The city is typed into the query text. The caller should supply it through the named parameter <code>:city</code>.'},
   {goal:'q',diag:true,re:R(/\.city\s*=\s*\?\d/),no:true,msg:'That is a positional parameter. This ticket asks for the named parameter <code>:city</code>.'},
   {goal:'q',diag:true,re:R(/\+/),no:true,msg:'The query text is joined with <code>+</code>. User text must reach a query only as a bound parameter, never by joining strings.'},
   {goal:'q',diag:true,re:R(/nativeQuery\s*=\s*true/),no:true,msg:'<code>nativeQuery = true</code> makes this plain SQL. This task asks for JPQL, which names the entity and its fields.'},
   {goal:'q',diag:true,re:R(/___/),no:true,msg:'The query text still has its <code>___</code> blank to fill in.'},
   {goal:'q',diag:true,re:R(/@Query\s*\(\s*(value\s*=\s*)?"\s*([Ss][Ee][Ll][Ee][Cc][Tt]\s+\w+\s+)?[Ff][Rr][Oo][Mm]\s+Workshop\b/),msg:'The query does not select from the <code>Workshop</code> entity yet. JPQL names the entity class, not a table.'},
   {goal:'q',diag:true,re:R(/@Query\s*\(\s*(value\s*=\s*)?"[^"]*\b\w+\.open\s*(=\s*[Tt][Rr][Uu][Ee]\b|\s+[Ii][Ss]\s+[Tt][Rr][Uu][Ee]\b|\s+[Aa][Nn][Dd]\b|\s*")/),msg:'The query does not keep only the open workshops yet.'},
   {goal:"q",no:true,re:"@Query\\s*\\(\\s*(value\\s*=\\s*)?\"[^\"]*\\s[Oo][Rr]\\s",msg:"With <code>or</code>, one true condition is enough, so closed workshops of the city and open ones elsewhere come back too."},
   {goal:'q',re:R(/@Query\s*\(\s*(value\s*=\s*)?"\s*([Ss][Ee][Ll][Ee][Cc][Tt]\s+\w+\s+)?[Ff][Rr][Oo][Mm]\s+Workshop\s+([Aa][Ss]\s+)?\w+\s+[Ww][Hh][Ee][Rr][Ee]\b[^"]*\b\w+\.open\s*(=\s*[Tt][Rr][Uu][Ee]\b|\s+[Ii][Ss]\s+[Tt][Rr][Uu][Ee]\b|\s+[Aa][Nn][Dd]\b|\s*")/),msg:'The query does not select the open workshops yet.'},
   {goal:'q',re:R(/@Query\s*\(\s*(value\s*=\s*)?"[^"]*(\b\w+\.city\s*=\s*:city\b|:city\s*=\s*\w+\.city\b)/),msg:'The query does not match the city with <code>:city</code> yet.'},
   {goal:'p',diag:true,re:R(/\bfindOpenIn\s*\(\s*\)/),no:true,msg:'<code>findOpenIn</code> takes no parameter, so nothing can fill <code>:city</code>.'},
   {goal:'p',diag:true,re:R(/@Param\s*\(\s*(value\s*=\s*)?"(?!city")/),no:true,msg:'The <code>@Param</code> name has to match the name in the query, <code>city</code>.'},
   {goal:'p',diag:true,re:R(/\bfindOpenIn\s*\(\s*(final\s+)?String\s+(?!city\b)\w+\s*\)/),no:true,msg:'Spring Data cannot tell which parameter fills <code>:city</code>: the parameter is not named <code>city</code> and has no <code>@Param</code>.'},
   {goal:'p',re:R(/\bfindOpenIn\s*\(\s*(@Param\s*\(\s*(value\s*=\s*)?"city"\s*\)\s*(final\s+)?String\s+\w+|(final\s+)?String\s+city)\s*\)/),msg:'<code>findOpenIn</code> does not take a <code>String</code> parameter for <code>:city</code> yet.'}]},
 /* Activity 4, the final: two derived names that Spring Data cannot resolve. */
 4:{mode:'rules',file:'WorkshopRepository.java',goals:['title','cap'],flags:'',
  success:'Done: both names now resolve, so the repository can start.',
  rules:[
   {goal:'title',diag:true,re:R(/By(?!Title|Capacity|City|Open|Id\b)[A-Z]\w*\s*\(/),no:true,msg:'A name after <code>By</code> must be a field of <code>Workshop</code>, and one of these is not: the fields are <code>title</code>, <code>city</code>, <code>capacity</code> and <code>open</code>.'},
   {goal:'title',diag:true,re:R(/By\w*Title/),msg:'No finder for the title yet.'},
   {goal:'title',re:R(/\b(List|Collection|Set|Iterable|Stream)<Workshop>\s+(find|read|get|query|search|stream)(All|Distinct)?ByTitle(Is|Equals|Containing|IsContaining|Contains|Like|StartingWith|EndingWith)?(IgnoreCase|IgnoringCase)?\s*\(\s*(final\s+)?String\s+\w+\s*\)\s*;/),msg:'The title finder does not match the checklist item yet: check its name, return type and parameter.'},
   {goal:'cap',diag:true,re:R(/ByCapacityLess\s*\(/),no:true,msg:'The word after <code>Capacity</code> is not a keyword Spring Data reads, so it looks for a property called <code>capacityLess</code> and stops the app.'},
   {goal:'cap',diag:true,re:R(/ByCapacity(Is)?LessThanEqual\b/),no:true,msg:'That keyword includes the parameter itself; the ticket asks for capacities below it.'},
   {goal:'cap',diag:true,re:R(/By\w*Capacity/),msg:'No finder for the capacity yet.'},
   {goal:'cap',re:R(/\b(List|Collection|Set|Iterable|Stream)<Workshop>\s+(find|read|get|query|search|stream)(All|Distinct)?ByCapacity(Is)?LessThan\s*\(\s*(final\s+)?(int|Integer|long|Long)\s+\w+\s*\)\s*;/),msg:'The capacity finder does not match the checklist item yet: check its keyword, return type and parameter.'}]}
}
};
function R(re){return re.source;}
