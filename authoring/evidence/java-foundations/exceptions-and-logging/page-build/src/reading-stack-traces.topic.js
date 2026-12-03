/* reading-stack-traces: TOPIC for the jx engine. No editor on this page (main had none): the two lane sorts and the
 final question are main's data (PEP_PAGE x1, x2 and apply), run by MJ.lanes and MJ.mcq. Main's Cart class in the
 parts-of-a-trace sort is renamed Basket so no page name mirrors the topic quiz. */
var ST_PARTS = {
 name: 'pt',
 lanes: [{ id: 'type', label: 'Exception type' }, { id: 'msg', label: 'Message' }, { id: 'mine', label: 'First line of your own code' }, { id: 'other', label: 'Another frame' }],
 done: 'Type and message come from the first line; the first <code>at</code> line in your own package is where to start reading code.',
 items: [
  { n: '<code>java.lang.NumberFormatException</code>', lane: 'type', ok: 'The class of the exception, before the colon on the first line.', w: { msg: 'The message comes after the colon.', mine: 'This is from the first line, not an <code>at</code> line.', other: 'This is from the first line, not an <code>at</code> line.' } },
  { n: '<code>For input string: "twelve"</code>', lane: 'msg', ok: 'The message, after the colon: the text that could not be parsed.', w: { type: 'The type comes before the colon.', mine: 'This is from the first line, not an <code>at</code> line.', other: 'This is from the first line, not an <code>at</code> line.' } },
  { n: '<code>at java.base/java.lang.Integer.parseInt(Integer.java:565)</code>', lane: 'other', ok: 'A JDK frame, marked by <code>java.base/</code>.', w: { type: 'An <code>at</code> line is a frame, not the type.', msg: 'An <code>at</code> line is a frame, not the message.', mine: '<code>java.base/</code> marks JDK code, not your package.' } },
  { n: '<code>at shop.Basket.quantity(Basket.java:5)</code>', lane: 'mine', ok: 'The first <code>at</code> line from the top in package <code>shop</code>: line 5 of <code>Basket.java</code>.', w: { type: 'An <code>at</code> line is a frame, not the type.', msg: 'An <code>at</code> line is a frame, not the message.', other: 'Count from the top: no earlier line is in package <code>shop</code>.' } },
  { n: '<code>at shop.Basket.addItem(Basket.java:9)</code>', lane: 'other', ok: 'Your code, but it is the call that led to <code>quantity</code>, one step further from the failure.', w: { type: 'An <code>at</code> line is a frame, not the type.', msg: 'An <code>at</code> line is a frame, not the message.', mine: '<code>shop.Basket.quantity</code> appears above it, so that is the first one.' } },
  { n: '<code>at java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67)</code>', lane: 'other', ok: 'A JDK frame where the exception object was built.', w: { type: 'An <code>at</code> line is a frame, even when it names the exception class.', msg: 'An <code>at</code> line is a frame, not the message.', mine: '<code>java.base/</code> marks JDK code.' } }
 ]};
