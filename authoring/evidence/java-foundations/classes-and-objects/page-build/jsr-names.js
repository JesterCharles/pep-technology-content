/* jc-names: declared names for the classes-and-objects checks (stage F3). Embedded after jsr-shell.js only in a page whose
   topic lists cfg.norm, so the other pages keep their bytes. It reads the model main's reader (jsr.js) built and wraps
   MJ.grade: a topic that lists cfg.norm has its checks read those members through their declared names (see norm). */
var MJN = (function () {
  'use strict';
  /* ---- Declared names (stage F3). Valid code often reaches the task's shape through a name it declares: a local copy,
     a named constant, a helper method or a renamed parameter. A topic lists in cfg.norm the members its checks read,
     as {type, method: name} or {type, ctor: parameter count}, with optional params: the task's parameter names and
     optional locals: false (the member's own locals stay as written, so a check that reports them keeps its verdict). For
     each listed member, norm() gives the checks a copy in which:
       - a parameter renamed from the task's name is mapped back by position (an unqualified field of that name is
         qualified with this. first, so the meaning is unchanged; a local of that name leaves the parameter as written);
       - a final field set to one literal is replaced by that literal;
       - a call to a method of the same type whose body is one `return` is replaced by that expression, and a call
         statement of a void method with no `return` by its statements, with the arguments in place of its parameters
         (a static member never reaches an instance method this way);
       - a body that only returns or calls a same-type helper not put in place above is read as that helper's body;
       - a local set once, from a name or a literal, or used once and not holding a `new` object, is replaced by its value
         (a chain of such locals is followed until it settles).
     The checks then read the shape the value really has, so a misconception fails whichever name carries it. What
     norm() cannot follow stays as written; a member whose body still calls a method of its own type gets `opaque`. */
  var NID = /^[A-Za-z_$][\w$]*$/;
  function nlit(v) { return /^["'\d]/.test(v) || v === 'true' || v === 'false' || v === 'null'; }
  function nname(v) { return NID.test(v) && KW.indexOf(v) < 0; }
  /* a copy keeps the inserted-bracket mark, so brackets carried into a second local are still dropped (F3b) */
  function ncopy(o, p) { var c = { v: o.v, p: p == null ? o.p : p }; if (o.ins) { c.ins = 1; } return c; }
  function nopen(v) { return v === '(' || v === '[' || v === '{'; }
  function nshut(v) { return v === ')' || v === ']' || v === '}'; }
  /* an operator outside brackets (other than '.'), so the tokens need brackets in place of one name */
  function ncompound(ts) { var d = 0; for (var k = 0; k < ts.length; k++) { var v = ts[k].v; if (nopen(v)) { d++; } else if (nshut(v)) { d--; } else if (d === 0 && !NID.test(v) && !nlit(v) && v !== '.') { return true; } } return false; }
  function nput(ts, p) { if (ts.length === 1) { return [ncopy(ts[0], p)]; } return [{ v: '(', p: p, ins: 1 }].concat(ts.map(function (o) { return ncopy(o); }), [{ v: ')', p: p, ins: 1 }]); }
  /* index of the bracket that closes the one at k */
  function nclose(b, k) { var d = 0; for (var q = k; q < b.length; q++) { if (nopen(b[q].v)) { d++; } else if (nshut(b[q].v)) { d--; if (d === 0) { return q; } } } return -1; }
  function nstart(b, k) { return k === 0 || [';', '{', '}'].indexOf(b[k - 1].v) >= 0; }
  function nsplit(ts) { if (!ts.length) { return []; } var out = [[]], d = 0; ts.forEach(function (o) { if (nopen(o.v)) { d++; } else if (nshut(o.v)) { d--; } if (d === 0 && o.v === ',') { out.push([]); } else { out[out.length - 1].push(o); } }); return out; }
  /* a name used as a variable: not after '.', not a call */
  function nvar(b, k) { return (!k || b[k - 1].v !== '.') && (!b[k + 1] || b[k + 1].v !== '('); }
  function nuses(b, w) { var u = []; b.forEach(function (o, k) { if (o.v === w && nvar(b, k)) { u.push(k); } }); return u; }
  function ndeclares(b, w) { return b.some(function (o, k) { var pv = k ? b[k - 1].v : ''; return o.v === w && (nname(pv) || PRIM.indexOf(pv) >= 0 || (pv === ']' && b[k - 2] && b[k - 2].v === '[')); }); }
  function nsubst(ts, names, vals) { var out = []; ts.forEach(function (o, k) { var i = names.indexOf(o.v); if (i >= 0 && nvar(ts, k)) { out.push.apply(out, nput(vals[i], o.p)); } else { out.push(o); } }); return out; }
  /* inserted brackets that change nothing are dropped */
  function nstrip(b) { var k = 0; while (k < b.length) { if (b[k].ins && b[k].v === '(') { var e = nclose(b, k), pv = k ? b[k - 1].v : '', nx = b[e + 1] ? b[e + 1].v : ''; if (e > k && (!ncompound(b.slice(k + 1, e)) || (['return', '=', '(', ',', '->'].indexOf(pv) >= 0 && [';', ')', ','].indexOf(nx) >= 0))) { b = b.slice(0, k).concat(b.slice(k + 1, e), b.slice(e + 1)); continue; } } k++; } return b; }
  function nlocals(b, ps, t) {
    for (var guard = 0; guard < 20; guard++) {
      var done = false;
      for (var k = 0; k < b.length && !done; k++) {
        if (!nstart(b, k)) { continue; }
        var q = b[k].v === 'final' ? k + 1 : k, t0 = q, ty = b[q] ? b[q].v : '';
        if (!(ty === 'var' || PRIM.indexOf(ty) >= 0 || nname(ty))) { continue; }
        q++;
        if (b[q] && b[q].v === '<') { var dd = 0; for (; q < b.length; q++) { if (b[q].v === '<') { dd++; } else if (b[q].v === '>') { dd--; } else if (b[q].v === '>>') { dd -= 2; } if (dd <= 0) { break; } } q++; }
        while (b[q] && b[q].v === '[' && b[q + 1] && b[q + 1].v === ']') { q += 2; }
        var nm = b[q] ? b[q].v : ''; if (!nname(nm) || !b[q + 1] || b[q + 1].v !== '=') { continue; }
        var e = q + 2, d = 0; for (; e < b.length; e++) { var v = b[e].v; if (nopen(v)) { d++; } else if (nshut(v)) { d--; } else if (d === 0 && (v === ';' || v === ',')) { break; } }
        if (!b[e] || b[e].v !== ';' || e === q + 2) { continue; }
        var E = b.slice(q + 2, e), rest = b.slice(e + 1);
        /* assigned again or declared again, or a copied name assigned later: left as written */
        var src0 = E.length === 1 && nname(E[0].v) ? E[0].v : null;
        if (rest.some(function (o, z) { var nx = rest[z + 1] ? rest[z + 1].v : '', pv = z ? rest[z - 1].v : ''; var set = /^([+\-*\/%&|^]?=|<<=|>>>?=|\+\+|--)$/.test(nx) || pv === '++' || pv === '--'; return pv !== '.' && ((o.v === nm && (set || nname(pv) || PRIM.indexOf(pv) >= 0)) || (o.v === src0 && set)); })) { continue; }
        /* a typed copy of a parameter or field keeps that type, or it is left as written */
        if (E.length === 1 && ty !== 'var' && nname(E[0].v)) { var src = ps.filter(function (p) { return p.name === E[0].v; })[0] || J.field(t, E[0].v); if (src && src.type !== b.slice(t0, q).map(function (o) { return o.v; }).join('')) { continue; } }
        /* a new object keeps its own local: the checks read where it is created */
        if (!(E.length === 1 || (nuses(rest, nm).length === 1 && !E.some(function (o) { return o.v === 'new'; })))) { continue; }
        b = b.slice(0, k).concat(nsubst(rest, [nm], [E])); done = true;
      }
      if (!done) { break; }
    }
    return b;
  }
  function nmember(t, x, want, depth, keepLocals) {
    var c = {}; Object.keys(x).forEach(function (k) { c[k] = x[k]; });
    var ps = x.params.map(function (p) { return { type: p.type, name: p.name }; }); c.params = ps;
    if (!x.body) { return c; }
    var b = x.body.slice(), stat = x.mods.indexOf('static') >= 0;
    /* 1. parameters back to the task's names, by position */
    (want || []).forEach(function (w, i) {
      var p = ps[i]; if (!p || !w || p.name === w || ps.some(function (o) { return o.name === w; }) || ndeclares(b, w)) { return; }
      if (nuses(b, w).length) { if (stat || !J.field(t, w)) { return; } var q1 = []; b.forEach(function (o, k) { if (o.v === w && nvar(b, k)) { q1.push({ v: 'this', p: o.p }, { v: '.', p: o.p }, o); } else { q1.push(o); } }); b = q1; }
      b = b.map(function (o, k) { return o.v === p.name && (!k || b[k - 1].v !== '.') ? { v: w, p: o.p } : o; }); p.name = w;
    });
    /* 2. final fields set to one literal */
    var cs = {}; t.fields.forEach(function (f) { if (f.mods.indexOf('final') >= 0 && f.init && f.init.length === 1 && nlit(f.init[0].v)) { cs[f.name] = f.init[0]; } });
    var q2 = []; for (var k = 0; k < b.length; k++) { var o = b[k], pv = k ? b[k - 1].v : '', nx = b[k + 1] ? b[k + 1].v : '';
      if ((o.v === 'this' || o.v === t.name) && pv !== '.' && nx === '.' && b[k + 2] && cs.hasOwnProperty(b[k + 2].v) && !(b[k + 3] && b[k + 3].v === '=')) { q2.push(ncopy(cs[b[k + 2].v], o.p)); k += 2; continue; }
      if (cs.hasOwnProperty(o.v) && pv !== '.' && nx !== '(' && nx !== '=' && !ps.some(function (p) { return p.name === o.v; }) && !ndeclares(b, o.v)) { q2.push(ncopy(cs[o.v], o.p)); continue; }
      q2.push(o); }
    b = q2;
    /* 3. helpers of the same type */
    if (depth < 4) {
      for (var g = 0; g < b.length; g++) {
        var nm = b[g].v; if (!nname(nm) || !b[g + 1] || b[g + 1].v !== '(') { continue; }
        var s0 = g, pv2 = g ? b[g - 1].v : '';
        if (pv2 === '.') { if (g >= 2 && (b[g - 2].v === 'this' || b[g - 2].v === t.name) && (g < 3 || b[g - 3].v !== '.')) { s0 = g - 2; } else { continue; } }
        else if (pv2 === 'new' || nname(pv2) || PRIM.indexOf(pv2) >= 0) { continue; }
        var e2 = nclose(b, g + 1); if (e2 < 0) { continue; }
        var args = nsplit(b.slice(g + 2, e2)), hs = t.methods.filter(function (h) { return h.name === nm && h.params.length === args.length; });
        if (hs.length !== 1 || hs[0] === x || !hs[0].body || (stat && hs[0].mods.indexOf('static') < 0)) { continue; }
        var h = nmember(t, hs[0], null, depth + 1); if (h.opaque) { continue; }
        var hb = nsubst(h.body, h.params.map(function (p) { return p.name; }), args), hv = hb.map(function (o) { return o.v; });
        var semis = 0, d2 = 0; hv.forEach(function (v) { if (nopen(v)) { d2++; } else if (nshut(v)) { d2--; } else if (d2 === 0 && v === ';') { semis++; } });
        var stmt = nstart(b, s0) && b[e2 + 1] && b[e2 + 1].v === ';', rep = null, end = e2;
        if (hv[0] === 'return' && hv.length > 2 && hv[hv.length - 1] === ';' && semis === 1) { var E2 = hb.slice(1, -1); rep = stmt ? E2 : [{ v: '(', p: b[s0].p, ins: 1 }].concat(E2, [{ v: ')', p: b[s0].p, ins: 1 }]); }
        else if (h.type === 'void' && hv.indexOf('return') < 0 && b[e2 + 1] && b[e2 + 1].v === ';') { end = e2 + 1; rep = nstart(b, s0) ? hb : [{ v: '{', p: b[s0].p, ins: 1 }].concat(hb, [{ v: '}', p: b[s0].p, ins: 1 }]); }
        if (!rep) { continue; }
        b = b.slice(0, s0).concat(rep, b.slice(end + 1)); g = s0 - 1;
      }
    }
    /* 3b. a body that only hands over to a same-type helper (`return h(args);` or `h(args);`) that step 3 could not put in
       place is read as that helper's body, with its parameters mapped to the arguments by position (F3b) */
    if (depth < 4) {
      var bv = b.map(function (o) { return o.v; }), r0 = bv[0] === 'return' ? 1 : 0, q0 = r0;
      if ((bv[q0] === 'this' || bv[q0] === t.name) && bv[q0 + 1] === '.') { q0 += 2; }
      var e3 = nname(bv[q0] || '') && bv[q0 + 1] === '(' ? nclose(b, q0 + 1) : -1;
      if (e3 > 0 && e3 === b.length - 2 && bv[e3 + 1] === ';') {
        var a3 = nsplit(b.slice(q0 + 2, e3)), h3 = t.methods.filter(function (h) { return h.name === bv[q0] && h.params.length === a3.length; });
        if (h3.length === 1 && h3[0] !== x && h3[0].body && !(stat && h3[0].mods.indexOf('static') < 0) && !(r0 && h3[0].type === 'void')) {
          var hh = nmember(t, h3[0], null, depth + 1);
          b = nsubst(hh.body, hh.params.map(function (p) { return p.name; }), a3);
        }
      }
    }
    /* 4. locals, until nothing more changes */
    b = nstrip(keepLocals ? b : nlocals(b, ps, t));
    c.body = b;
    c.opaque = b.some(function (o, k) { var pv = k ? b[k - 1].v : ''; return b[k + 1] && b[k + 1].v === '(' && pv !== 'new' && (pv !== '.' || (k >= 2 && (b[k - 2].v === 'this' || b[k - 2].v === t.name))) && t.methods.some(function (h) { return h.name === o.v; }); });
    return c;
  }
  function norm(m, list) {
    var out = {}; Object.keys(m).forEach(function (k) { out[k] = m[k]; });
    out.types = m.types.map(function (t) {
      var c = {}; Object.keys(t).forEach(function (k) { c[k] = t[k]; });
      c.methods = t.methods.slice(); c.ctors = t.ctors.slice();
      list.forEach(function (it) {
        if (it.type !== t.name) { return; }
        if (it.method) { c.methods = c.methods.map(function (x) { return x.name === it.method ? nmember(t, x, it.params, 0, it.locals === false) : x; }); }
        else { c.ctors = c.ctors.map(function (x) { return x.params.length === it.ctor ? nmember(t, x, it.params, 0, it.locals === false) : x; }); }
      });
      return c;
    });
    return out;
  }
  var grade0 = MJ.grade;
  MJ.grade = function (x) {
    var m0 = x.m; if (x.cfg && x.cfg.norm && x.m) { try { x.m = norm(m0, x.cfg.norm); } catch (e) { x.m = m0; } }
    try { return grade0(x); } finally { x.m = m0; }
  };
  return { norm: norm };
})();
