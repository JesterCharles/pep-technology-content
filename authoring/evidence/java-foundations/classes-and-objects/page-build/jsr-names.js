/* jc-names: declared names for the classes-and-objects checks (stages F3, F3b, F3c). Embedded after jsr-shell.js only in a
   page whose topic lists cfg.norm, so the other pages keep their bytes. It reads the model main's reader (jsr.js) built and
   wraps MJ.grade: a topic that lists cfg.norm has its checks read those members through their declared names (see norm). */
var MJN = (function () {
  'use strict';
  /* ---- Declared names. Valid code often reaches the task's shape through a name it declares: a local copy, a named
     constant, a helper method or a renamed parameter. A topic lists in cfg.norm the members its checks read, as
     {type, method: name} or {type, ctor: parameter count}, with reads: the indexes of the checks that read that member's body, optional
     arith: true (arithmetic left on a number makes the member unresolved), optional
     params: the task's parameter names, optional locals: false (the member's own locals stay as written), and optional
     keep: the fields that are the object's own state, never read as constants. For each
     listed member, norm() gives the checks a copy in which:
       - a parameter renamed from the task's name is mapped back by position (an unqualified field of that name is
         qualified with this. first, so the meaning is unchanged; a local of that name leaves the parameter as written);
       - a constant is replaced by its value: a final field, a static field the file never assigns again, or (F3d) an
         instance field not in keep that only its initializer or its constructors set, whose value works out to one
         literal (other constants and integer or String arithmetic of literals included);
       - integer and String arithmetic of literals is worked out (+ - * / %), where Java's precedence allows it;
       - a call to a method of the same type whose body is one `return` is replaced by that expression, and a call
         statement of a void method with no `return` by its statements, with the arguments in place of its parameters
         (a static member never reaches an instance method this way; overloads are told apart by argument type);
       - a local set once, from a name or a literal, or used once and not holding a `new` object, is replaced by its value
         (a chain of such locals is followed until it settles);
       - a body that then only returns or calls a same-type helper is read as that helper's body.
     The checks then read the shape the value really has, so a misconception fails whichever name carries it. What
     norm() cannot follow stays as written: a member whose body still calls a method of its own type is `opaque`, and one
     that is opaque (or, with arith: true, still holds arithmetic on a number) is `unresolved`, and the checks that read it fail open (below). */
  var NID = /^[A-Za-z_$][\w$]*$/, AOP = ['+', '-', '*', '/', '%'];
  var ASSIGN = /^([+\-*\/%&|^]?=|<<=|>>>?=|\+\+|--)$/;
  function nlit(v) { return /^(["']|-?\d)/.test(v) || v === 'true' || v === 'false' || v === 'null'; }
  function nname(v) { return NID.test(v) && KW.indexOf(v) < 0; }
  function nint(v) { return /^-?\d+$/.test(v) && Math.abs(+v) < 1e9; }
  function nstr(v) { return /^"[^"\\]*"$/.test(v); }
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
  /* a value that ends an operand, so a following '-' is binary */
  function nvalue(v) { return v === ')' || v === ']' || nlit(v) || nname(v) || v === 'this'; }
  /* integer and String arithmetic of literals, worked out where Java's precedence and left-to-right order allow it (F3c) */
  function nfold(b) {
    b = b.slice();
    for (var guard = 0; guard < 200; guard++) {
      var hit = false;
      for (var k = 0; k < b.length && !hit; k++) {
        var v = b[k].v, pv = k ? b[k - 1].v : '', nx = b[k + 1] ? b[k + 1].v : '', n2 = b[k + 2] ? b[k + 2].v : '', n3 = b[k + 3] ? b[k + 3].v : '';
        /* a unary minus on a number */
        if (v === '-' && /^\d+$/.test(nx) && !nvalue(pv) && ['*', '/', '%', '.'].indexOf(n2) < 0) { b.splice(k, 2, { v: '-' + nx, p: b[k].p }); hit = true; continue; }
        /* a bracketed literal that is not a call, cast or statement head */
        if (v === '(' && nlit(nx) && n2 === ')' && !nname(pv) && pv !== ')' && pv !== ']' && ['if', 'while', 'for', 'switch', 'catch', 'synchronized'].indexOf(pv) < 0) { b.splice(k, 3, ncopy(b[k + 1])); hit = true; continue; }
        if (!(nint(v) || nstr(v)) || AOP.indexOf(nx) < 0 || !(nint(n2) || nstr(n2))) { continue; }
        var hi = nx === '*' || nx === '/' || nx === '%';
        if (pv === '.' || (hi ? ['*', '/', '%'].indexOf(pv) >= 0 : AOP.indexOf(pv) >= 0)) { continue; }
        if (['.', '(', '['].indexOf(n3) >= 0 || (!hi && ['*', '/', '%'].indexOf(n3) >= 0)) { continue; }
        var r = null;
        if (nint(v) && nint(n2)) { var a = +v, c = +n2; r = nx === '+' ? a + c : nx === '-' ? a - c : nx === '*' ? a * c : c === 0 ? null : nx === '/' ? Math.trunc(a / c) : a % c; r = r === null || Math.abs(r) >= 1e9 ? null : String(r); }
        else if (nx === '+') { r = '"' + (nstr(v) ? v.slice(1, -1) : v) + (nstr(n2) ? n2.slice(1, -1) : n2) + '"'; }
        if (r === null) { continue; }
        b.splice(k, 3, { v: r, p: b[k].p }); hit = true;
      }
      if (!hit) { break; }
    }
    return b;
  }
  /* where the file assigns field w of type t: through any qualifier (a.w, this.w, Type.w), or by the bare name inside t (F3d) */
  var CUR = null, KEEP = [];
  function nsets(t, w) {
    var out = [];
    (CUR ? CUR.types : [t]).forEach(function (u) { u.methods.concat(u.ctors).forEach(function (x) { var b = x.body || [];
      b.forEach(function (o, k) { if (o.v !== w) { return; } var pv = k ? b[k - 1].v : '', nx = b[k + 1] ? b[k + 1].v : '';
        if (pv !== '.' && u !== t) { return; }
        var pre = pv === '.' ? (b[k - 3] || {}).v : pv;
        if (ASSIGN.test(nx) || pre === '++' || pre === '--') { out.push({ x: x, ctor: u === t && t.ctors.indexOf(x) >= 0, b: b, k: k }); } }); }); });
    return out;
  }
  /* the value a non-final field always holds, as tokens, or null (F3d): its initializer, or the default 0 or false of a
     number or boolean field without one, when the file never assigns it; for an instance field, also one literal-free
     statement `this.w = E;` (or `w = E;`) at the top of every constructor that does not hand over with this(...), all with
     the same E, and nothing else assigning it. A field that is assigned anywhere else is left as written. */
  function nfixed(t, f) {
    var sets = nsets(t, f.name), dv = /^(int|long|short|byte)$/.test(f.type) ? '0' : f.type === 'boolean' ? 'false' : null;
    if (!sets.length) { return f.init && f.init.length ? f.init : (dv ? [{ v: dv, p: f.pos }] : null); }
    if (f.mods.indexOf('static') >= 0) { return null; }
    var vals = [];
    for (var s = 0; s < sets.length; s++) {
      var o = sets[s], b = o.b, k = o.k, q = b[k - 1] && b[k - 1].v === '.' ? k - 2 : k;
      if (!o.ctor || (q < k && b[q].v !== 'this') || !nstart(b, q) || !b[k + 1] || b[k + 1].v !== '=') { return null; }
      if (q === k && o.x.params.some(function (p) { return p.name === f.name; })) { return null; }
      var d = 0; for (var z = 0; z < q; z++) { if (nopen(b[z].v)) { d++; } else if (nshut(b[z].v)) { d--; } } if (d !== 0) { return null; }
      var e = k + 2; d = 0; for (; e < b.length; e++) { if (nopen(b[e].v)) { d++; } else if (nshut(b[e].v)) { d--; } else if (d === 0 && b[e].v === ';') { break; } }
      vals.push(b.slice(k + 2, e));
    }
    var own = t.ctors.filter(function (c) { return !(c.body && c.body[0] && c.body[0].v === 'this' && c.body[1] && c.body[1].v === '('); });
    if (own.some(function (c) { return sets.filter(function (o) { return o.x === c; }).length !== 1; })) { return null; }
    var j0 = vals[0].map(function (o) { return o.v; }).join(' ');
    return vals.every(function (v) { return v.length && v.map(function (o) { return o.v; }).join(' ') === j0; }) ? vals[0] : null;
  }
  /* constants: replace NAME, this.NAME and Type.NAME by a literal value (shadowed names are left alone) */
  function nconstsIn(b, cs, t, shadow) {
    var out = []; for (var k = 0; k < b.length; k++) { var o = b[k], pv = k ? b[k - 1].v : '', nx = b[k + 1] ? b[k + 1].v : '';
      if ((o.v === 'this' || o.v === t.name) && pv !== '.' && nx === '.' && b[k + 2] && cs.hasOwnProperty(b[k + 2].v) && !(b[k + 3] && ASSIGN.test(b[k + 3].v))) { out.push(ncopy(cs[b[k + 2].v], o.p)); k += 2; continue; }
      if (cs.hasOwnProperty(o.v) && pv !== '.' && nx !== '(' && !ASSIGN.test(nx) && !(shadow && shadow(o.v))) { out.push(ncopy(cs[o.v], o.p)); continue; }
      out.push(o); }
    return out;
  }
  /* a final field with an initializer, or a field that always holds one value (nfixed: a static field the file never
     assigns, F3c; an instance field set only by its initializer or by its constructors, F3d), that works out to one
     literal; a constant made from other constants is followed until it settles (F3c); a static context (a static member,
     the arguments of this(...)) reads only static constants, since an instance field cannot be named there (JLS 8.1.3,
     8.8.7.1). A field the topic lists in keep (the object's own state, such as `pages`) is never a constant. */
  function nconsts(t, staticOnly) {
    var cs = {}, cand = [];
    t.fields.forEach(function (f) { var st = f.mods.indexOf('static') >= 0, v = null; if (staticOnly && !st) { return; }
      if (f.mods.indexOf('final') >= 0) { v = f.init && f.init.length ? f.init : null; } else if (KEEP.indexOf(f.name) < 0) { v = nfixed(t, f); }
      if (v) { cand.push({ name: f.name, init: v }); } });
    for (var guard = 0; guard < 20; guard++) {
      var more = false;
      cand.forEach(function (f) { if (cs.hasOwnProperty(f.name)) { return; } var v = nfold(nconstsIn(f.init, cs, t, null)); if (v.length === 1 && nlit(v[0].v)) { cs[f.name] = v[0]; more = true; } });
      if (!more) { break; }
    }
    return cs;
  }
  /* the type of an argument, when the reader can tell it: a literal, a parameter, a local declared in the body, a field */
  function ntype(a, ps, b, t) {
    if (a.length !== 1) { return null; } var v = a[0].v;
    if (nint(v)) { return 'int'; } if (/^"/.test(v)) { return 'String'; } if (/^'/.test(v)) { return 'char'; } if (v === 'true' || v === 'false') { return 'boolean'; }
    var p = ps.filter(function (q) { return q.name === v; })[0]; if (p) { return p.type; }
    for (var k = 1; k < b.length; k++) { if (b[k].v === v && (PRIM.indexOf(b[k - 1].v) >= 0 || nname(b[k - 1].v)) && b[k + 1] && b[k + 1].v === '=') { return b[k - 1].v === 'var' ? null : b[k - 1].v; } }
    var f = J.field(t, v); return f ? f.type : null;
  }
  /* the one same-type method a call can reach: by name and arity, and by argument type when overloaded */
  function npick(t, nm, args, ps, b) {
    var hs = t.methods.filter(function (h) { return h.name === nm && h.params.length === args.length; });
    if (hs.length > 1) { var tys = args.map(function (a) { return ntype(a, ps, b, t); }); if (tys.indexOf(null) >= 0) { return null; } hs = hs.filter(function (h) { return h.params.every(function (p, i) { return p.type === tys[i]; }); }); }
    return hs.length === 1 ? hs[0] : null;
  }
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
        if (rest.some(function (o, z) { var nx = rest[z + 1] ? rest[z + 1].v : '', pv = z ? rest[z - 1].v : ''; var set = ASSIGN.test(nx) || pv === '++' || pv === '--'; return pv !== '.' && ((o.v === nm && (set || nname(pv) || PRIM.indexOf(pv) >= 0)) || (o.v === src0 && set)); })) { continue; }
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
  function nmember(t, x, want, depth, keepLocals, arith) {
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
    /* 2. constants, then literal arithmetic */
    var b1 = b, shadow = function (w) { return ps.some(function (p) { return p.name === w; }) || ndeclares(b1, w); };
    var csAll = nconsts(t, stat), csStat = nconsts(t, true), tk = -1;
    if (t.ctors.indexOf(x) >= 0) { for (var z = 0; z < b.length; z++) { if (b[z].v === 'this' && b[z + 1] && b[z + 1].v === '(' && nstart(b, z)) { tk = z; break; } } }
    if (tk >= 0) { var te = nclose(b, tk + 1); b = nconstsIn(b.slice(0, tk), csAll, t, shadow).concat(nconstsIn(b.slice(tk, te + 1), csStat, t, shadow), nconstsIn(b.slice(te + 1), csAll, t, shadow)); }
    else { b = nconstsIn(b, csAll, t, shadow); }
    b = nfold(b);
    /* 3. helpers of the same type */
    function helpers() {
      if (depth >= 4) { return; }
      for (var g = 0; g < b.length; g++) {
        var nm = b[g].v; if (!nname(nm) || !b[g + 1] || b[g + 1].v !== '(') { continue; }
        var s0 = g, pv2 = g ? b[g - 1].v : '';
        if (pv2 === '.') { if (g >= 2 && (b[g - 2].v === 'this' || b[g - 2].v === t.name) && (g < 3 || b[g - 3].v !== '.')) { s0 = g - 2; } else { continue; } }
        else if (pv2 === 'new' || nname(pv2) || PRIM.indexOf(pv2) >= 0) { continue; }
        var e2 = nclose(b, g + 1); if (e2 < 0) { continue; }
        var args = nsplit(b.slice(g + 2, e2)), h0 = npick(t, nm, args, ps, b);
        if (!h0 || h0 === x || !h0.body || (stat && h0.mods.indexOf('static') < 0)) { continue; }
        var h = nmember(t, h0, null, depth + 1); if (h.opaque) { continue; }
        var hb = nsubst(h.body, h.params.map(function (p) { return p.name; }), args), hv = hb.map(function (o) { return o.v; });
        var semis = 0, d2 = 0; hv.forEach(function (v) { if (nopen(v)) { d2++; } else if (nshut(v)) { d2--; } else if (d2 === 0 && v === ';') { semis++; } });
        var stmt = nstart(b, s0) && b[e2 + 1] && b[e2 + 1].v === ';', rep = null, end = e2;
        if (hv[0] === 'return' && hv.length > 2 && hv[hv.length - 1] === ';' && semis === 1) { var E2 = hb.slice(1, -1); rep = stmt ? E2 : [{ v: '(', p: b[s0].p, ins: 1 }].concat(E2, [{ v: ')', p: b[s0].p, ins: 1 }]); }
        else if (h.type === 'void' && hv.indexOf('return') < 0 && b[e2 + 1] && b[e2 + 1].v === ';') { end = e2 + 1; rep = nstart(b, s0) ? hb : [{ v: '{', p: b[s0].p, ins: 1 }].concat(hb, [{ v: '}', p: b[s0].p, ins: 1 }]); }
        if (!rep) { continue; }
        b = b.slice(0, s0).concat(rep, b.slice(end + 1)); g = s0 - 1;
      }
    }
    helpers();
    /* 4. locals, until nothing more changes (before the hand-over below, so `String text = build(n); return text;` is
       read as `return build(n);`, F3c) */
    function locals() { b = nstrip(nfold(keepLocals ? b : nlocals(b, ps, t))); }
    locals();
    /* 5. a body that only hands over to a same-type helper (`return h(args);` or `h(args);`) not put in place above is read
       as that helper's body, with its parameters mapped to the arguments by position (F3b) */
    if (depth < 4) {
      var bv = b.map(function (o) { return o.v; }), r0 = bv[0] === 'return' ? 1 : 0, q0 = r0;
      if ((bv[q0] === 'this' || bv[q0] === t.name) && bv[q0 + 1] === '.') { q0 += 2; }
      var e3 = nname(bv[q0] || '') && bv[q0 + 1] === '(' ? nclose(b, q0 + 1) : -1;
      if (e3 > 0 && e3 === b.length - 2 && bv[e3 + 1] === ';') {
        var a3 = nsplit(b.slice(q0 + 2, e3)), h3 = npick(t, bv[q0], a3, ps, b);
        if (h3 && h3 !== x && h3.body && !(stat && h3.mods.indexOf('static') < 0) && !(r0 && h3.type === 'void')) {
          var hh = nmember(t, h3, null, depth + 1);
          b = nsubst(hh.body, hh.params.map(function (p) { return p.name; }), a3); locals();
        }
      }
    }
    c.body = b;
    c.opaque = b.some(function (o, k) { var pv = k ? b[k - 1].v : ''; return b[k + 1] && b[k + 1].v === '(' && pv !== 'new' && (pv !== '.' || (k >= 2 && (b[k - 2].v === 'this' || b[k - 2].v === t.name))) && t.methods.some(function (h) { return h.name === o.v; }); });
    c.unresolved = c.opaque || !!arith && b.some(function (o, k) { return AOP.indexOf(o.v) >= 0 && ((k && /^\d/.test(b[k - 1].v)) || (b[k + 1] && /^\d/.test(b[k + 1].v))); });
    return c;
  }
  /* a static member that calls an instance method of its own type by its simple name does not compile (JLS 15.12.3) */
  function nstaticCall(t, x) {
    if (!x.body || x.mods.indexOf('static') < 0) { return null; } var b = x.body;
    for (var k = 0; k < b.length; k++) { var nm = b[k].v, pv = k ? b[k - 1].v : '';
      if (!b[k + 1] || b[k + 1].v !== '(' || pv === '.' || pv === 'new' || nname(pv) || PRIM.indexOf(pv) >= 0) { continue; }
      var hs = t.methods.filter(function (h) { return h.name === nm; });
      if (hs.length && hs.every(function (h) { return h.mods.indexOf('static') < 0; })) { return '`' + x.name + '` is `static`, so it cannot call the instance method `' + nm + '` without an object; declare `' + nm + '` `static` too.'; } }
    return null;
  }
  /* a member whose body only hands over to a same-type method, along a chain that comes back to a method already on it,
     never returns (unbounded recursion) */
  function nloop(t, x) {
    var seen = [x], cur = x;
    for (var guard = 0; guard < 12; guard++) {
      var b = cur.body || [], v = b.map(function (o) { return o.v; }), q = v[0] === 'return' ? 1 : 0;
      if ((v[q] === 'this' || v[q] === t.name) && v[q + 1] === '.') { q += 2; }
      if (!nname(v[q] || '') || v[q + 1] !== '(' || nclose(b, q + 1) !== b.length - 2 || v[b.length - 1] !== ';') { return null; }
      var args = nsplit(b.slice(q + 2, b.length - 2)), hs = t.methods.filter(function (h) { return h.name === v[q] && h.params.length === args.length; });
      if (hs.length !== 1) { return null; }
      if (seen.indexOf(hs[0]) >= 0) { return hs[0] === x && cur === x ? '`' + x.name + '` only calls itself, so it never returns an answer.' : '`' + x.name + '` only hands over to `' + seen.concat(hs[0]).slice(1).map(function (h) { return h.name; }).join('`, then `') + '`, which leads back, so it never returns an answer.'; }
      seen.push(hs[0]); cur = hs[0];
    }
    return null;
  }
  function norm(m, list) {
    CUR = m; var out = {}; Object.keys(m).forEach(function (k) { out[k] = m[k]; });
    out.types = m.types.map(function (t) {
      var c = {}; Object.keys(t).forEach(function (k) { c[k] = t[k]; });
      c.methods = t.methods.slice(); c.ctors = t.ctors.slice();
      list.forEach(function (it) {
        if (it.type !== t.name) { return; }
        function one(x) { KEEP = it.keep || []; var c1 = nmember(t, x, it.params, 0, it.locals === false, it.arith); KEEP = []; c1.err = nstaticCall(t, x) || nloop(t, x); return c1; }
        if (it.method) { c.methods = c.methods.map(function (x) { return x.name === it.method ? one(x) : x; }); }
        else { c.ctors = c.ctors.map(function (x) { return x.params.length === it.ctor ? one(x) : x; }); }
      });
      return c;
    });
    return out;
  }
  function nfind(m, it) {
    var t = null; m.types.forEach(function (o) { if (o.name === it.type) { t = o; } }); if (!t) { return null; }
    return (it.method ? t.methods.filter(function (x) { return x.name === it.method; }) : t.ctors.filter(function (x) { return x.params.length === it.ctor; }))[0] || null;
  }
  /* ---- A small evaluator, so a check can settle a form its patterns cannot read by working the body out for a few inputs.
     J.run(toks, env) runs straight-line statements (declarations and assignments of int, long, boolean and String locals,
     ++ and --, if and else, blocks, return, throw, and print statements stepped over) over whole numbers, booleans, null and string literals, with the
     operators ! - * / % + < <= > >= == != && || and ?:. env.locals holds the parameters and env.fields the fields, read
     as `name` or `this.name`. It returns {ret: value}, {thrown: true} or {done: true}, each with the fields as they end, or null
     for anything else (a call, a loop, an unknown name), which the check then treats as unknown. */
  function run(toks, env) {
    var v = toks.map(function (o) { return o.v; }), i = 0, steps = 0, L = {}, F = {};
    Object.keys(env.locals || {}).forEach(function (k) { L[k] = env.locals[k]; });
    Object.keys(env.fields || {}).forEach(function (k) { F[k] = env.fields[k]; });
    function Bail() {}
    function pk(o) { return v[i + (o || 0)]; }
    function eat(w) { if (v[i] !== w) { throw new Bail(); } i++; }
    function num(x) { if (typeof x !== 'number') { throw new Bail(); } return x; }
    function bool(x) { if (typeof x !== 'boolean') { throw new Bail(); } return x; }
    function int(x) { if (Math.abs(x) > 2147483647) { throw new Bail(); } return x; }
    function getv(nm, fld) { if (!fld && L.hasOwnProperty(nm)) { return L[nm]; } if (F.hasOwnProperty(nm)) { return F[nm]; } throw new Bail(); }
    function setv(nm, fld, val) { if (!fld && L.hasOwnProperty(nm)) { L[nm] = val; } else if (F.hasOwnProperty(nm)) { F[nm] = val; } else { throw new Bail(); } }
    function primary() {
      var w = pk();
      if (w === '(') { i++; var e = expr(); eat(')'); return e; }
      if (/^\d+$/.test(w)) { i++; return int(+w); }
      if (/^-\d+$/.test(w)) { i++; return int(+w); }
      if (w === 'true' || w === 'false') { i++; return w === 'true'; }
      if (w === 'null') { i++; return null; }
      if (/^"[^"\\]*"$/.test(w)) { i++; return { s: w.slice(1, -1) }; }
      if (w === 'this' && pk(1) === '.') { i += 2; var f = pk(); i++; if (pk() === '(') { throw new Bail(); } return getv(f, true); }
      if (nname(w || '')) { i++; if (pk() === '(' || pk() === '.') { throw new Bail(); } return getv(w, false); }
      throw new Bail();
    }
    function unary() { var w = pk(); if (w === '!') { i++; return !bool(unary()); } if (w === '-') { i++; return int(-num(unary())); } if (w === '+') { i++; return num(unary()); } return primary(); }
    function mul() { var a = unary(); for (;;) { var w = pk(); if (w !== '*' && w !== '/' && w !== '%') { return a; } i++; var b = num(unary()); num(a); if (w !== '*' && b === 0) { throw new Bail(); } a = int(w === '*' ? a * b : w === '/' ? Math.trunc(a / b) : a % b); } }
    function str(x) { return x === null ? 'null' : typeof x === 'object' ? x.s : String(x); }
    function add() { var a = mul(); for (;;) { var w = pk(); if (w !== '+' && w !== '-') { return a; } i++; var b = mul(); if (w === '+' && (typeof a === 'object' || typeof b === 'object')) { a = { s: str(a) + str(b) }; } else { a = int(w === '+' ? num(a) + num(b) : num(a) - num(b)); } } }
    function rel() { var a = add(), w = pk(); if (w === '<' || w === '<=' || w === '>' || w === '>=') { i++; var b = num(add()); num(a); return w === '<' ? a < b : w === '<=' ? a <= b : w === '>' ? a > b : a >= b; } return a; }
    function eq() { var a = rel(); for (;;) { var w = pk(); if (w !== '==' && w !== '!=') { return a; } i++; var b = rel(); if (typeof a === 'object' || typeof b === 'object' || typeof a !== typeof b) { throw new Bail(); } a = w === '==' ? a === b : a !== b; } }
    function and() { var a = eq(); while (pk() === '&&') { i++; var b = eq(); a = bool(a) && bool(b); } return a; }
    function or() { var a = and(); while (pk() === '||') { i++; var b = and(); a = bool(a) || bool(b); } return a; }
    function expr() { var c = or(); if (pk() !== '?') { return c; } i++; var a = expr(); eat(':'); var b = expr(); return bool(c) ? a : b; }
    var TYPES = ['int', 'long', 'boolean', 'var', 'String'];
    /* runs one statement; returns a result object to stop, or null to go on */
    function stmt(live) {
      if (++steps > 500) { throw new Bail(); }
      var w = pk();
      if (w === ';') { i++; return null; }
      if (w === '{') { i++; var r = null; while (pk() !== '}') { if (pk() === undefined) { throw new Bail(); } var q = stmt(live && !r); r = r || q; } i++; return r; }
      if (w === 'if') { i++; eat('('); var c = bool(expr()); eat(')'); var r1 = stmt(live && c), r2 = null; if (pk() === 'else') { i++; r2 = stmt(live && !c); } return c ? r1 : r2; }
      if (w === 'return') { i++; var e = pk() === ';' ? undefined : expr(); eat(';'); return live ? (e === undefined ? { done: true } : { ret: e }) : null; }
      /* printing changes no field or local, so System.out.print and println statements are stepped over */
      if (w === 'System' && pk(1) === '.' && pk(2) === 'out' && pk(3) === '.' && (pk(4) === 'println' || pk(4) === 'print') && pk(5) === '(') { var dp = 0; i += 5; do { if (pk() === undefined) { throw new Bail(); } if (pk() === '(') { dp++; } else if (pk() === ')') { dp--; } i++; } while (dp > 0); eat(';'); return null; }
      if (w === 'throw') { i++; while (pk() !== ';') { if (pk() === undefined) { throw new Bail(); } i++; } i++; return live ? { thrown: true } : null; }
      var k0 = i; if (w === 'final') { i++; w = pk(); }
      if (TYPES.indexOf(w) >= 0 && nname(pk(1) || '')) {
        i++;
        for (;;) { var nm = pk(); i++; var val; if (pk() === '=') { i++; val = expr(); } if (live) { L[nm] = val; } else if (!L.hasOwnProperty(nm)) { L[nm] = undefined; } if (pk() === ',') { i++; continue; } eat(';'); return null; }
      }
      i = k0;
      var fld = false; if (w === 'this' && pk(1) === '.') { fld = true; i += 2; }
      if (w === '++' || w === '--') { i++; var n0 = pk(); i++; eat(';'); if (live) { setv(n0, false, int(num(getv(n0, false)) + (w === '++' ? 1 : -1))); } return null; }
      var n1 = pk(); if (!nname(n1 || '')) { throw new Bail(); } i++;
      var op = pk();
      if (op === '++' || op === '--') { i++; eat(';'); if (live) { setv(n1, fld, int(num(getv(n1, fld)) + (op === '++' ? 1 : -1))); } return null; }
      if (/^([+\-*\/%]?=)$/.test(op)) {
        i++; var rv = expr(); eat(';');
        if (live) { var cur = op === '=' ? rv : null; if (op !== '=') { var a = getv(n1, fld); if (op === '+=' && (typeof a === 'object' || typeof rv === 'object')) { cur = { s: str(a) + str(rv) }; } else { var bb = num(rv); num(a); if ((op === '/=' || op === '%=') && bb === 0) { throw new Bail(); } cur = int(op === '+=' ? a + bb : op === '-=' ? a - bb : op === '*=' ? a * bb : op === '/=' ? Math.trunc(a / bb) : a % bb); } } setv(n1, fld, cur); }
        return null;
      }
      throw new Bail();
    }
    try {
      var out = null; while (i < v.length) { var r = stmt(!out); out = out || r; }
      if (out && out.ret !== undefined && out.ret !== null && typeof out.ret === 'object') { out.ret = out.ret.s; }
      if (!out || out.done) { out = { done: true }; }
      out.fields = F; return out;
    } catch (e) { if (e instanceof Bail) { return null; } throw e; }
  }
  /* settles a body over several inputs: true when every outcome is the expected one, false when one is not, null when the
     evaluator cannot work one of them out. Each case is [env, check(outcome)]. */
  function decide(toks, cases) {
    var all = true;
    for (var k = 0; k < cases.length; k++) { var o = run(toks, cases[k][0]); if (!o) { return null; } if (!cases[k][1](o)) { all = false; } }
    return all;
  }
  /* ---- Whole-class scans (F3d). A misconception the checks can see in the declarations, or anywhere in the class, is
     detected there whatever else the checker could not follow, so a check fails it positively (J.sure). */
  function nmembers(t) { return t ? t.methods.concat(t.ctors) : []; }
  /* x and every method of its type that it calls by its simple name, this.name or Type.name, followed transitively */
  function nreach(t, x) {
    var out = [x], k = 0;
    while (k < out.length) { var b = out[k++].body || [];
      b.forEach(function (o, q) { if (!nname(o.v) || !b[q + 1] || b[q + 1].v !== '(') { return; } var pv = q ? b[q - 1].v : '';
        if (pv === 'new' || (pv === '.' && !(q >= 2 && (b[q - 2].v === 'this' || b[q - 2].v === t.name) && (q < 3 || b[q - 3].v !== '.')))) { return; }
        t.methods.forEach(function (h) { if (h.name === o.v && out.indexOf(h) < 0) { out.push(h); } }); }); }
    return out;
  }
  /* the token sequence seq anywhere in the file: a member body, a field initializer or an enum constant's arguments */
  function nanywhere(m, seq) {
    return m.types.some(function (t) { return nmembers(t).some(function (x) { return J.has(x.body || [], seq) >= 0; }) || t.fields.some(function (f) { return J.has(f.init || [], seq) >= 0; }) || (t.constants || []).some(function (c) { return J.has(c.args || [], seq) >= 0; }); });
  }
  /* the declared type of name w in member x of type t: a parameter, a local declared in the body (a `var` local from a
     String literal counts as String), or a field */
  function ntypeOf(t, x, w) {
    var p = (x.params || []).filter(function (q) { return q.name === w; })[0]; if (p) { return p.type; }
    var b = x.body || [];
    for (var k = 1; k < b.length; k++) { if (b[k].v !== w || !b[k + 1] || ['=', ';', ',', ':', ')'].indexOf(b[k + 1].v) < 0) { continue; } var pv = b[k - 1].v;
      if (pv === 'var') { return b[k + 1].v === '=' && b[k + 2] && /^"/.test(b[k + 2].v) ? 'String' : null; }
      if (pv === ']' || pv === '>') { return null; } if (PRIM.indexOf(pv) >= 0 || (nname(pv) && pv !== 'return')) { return pv; } }
    var f = J.field(t, w); return f ? f.type : null;
  }
  var SMETH = ['trim', 'strip', 'stripLeading', 'stripTrailing', 'toLowerCase', 'toUpperCase', 'substring', 'concat', 'replace', 'replaceAll', 'replaceFirst', 'intern', 'repeat', 'formatted'];
  /* String comparisons with == or != anywhere in type t (COS-R5-EQ-01, COE-R5-DEQ-01): an operand that is a String literal,
     a String parameter, local or field, or a call that returns a String (a method of t declared String, a String method
     such as trim(), String.valueOf/join/format, or toString()). A comparison with null tests the reference on purpose and
     is left out. Each result names the member and, when one side is a literal or a String constant, its text. */
  function nstrEq(t) {
    var out = [], KS = KEEP; KEEP = []; var cs = nconsts(t, false); KEEP = KS;
    nmembers(t).forEach(function (x) {
      var b = x.body || [];
      function lhs(k) { var j = k - 1; for (;;) { if (j < 0) { return null; } if (nshut(b[j].v)) { var d = 0; for (; j >= 0; j--) { if (nshut(b[j].v)) { d++; } else if (nopen(b[j].v)) { d--; if (d === 0) { break; } } } if (j < 0) { return null; } if (j > 0 && nname(b[j - 1].v)) { j--; } } if (j > 0 && b[j - 1].v === '.') { j -= 2; continue; } return b.slice(j, k); } }
      function rhs(k) { var j = k + 1; if (!b[j] || b[j].v === 'new') { return null; }
        for (;;) { if (nopen(b[j].v)) { j = nclose(b, j); if (j < 0) { return null; } } else if (nname(b[j].v) && b[j + 1] && b[j + 1].v === '(') { j = nclose(b, j + 1); if (j < 0) { return null; } }
          if (b[j + 1] && b[j + 1].v === '.' && b[j + 2]) { j += 2; continue; } return b.slice(k + 1, j + 1); } }
      function kind(ts) {
        if (!ts || !ts.length) { return null; } var v = ts.map(function (o) { return o.v; }), n = v.length;
        if (n === 1 && v[0] === 'null') { return 'null'; }
        if (n === 1 && /^"/.test(v[0])) { return { s: v[0].slice(1, -1) }; }
        if (v[0] === '(' && v[n - 1] === ')' && nclose(ts, 0) === n - 1) { return kind(ts.slice(1, -1)); }
        var nm = n === 1 ? v[0] : (n === 3 && (v[0] === 'this' || v[0] === t.name) && v[1] === '.' ? v[2] : null);
        if (nm && nname(nm)) { if (n === 1 && ntypeOf(t, x, nm) !== 'String') { return null; } if (n === 3 && (J.field(t, nm) || {}).type !== 'String') { return null; } return cs.hasOwnProperty(nm) && nstr(cs[nm].v) ? { s: cs[nm].v.slice(1, -1) } : { s: null }; }
        if (v[n - 1] !== ')') { return null; }
        var o = n - 1, d = 0; for (; o >= 0; o--) { if (nshut(v[o])) { d++; } else if (nopen(v[o])) { d--; if (d === 0) { break; } } }
        var meth = v[o - 1], qual = o >= 2 && v[o - 2] === '.' ? v.slice(0, o - 2) : null;
        if (!qual || (qual.length === 1 && (qual[0] === 'this' || qual[0] === t.name))) { return t.methods.some(function (h) { return h.name === meth && h.type === 'String'; }) ? { s: null } : null; }
        if (SMETH.indexOf(meth) >= 0 || meth === 'toString' || (qual.join('') === 'String' && ['valueOf', 'join', 'format', 'copyValueOf'].indexOf(meth) >= 0)) { return { s: null }; }
        return null;
      }
      b.forEach(function (o, k) { if (o.v !== '==' && o.v !== '!=') { return; } var l = kind(lhs(k)), r = kind(rhs(k));
        if (l === 'null' || r === 'null' || !(l || r)) { return; }
        var s = l && l.s != null ? l.s : r && r.s != null ? r.s : null;
        out.push({ op: o.v, member: x.name || t.name, text: s, p: o.p }); });
    });
    return out;
  }
  /* a throw inside a try whose catch catches it (IllegalArgumentException or a supertype) and does not throw again: the
     method then refuses nothing (COE-R5-ENC-01) */
  var CATCHALL = ['IllegalArgumentException', 'RuntimeException', 'Exception', 'Throwable'];
  function nswallow(b) {
    for (var k = 0; k < b.length; k++) {
      if (b[k].v !== 'try' || !b[k + 1] || b[k + 1].v !== '{') { continue; } var e = nclose(b, k + 1); if (e < 0) { continue; }
      if (J.has(b.slice(k + 2, e), ['throw']) < 0) { continue; }
      for (var q = e + 1; b[q] && b[q].v === 'catch' && b[q + 1] && b[q + 1].v === '(';) { var pe = nclose(b, q + 1); if (pe < 0 || !b[pe + 1] || b[pe + 1].v !== '{') { break; } var ce = nclose(b, pe + 1); if (ce < 0) { break; }
        var tys = J.vals(b.slice(q + 2, pe)); if (tys.some(function (w) { return CATCHALL.indexOf(w) >= 0; }) && J.has(b.slice(pe + 2, ce), ['throw']) < 0) { return true; } q = ce + 1; }
    }
    return false;
  }
  /* a `default` label in a switch over enum type t (switch (this), or on a parameter or local of type t), anywhere in t;
     a switch nested inside it is skipped (COE-R5-ENUMS-01) */
  function nenumDefault(t) {
    return nmembers(t).some(function (x) { var b = x.body || [];
      for (var k = 0; k + 1 < b.length; k++) {
        if (b[k].v !== 'switch' || b[k + 1].v !== '(') { continue; } var e = nclose(b, k + 1); if (e < 0 || !b[e + 1] || b[e + 1].v !== '{') { continue; }
        var sel = J.vals(b.slice(k + 2, e)); if (!(sel.length === 1 && (sel[0] === 'this' || ntypeOf(t, x, sel[0]) === t.name))) { continue; }
        var ce = nclose(b, e + 1);
        for (var q = e + 2; q < ce; q++) { if (b[q].v === 'switch' && b[q + 1] && b[q + 1].v === '(') { var e2 = nclose(b, q + 1); q = e2 >= 0 && b[e2 + 1] && b[e2 + 1].v === '{' ? nclose(b, e2 + 1) : q; continue; }
          if (b[q].v === 'default' && b[q + 1] && (b[q + 1].v === '->' || b[q + 1].v === ':')) { return true; } }
      } return false; });
  }
  /* Fail open (F3c ruling, narrowed per goal by F3d): what the checker cannot follow never blocks the learner. A check
     that answers with a limit ticks its goal. A failing check that reads a member body (it is listed in a norm item's
     reads) also ticks when that member is unresolved, or when another check of its goal answered with a limit; the
     feedback then says the form was accepted unchecked. A check that reads no member body (a declaration, a modifier,
     or a whole-class scan) is independent: its result always stands, whatever else is unresolved. Wrong logic a check
     detects positively always fails: such a check returns J.sure(reason), which keeps its reason in every case, and a
     member that cannot compile or never returns (see nstaticCall, nloop) fails the checks that read it. */
  var NOTE = 'This practice editor cannot fully check this form, so it is accepted unchecked. That is its limit, not your mistake.';
  var SURE = null;
  if (typeof J === 'object' && J) {
    J.sure = function (s) { SURE = s; return s; };
    J.wasSure = function (r) { return typeof r === 'string' && r === SURE; };
    J.run = run; J.decide = decide;
    J.reach = nreach; J.anywhere = nanywhere; J.strEq = nstrEq; J.swallow = nswallow; J.enumDefault = nenumDefault; J.typeOf = ntypeOf;
    /* a check's result, settled by the evaluator: a form worked out right everywhere passes, one worked out wrong fails
       positively (keeping the check's own reason when it gave one), and a failing one it cannot work out is not
       disproved, so it fails open */
    J.settle = function (r, toks, cases, msg) { if (J.wasSure(r)) { return r; } var d = decide(toks, cases); if (d === true) { return true; } if (d === false) { return J.sure(typeof r === 'string' ? r : msg); } return r === true || r instanceof Problem ? r : J.limit('a form this checker cannot work out', toks.length ? toks[0].p : 0); };
  }
  var grade0 = MJ.grade;
  MJ.grade = function (x) {
    var m0 = x.m, ck0 = x.cfg && x.cfg.checks, open = false;
    if (x.cfg && x.cfg.norm && x.m && ck0) {
      try {
        var mm = norm(m0, x.cfg.norm), bad = {}, err = {}, rd = {};
        x.cfg.norm.forEach(function (it) { var mem = nfind(mm, it); (it.reads || []).forEach(function (i) { rd[i] = 1; }); if (!mem) { return; } (it.reads || []).forEach(function (i) { if (mem.err) { err[i] = err[i] || mem.err; } else if (mem.unresolved) { bad[i] = 1; } }); });
        x.m = mm;
        var res = ck0.map(function (c, i) {
          if (err[i]) { return { r: err[i], sure: true }; }
          var r; SURE = null; try { r = c.test(mm, J); } catch (e) { r = false; }
          return { r: r, sure: typeof r === 'string' && r === SURE };
        });
        var limGoal = {}; res.forEach(function (o, i) { if (o.r instanceof Problem) { limGoal[ck0[i].goal] = 1; } });
        x.cfg.checks = ck0.map(function (c, i) {
          var o = res[i], r = o.r;
          /* per goal (F3d): only a check that reads a member body can fail open; an independent check always stands */
          if (r !== true && (r instanceof Problem || (!o.sure && rd[i] && (bad[i] || limGoal[c.goal])))) { open = true; r = true; }
          return { goal: c.goal, label: c.label, fail: c.fail, test: function () { return r; } };
        });
      } catch (e) { x.m = m0; x.cfg.checks = ck0; }
    }
    try {
      var out = grade0(x);
      if (open && typeof out === 'string' && x.cfg.goals.every(function (g) { return x.g[g]; })) { out = MJ.md(NOTE); }
      return out;
    } finally { x.m = m0; if (ck0) { x.cfg.checks = ck0; } }
  };
  return { norm: norm, fold: nfold, run: run };
})();