var ST_CAUSE = {
 name: 'cb',
 lanes: [{ id: 'outer', label: 'Outer exception' }, { id: 'middle', label: 'Middle cause' }, { id: 'root', label: 'Root cause' }],
 done: 'Follow <code>Caused by:</code> downward: the last section, <code>NumberFormatException</code> at <code>ReportLoader.java:8</code>, is where the original failure happened.',
 items: [
  { n: '<code>java.lang.IllegalStateException: cannot load report</code>', lane: 'outer', ok: 'The first line of the trace: what <code>main</code> received.', w: { middle: 'No <code>Caused by:</code> header is above it.', root: 'It is the first line, not the last <code>Caused by:</code>.' } },
  { n: '<code>java.lang.IllegalArgumentException: bad line: ink, x2</code>', lane: 'middle', ok: 'The first <code>Caused by:</code> section: it caused the outer exception, and has a cause of its own.', w: { outer: 'It follows a <code>Caused by:</code> header.', root: 'Another <code>Caused by:</code> follows it.' } },
  { n: '<code>at shop.ReportLoader.amount(ReportLoader.java:10)</code>', lane: 'middle', ok: 'It sits under the first <code>Caused by:</code>: line 10 threw the <code>IllegalArgumentException</code>.', w: { outer: 'It is below a <code>Caused by:</code> header.', root: 'It is above the last <code>Caused by:</code> header.' } },
  { n: '<code>java.lang.NumberFormatException: For input string: "x2"</code>', lane: 'root', ok: 'The last <code>Caused by:</code>: the original failure.', w: { outer: 'It follows two <code>Caused by:</code> headers.', middle: 'No further <code>Caused by:</code> follows it, so it is the root.' } },
  { n: '<code>at shop.ReportLoader.amount(ReportLoader.java:8)</code>', lane: 'root', ok: 'Under the last <code>Caused by:</code>: line 8 is where your code passed <code>"x2"</code> to <code>parseInt</code>. Start the fix here.', w: { outer: 'It is below two <code>Caused by:</code> headers.', middle: 'Look again: it is below the second <code>Caused by:</code> header.' } }
 ]};
var ST_MCQ = { goal: 'nullv', n1: 'a1', n2: 'a2', q1: 'mcq-4-1', q2: 'mcq-4-2',
 r1: { ok: 'right', expl: {
   order: 'If <code>order</code> were <code>null</code>, calling <code>customer()</code> would fail, and the message would name <code>order</code>.',
   cust: 'If <code>customer()</code> returned <code>null</code>, the failing call would be <code>email()</code>, not <code>toLowerCase()</code>.',
   right: 'The message names <code>the return value of "shop.Customer.email()"</code>.',
   lower: '<code>toLowerCase()</code> never ran: calling it is the action that failed.' },
   mis: { order: 'Read which value the message names after <code>because</code>.', cust: 'Which call failed? <code>toLowerCase()</code>. On what value?', lower: 'The failed action is the call itself.' } },
 r2: { ok: 'right', answer: 'the <code>orders</code> field of this <code>Mailer</code> object: <code>"this.orders"</code> names a field of the current object.', expl: {
   size: '<code>size()</code> never ran: calling it is the action that failed.',
   'this': '<code>this</code> is never <code>null</code> inside an instance method; the message names <code>this.orders</code>.',
   right: '<code>"this.orders"</code> names the <code>orders</code> field of the current object.',
   local: 'A local variable would not be shown with <code>this.</code>' },
   mis: { size: 'The failed action is the call itself.', 'this': '<code>this.orders</code> means a field of <code>this</code>.', local: 'The <code>this.</code> prefix marks a field.' } } };
var TOPIC = {
acts: ['context', 'parts', 'causes', 'null'],
predict: { correct: 'own',
 why: {
  jdk1: 'That JDK method only builds the exception object.',
  jdk2: '<code>Integer.parseInt</code> did exactly what it was asked with the text it received.',
  own: 'The JDK lines at the top show where the exception was built, not where your code went wrong. The first line from your own package, <code>shop</code>, is where your code passed <code>"x2"</code> to <code>parseInt</code>.',
  main: '<code>main</code> is where the program started, three calls away from the failure.' } },
code: {
 2: { goals: ['type', 'msg', 'mine', 'other'], init: function () { MJ.clearMarks(2); return {}; }, apply: function (x) { return x.MJ.lanes(x, ST_PARTS); } },
 3: { goals: ['outer', 'middle', 'root'], init: function () { MJ.clearMarks(3); return {}; }, apply: function (x) { return x.MJ.lanes(x, ST_CAUSE); } },
 4: { goals: ['nullv'], init: function () { MJ.clearMarks(4); document.getElementById('mcq-4-1').hidden = false; document.getElementById('mcq-4-2').hidden = true; return {}; }, apply: function (x) { return x.MJ.mcq(x, ST_MCQ); } }
}
};
