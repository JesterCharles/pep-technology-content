window.PEP_GUESS = { correct: 'runs', why: {
  runs: 'A component\'s render also renders the components it returns, so <code>Note</code>\'s function runs again.',
  skip: 'Skipping a child whose props are unchanged is an opt-in called <code>memo</code>; by default the child runs again.',
  remount: 'A re-render keeps <code>Note</code> in place; nothing is removed.',
  rebuild: 'React compares the new output with the old and changes only what differs; for <code>Note</code>, nothing does.' } };
/* Conceptual page: no editor. Three engine multiple-choice activities, the final included (Final activity exception). */
window.PEP_ACTIVITIES = [
  { kind: 'guess' },
  { kind: 'mcq', correct: 'cart-down', why: {
    'cart-down': 'The render starts at <code>Cart</code> and flows down to everything inside it; <code>Page</code>, <code>Header</code> and <code>Logo</code> are above or beside it.',
    'cart-only': '<code>CartList</code> and <code>CartTotal</code> are inside <code>Cart</code>, so they run again with it; skipping a child takes <code>memo</code>.',
    'cart-page': '<code>Page</code> is <code>Cart</code>\'s parent; a child\'s update never runs its parent.',
    all: 'Only a <code>Page</code> update would run all six; <code>Cart</code>\'s update starts at <code>Cart</code>, so <code>Header</code> and <code>Logo</code> are left alone.' } },
  { kind: 'mcq', correct: 'one-node', why: {
    'one-node': 'Rendering is the calculation; the commit changes only the DOM that differs.',
    rebuilt: 'A log shows the function ran, not that its DOM changed; four items returned the same output.',
    oneran: 'Each item rendered with the list, so all five ran this time too.',
    reload: 'A re-render happens inside the running app; nothing reloads, and state is kept.' } },
  { kind: 'mcq', correct: 'fix', why: {
    fix: 'Correct components tolerate extra renders; <code>memo</code> may skip work, but it does not promise to.',
    guarantee: 'No such guarantee: its own state changes still render it, and React may still re-render it.',
    everywhere: 'That adds comparison work everywhere and still leaves the bug.',
    global: 'The screen would stop updating, and the bug stays hidden.' } },
];
