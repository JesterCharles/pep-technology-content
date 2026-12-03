var TOPIC={
acts:['context','spot','scale','explain'],
predict:{correct:'four',
 why:{"four":"Each lazy collection loads on its own, so the workshops select is followed by one sessions select per workshop: 1 + 3 = 4. That is the N+1 pattern, with N equal to 3.",
  "two":"That needs an explicit fetch. Each lazy collection loads on its own.",
  "one":"A join happens only if you ask for one.",
  "three":"You also need the first query that returned the three workshops."}},
mcq:{
 2:{correct:'2to4',why:{"2to4":"Lines 2, 3 and 4 are the same statement, once per workshop, with a different bound value each time. That is the N part.",
  "1to4":"Line 1 is the 1 in N+1: it returns the parents, and it runs once.",
  "1":"Line 1 runs once. The repetition is in the lines after it.",
  "2to5":"Line 5 is an unrelated write, not part of the listing pattern."}},
 3:{correct:'451',why:{"451":"One select returns the 450 workshops, and each workshop then runs its own sessions select: 1 + 450 = 451.",
  "450":"You also need the first query that returned the workshops.",
  "2":"That needs an explicit fetch. Each lazy collection loads on its own.",
  "4":"That was the count for 3 workshops. The count grows with the number of rows."}},
 4:{correct:'npo',why:{"npo":"The query count follows the row count, so it was 3 with 2 rows and is 8,001 with 8,000. Confirm by counting statements on the slow endpoint.",
  "staging":"A network problem would not explain the query growth with row count.",
  "threads":"Threads do not change how many queries a request runs.",
  "json":"It grows too, but the repeated database round trips are the first thing to check."}}},
code:{}
};
