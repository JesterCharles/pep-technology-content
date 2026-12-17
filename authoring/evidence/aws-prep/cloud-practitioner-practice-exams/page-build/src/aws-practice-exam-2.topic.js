/* aws-practice-exam-2 has no editor or terminal: its activities are a context guess and three choice checks (one retry, then every option's reason). */
var TOPIC={
acts:["warmup","review","ready","book"],
init:function(){return {g:{}};},
goals:{2:['picked'],3:['picked'],4:['picked']},
predict:{"correct":"c","why":{
 "a":"The real pass mark is a scaled 700 out of 1,000, not a percent of questions. The 80% is this program's own bar for practice exams.",
 "b":"Scoring is compensatory: you pass on the whole exam, not on each domain. The margin is about uncertainty, not per-domain passes.",
 "c":"A practice score predicts the real one only roughly. Our questions are not AWS's, the real exam reports a scaled score, and 15 of its items do not count and are not marked. A margin above the pass mark absorbs that uncertainty.",
 "d":"A scaled score is not a percent correct. Scaling evens out exam forms of slightly different difficulty, so 700 does not map to 70% of questions."}},
choice:{
 "2":{"goal":["picked"],
  "retry":"Use the ranking from Practice exam 1, then check what each option does with the 60 minutes.",
  "groups":[{"name":"a2-choice","label":"Review plan","want":"b","why":{
   "a":"A retake shows questions you have already seen, so the score measures memory. Spend the time on the gaps, then measure with new questions in Practice exam 2.",
   "b":"The minutes follow the ranking: Domain 2's gap costs the most, then Domain 3. Domains 1 and 4 still get time, so no gap is ignored.",
   "c":"Domain 4 is only 12% of the exam. Its 50% miss rate costs less than Domain 2's 32%, which is weighted 30%.",
   "d":"Rereading everything spends as long on what you know as on what you missed. A time box works only when it follows the ranked gaps."}}]},
 "3":{"goal":["picked"],
  "retry":"Check each learner's conditions first, then the score.",
  "groups":[{"name":"a3-choice","label":"Ready to book","want":"d","why":{
   "a":"Ben had notes open, so his 88% does not show what he recalls on his own. And Dee, who met the rule, is left out.",
   "b":"Chen's 86% came from a retake of questions already seen, which measures memory. His fresh score, 78%, is below the bar.",
   "c":"Practice scores predict only roughly, which is why the bar sits above the pass mark. Ana and Dee meet it.",
   "d":"Ana and Dee each got 80% or more on new questions, timed, with no notes or AI. Finishing early does not matter. Ben's notes and Chen's retake break the conditions."}}]},
 "4":{"goal":["picked"],
  "retry":"Count the hours from Thursday 15:00 to Friday 10:00, then compare them with the 24-hour rule.",
  "groups":[{"name":"a4-choice","label":"Maya's options","want":"a","why":{
   "a":"Friday 10:00 is 19 hours away. Within 24 hours of the appointment you can neither cancel nor reschedule, so Maya sits the exam as booked.",
   "b":"Rescheduling closes 24 hours before the appointment, not one hour before.",
   "c":"Moving to a test center is a reschedule too, and changes close 24 hours before the appointment.",
   "d":"The 24-hour rule applies to the appointment, whether online or at a test center."}}]}
}
};
