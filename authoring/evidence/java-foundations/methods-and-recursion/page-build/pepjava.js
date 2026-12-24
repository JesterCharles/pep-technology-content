/* PEP practice Java subset: lexer, parser, checker and tree-walking interpreter.
   Offline and deterministic. Anything outside the subset is reported as a practice-editor limit. */
var PepJava = (function () {
  'use strict';
  var KEYWORDS = ['class','public','private','protected','static','final','void','int','long','double','boolean','char','if','else','while','do','for','return','new','true','false','null','break','continue','this','throw','try','catch','finally','String'];
  var UNSUPPORTED_KW = ['switch','case','default','interface','enum','extends','implements','abstract','synchronized','instanceof','import','package','var','float','short','byte','record','yield','super','throws','assert','native','volatile','transient','goto','const','strictfp','sealed','permits','lambda'];
  function CompileError(line, message, kind, extra) { this.line = line; this.message = message; this.kind = kind || 'error'; this.extra = extra || []; }
  function Limit(line, message) { return new CompileError(line, message, 'limit'); }

  /* ---------- lexer ---------- */
  function lex(src) {
    var toks = [], i = 0, line = 1, n = src.length;
    function push(t, v, extra) { var o = { t: t, v: v, line: line }; if (extra) for (var k in extra) o[k] = extra[k]; toks.push(o); }
    while (i < n) {
      var c = src[i];
      if (c === '\n') { line++; i++; continue; }
      if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
      if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
      if (c === '/' && src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++; } if (i >= n) throw new CompileError(line, 'unclosed comment'); i += 2; continue; }
      if (/[A-Za-z_$]/.test(c)) {
        var j = i; while (j < n && /[A-Za-z0-9_$]/.test(src[j])) j++;
        var w = src.slice(i, j); i = j;
        if (KEYWORDS.indexOf(w) >= 0) push('kw', w); else push('id', w);
        continue;
      }
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1]))) {
        var k = i; while (k < n && /[0-9_]/.test(src[k])) k++;
        var isD = false;
        if (src[k] === '.' && /[0-9]/.test(src[k + 1] || '')) { isD = true; k++; while (k < n && /[0-9_]/.test(src[k])) k++; }
        else if (src[k] === '.' && !/[A-Za-z_]/.test(src[k + 1] || '')) { isD = true; k++; }
        if (src[k] === 'e' || src[k] === 'E') { isD = true; k++; if (src[k] === '+' || src[k] === '-') k++; while (k < n && /[0-9]/.test(src[k])) k++; }
        var text = src.slice(i, k).replace(/_/g, '');
        if (src[k] === 'L' || src[k] === 'l') { k++; push('long', text); }
        else if (src[k] === 'd' || src[k] === 'D') { k++; push('double', text); }
        else if (src[k] === 'f' || src[k] === 'F') { throw Limit(line, 'float values are not supported in this practice editor; use double'); }
        else if (isD) push('double', text);
        else push('int', text);
        i = k; continue;
      }
      if (c === '"') {
        var s = '', p = i + 1;
        if (src.slice(i, i + 3) === '"""') throw Limit(line, 'text blocks are not supported in this practice editor');
        while (p < n && src[p] !== '"') {
          if (src[p] === '\n') throw new CompileError(line, 'unclosed string literal');
          if (src[p] === '\\') { s += esc(src[p + 1], line); p += 2; } else { s += src[p]; p++; }
        }
        if (p >= n) throw new CompileError(line, 'unclosed string literal');
        push('str', s); i = p + 1; continue;
      }
      if (c === "'") {
        var ch, q = i + 1;
        if (src[q] === '\\') { ch = esc(src[q + 1], line); q += 2; } else { ch = src[q]; q++; }
        if (src[q] !== "'" || ch === undefined || ch === "'") throw new CompileError(line, 'unclosed character literal');
        push('char', ch.charCodeAt(0)); i = q + 1; continue;
      }
      var ops = ['>>>=','<<=','>>=','>>>','++','--','+=','-=','*=','/=','%=','==','!=','<=','>=','&&','||','->','::','<<','>>','&=','|=','^='];
      var m = null;
      for (var o = 0; o < ops.length; o++) if (src.substr(i, ops[o].length) === ops[o]) { m = ops[o]; break; }
      if (m) {
        if (['->','::','<<','>>','>>>','<<=','>>=','>>>=','&=','|=','^='].indexOf(m) >= 0) throw Limit(line, 'the operator ' + m + ' is not supported in this practice editor');
        push('op', m); i += m.length; continue;
      }
      if ('+-*/%<>=!?:;,.(){}[]'.indexOf(c) >= 0) { push('op', c); i++; continue; }
      if ('&|^~@'.indexOf(c) >= 0) throw Limit(line, 'the symbol ' + c + ' is not supported in this practice editor');
      throw new CompileError(line, "illegal character: '" + c + "'");
    }
    push('eof', '');
    return toks;
  }
  function esc(c, line) {
    var map = { n: '\n', t: '\t', '\\': '\\', '"': '"', "'": "'", r: '\r', '0': '\0', b: '\b', f: '\f', s: ' ' };
    if (c in map) return map[c];
    throw new CompileError(line, 'illegal escape character in this practice editor');
  }

  /* ---------- parser ---------- */
  function Parser(toks) { this.toks = toks; this.p = 0; }
  Parser.prototype = {
    peek: function (k) { return this.toks[this.p + (k || 0)]; },
    next: function () { return this.toks[this.p++]; },
    is: function (v, k) { var t = this.peek(k); return t && (t.t === 'op' || t.t === 'kw') && t.v === v; },
    eat: function (v) { if (this.is(v)) return this.next(); return null; },
    expect: function (v) {
      if (this.is(v)) return this.next();
      var t = this.peek(); var prev = this.toks[this.p - 1] || t;
      var line = (v === ';' || v === ')' || v === ']') ? prev.line : t.line;
      throw new CompileError(line, "'" + v + "' expected");
    },
    ident: function () { var t = this.peek(); if (t.t === 'id') return this.next(); if (t.t === 'kw' && UNSUPPORTED_KW.indexOf(t.v) >= 0) throw unsupportedKw(t); throw new CompileError(t.line, '<identifier> expected'); },
    checkUnsupported: function () { var t = this.peek(); if (t.t === 'id' && UNSUPPORTED_KW.indexOf(t.v) >= 0) throw unsupportedKw(t); },
    unit: function () {
      var classes = [];
      while (this.peek().t !== 'eof') { this.checkUnsupported(); classes.push(this.classDecl()); }
      if (!classes.length) throw new CompileError(1, 'class, interface, enum, or record expected');
      return { classes: classes };
    },
    mods: function () {
      var m = { line: this.peek().line };
      for (;;) {
        this.checkUnsupported();
        if (this.eat('public')) m.pub = true; else if (this.eat('private')) m.priv = true; else if (this.eat('protected')) m.prot = true;
        else if (this.eat('static')) m.stat = true; else if (this.eat('final')) m.fin = true; else break;
      }
      return m;
    },
    classDecl: function () {
      var mods = this.mods();
      var start = this.peek();
      if (!this.eat('class')) { this.checkUnsupported(); throw new CompileError(start.line, 'class, interface, enum, or record expected'); }
      var name = this.ident();
      this.checkUnsupported();
      if (this.peek().t === 'id' && (this.peek().v === 'extends' || this.peek().v === 'implements')) throw unsupportedKw(this.peek());
      this.expect('{');
      var c = { name: name.v, line: name.line, pub: !!mods.pub, fields: [], methods: [], ctors: [] };
      while (!this.is('}')) {
        if (this.peek().t === 'eof') throw new CompileError(this.peek().line, 'reached end of file while parsing');
        this.member(c);
      }
      c.endLine = this.expect('}').line;
      return c;
    },
    member: function (c) {
      var mods = this.mods();
      if (this.is('class')) throw Limit(this.peek().line, 'nested classes are not supported in this practice editor');
      if (this.peek().t === 'id' && this.peek().v === c.name && this.is('(', 1)) {
        var nm = this.next();
        var params = this.params();
        var body = this.block();
        c.ctors.push({ name: c.name, params: params, body: body, line: nm.line, mods: mods });
        return;
      }
      var typeTok = this.peek();
      var type = this.type(true);
      var name = this.ident();
      if (this.is('(')) {
        var ps = this.params();
        this.checkUnsupported();
        if (this.peek().t === 'id' && this.peek().v === 'throws') throw unsupportedKw(this.peek());
        var b = this.block();
        c.methods.push({ name: name.v, type: type, params: ps, body: b, line: name.line, stat: !!mods.stat, mods: mods, cls: c.name, endLine: b.endLine });
        return;
      }
      if (type === 'void') throw new CompileError(typeTok.line, "'(' expected");
      var init = null;
      if (this.eat('=')) init = this.is('{') ? this.arrayInit() : this.expr();
      c.fields.push({ name: name.v, type: type, init: init, stat: !!mods.stat, fin: !!mods.fin, line: name.line });
      while (this.eat(',')) {
        var n2 = this.ident(); var i2 = null; if (this.eat('=')) i2 = this.expr();
        c.fields.push({ name: n2.v, type: type, init: i2, stat: !!mods.stat, fin: !!mods.fin, line: n2.line });
      }
      this.expect(';');
    },
    params: function () {
      this.expect('(');
      var ps = [];
      if (!this.is(')')) {
        do { this.eat('final'); var t = this.type(false); if (this.is('.') && this.is('.', 1)) throw Limit(this.peek().line, 'varargs parameters are not supported in this practice editor'); var nm = this.ident(); while (this.is('[') && this.is(']', 1)) { this.next(); this.next(); t += '[]'; } ps.push({ type: t, name: nm.v, line: nm.line }); } while (this.eat(','));
      }
      this.expect(')');
      return ps;
    },
    isTypeStart: function () {
      var t = this.peek();
      if (t.t === 'kw' && ['int','long','double','boolean','char','String','void'].indexOf(t.v) >= 0) return true;
      return false;
    },
    type: function (allowVoid) {
      var t = this.peek(), base;
      this.checkUnsupported();
      if (t.t === 'kw' && ['int','long','double','boolean','char','String'].indexOf(t.v) >= 0) base = this.next().v;
      else if (t.t === 'kw' && t.v === 'void') { if (!allowVoid) throw new CompileError(t.line, "'void' type not allowed here"); this.next(); return 'void'; }
      else if (t.t === 'id') { base = this.next().v; if (this.is('<')) throw Limit(t.line, 'generic types are not supported in this practice editor'); if (this.is('.')) throw Limit(t.line, 'qualified type names are not supported in this practice editor'); }
      else throw new CompileError(t.line, '<identifier> expected');
      while (this.is('[') && this.is(']', 1)) { this.next(); this.next(); base += '[]'; }
      return base;
    },
    block: function () {
      var open = this.expect('{');
      var stmts = [];
      while (!this.is('}')) {
        if (this.peek().t === 'eof') throw new CompileError(this.peek().line, 'reached end of file while parsing');
        stmts.push(this.stmt());
      }
      var close = this.expect('}');
      return { k: 'block', body: stmts, line: open.line, endLine: close.line };
    },
    looksLikeDecl: function () {
      var save = this.p;
      try {
        this.eat('final');
        var t = this.peek();
        if (!(t.t === 'id' || (t.t === 'kw' && ['int','long','double','boolean','char','String'].indexOf(t.v) >= 0))) return false;
        this.type(false);
        return this.peek().t === 'id';
      } catch (e) { return false; } finally { this.p = save; }
    },
    stmt: function () {
      var t = this.peek();
      this.checkUnsupported();
      if (this.is('{')) return this.block();
      if (this.is(';')) { this.next(); return { k: 'empty', line: t.line }; }
      if (this.eat('if')) {
        this.expect('('); var cond = this.expr(); this.expect(')');
        var th = this.stmt(); var el = null; if (this.eat('else')) el = this.stmt();
        return { k: 'if', cond: cond, then: th, els: el, line: t.line };
      }
      if (this.eat('while')) { this.expect('('); var c = this.expr(); this.expect(')'); return { k: 'while', cond: c, body: this.stmt(), line: t.line }; }
      if (this.eat('do')) { var b = this.stmt(); this.expect('while'); this.expect('('); var dc = this.expr(); this.expect(')'); this.expect(';'); return { k: 'do', cond: dc, body: b, line: t.line }; }
      if (this.eat('for')) {
        this.expect('(');
        if (this.looksLikeDecl()) {
          var save = this.p; this.eat('final'); var ft = this.type(false); var fn = this.ident();
          if (this.eat(':')) { var it = this.expr(); this.expect(')'); return { k: 'foreach', type: ft, name: fn.v, iter: it, body: this.stmt(), line: t.line }; }
          this.p = save;
        }
        var init = [];
        if (!this.is(';')) { if (this.looksLikeDecl()) init.push(this.localDecl()); else { do { init.push({ k: 'expr', e: this.expr(), line: t.line }); } while (this.eat(',')); } }
        this.expect(';');
        var fc = this.is(';') ? null : this.expr(); this.expect(';');
        var upd = []; if (!this.is(')')) { do { upd.push(this.expr()); } while (this.eat(',')); }
        this.expect(')');
        return { k: 'for', init: init, cond: fc, update: upd, body: this.stmt(), line: t.line };
      }
      if (this.eat('return')) { var v = this.is(';') ? null : this.expr(); this.expect(';'); return { k: 'return', e: v, line: t.line }; }
      if (this.eat('break')) { if (this.peek().t === 'id') throw Limit(t.line, 'labeled break is not supported in this practice editor'); this.expect(';'); return { k: 'break', line: t.line }; }
      if (this.eat('continue')) { if (this.peek().t === 'id') throw Limit(t.line, 'labeled continue is not supported in this practice editor'); this.expect(';'); return { k: 'continue', line: t.line }; }
      if (this.eat('throw')) { var te = this.expr(); this.expect(';'); return { k: 'throw', e: te, line: t.line }; }
      if (this.eat('try')) {
        if (this.is('(')) throw Limit(t.line, 'try-with-resources is not supported in this practice editor');
        var tb = this.block(); var catches = [];
        while (this.eat('catch')) { this.expect('('); var ct = this.ident(); if (this.is('|')) throw Limit(t.line, 'multi-catch is not supported in this practice editor'); var cn = this.ident(); this.expect(')'); catches.push({ type: ct.v, name: cn.v, body: this.block(), line: ct.line }); }
        var fin = null; if (this.eat('finally')) fin = this.block();
        if (!catches.length && !fin) throw new CompileError(t.line, "'catch' or 'finally' expected");
        return { k: 'try', body: tb, catches: catches, fin: fin, line: t.line };
      }
      if (this.is('else')) throw new CompileError(t.line, "'else' without 'if'");
      if (this.is('class')) throw Limit(t.line, 'local classes are not supported in this practice editor');
      if (this.looksLikeDecl()) { var d = this.localDecl(); this.expect(';'); return d; }
      var e = this.expr();
      if (!(e.k === 'assign' || e.k === 'call' || e.k === 'new' || e.k === 'incdec')) throw new CompileError(t.line, 'not a statement');
      this.expect(';');
      return { k: 'expr', e: e, line: t.line };
    },
    localDecl: function () {
      var t = this.peek(); var fin = !!this.eat('final');
      var type = this.type(false); var decls = [];
      do {
        var nm = this.ident(); var vt = type;
        while (this.is('[') && this.is(']', 1)) { this.next(); this.next(); vt += '[]'; }
        var init = null;
        if (this.eat('=')) init = this.is('{') ? this.arrayInit() : this.expr();
        decls.push({ name: nm.v, type: vt, init: init, line: nm.line });
      } while (this.eat(','));
      return { k: 'local', decls: decls, fin: fin, line: t.line };
    },
    arrayInit: function () {
      var t = this.expect('{'); var items = [];
      if (!this.is('}')) { do { if (this.is('}')) break; items.push(this.is('{') ? this.arrayInit() : this.expr()); } while (this.eat(',')); }
      this.expect('}');
      return { k: 'arrinit', items: items, line: t.line };
    },
    expr: function () { return this.assign(); },
    assign: function () {
      var left = this.ternary();
      var t = this.peek();
      if (t.t === 'op' && ['=','+=','-=','*=','/=','%='].indexOf(t.v) >= 0) {
        this.next();
        if (!(left.k === 'name' || left.k === 'field' || left.k === 'index')) throw new CompileError(t.line, 'unexpected type');
        var right = this.is('{') ? this.arrayInit() : this.assign();
        return { k: 'assign', op: t.v, target: left, value: right, line: t.line };
      }
      return left;
    },
    ternary: function () {
      var c = this.bin(0);
      if (this.is('?')) { var t = this.next(); var a = this.ternary(); this.expect(':'); var b = this.ternary(); return { k: 'cond', cond: c, a: a, b: b, line: t.line }; }
      return c;
    },
    bin: function (level) {
      var levels = [['||'], ['&&'], ['==','!='], ['<','>','<=','>='], ['+','-'], ['*','/','%']];
      if (level >= levels.length) return this.unary();
      var left = this.bin(level + 1);
      for (;;) {
        var t = this.peek();
        if (t.t === 'id' && t.v === 'instanceof') throw unsupportedKw(t);
        if (t.t === 'op' && levels[level].indexOf(t.v) >= 0) { this.next(); var right = this.bin(level + 1); left = { k: 'bin', op: t.v, a: left, b: right, line: t.line }; }
        else return left;
      }
    },
    unary: function () {
      var t = this.peek();
      if (t.t === 'op' && (t.v === '!' || t.v === '-' || t.v === '+')) { this.next(); return { k: 'unary', op: t.v, e: this.unary(), line: t.line }; }
      if (t.t === 'op' && (t.v === '++' || t.v === '--')) { this.next(); var target = this.unary(); return { k: 'incdec', op: t.v, prefix: true, target: target, line: t.line }; }
      if (this.is('(') && this.peek(1).t === 'kw' && ['int','long','double','char','boolean'].indexOf(this.peek(1).v) >= 0 && this.is(')', 2)) {
        this.next(); var ct = this.next().v; this.next();
        return { k: 'cast', type: ct, e: this.unary(), line: t.line };
      }
      if (this.is('(') && this.peek(1).t === 'kw' && this.peek(1).v === 'String' && this.is(')', 2)) throw Limit(t.line, 'reference casts are not supported in this practice editor');
      return this.postfix();
    },
    postfix: function () {
      var e = this.primary();
      for (;;) {
        var t = this.peek();
        if (this.is('.')) {
          this.next(); var nm = this.peek();
          if (nm.t === 'kw' && nm.v === 'class') throw Limit(nm.line, 'class literals are not supported in this practice editor');
          nm = this.ident();
          if (this.is('(')) e = { k: 'call', obj: e, name: nm.v, args: this.args(), line: nm.line };
          else e = { k: 'field', obj: e, name: nm.v, line: nm.line };
        } else if (this.is('[')) { this.next(); var ix = this.expr(); this.expect(']'); e = { k: 'index', arr: e, idx: ix, line: t.line }; }
        else if (t.t === 'op' && (t.v === '++' || t.v === '--')) { this.next(); e = { k: 'incdec', op: t.v, prefix: false, target: e, line: t.line }; }
        else return e;
      }
    },
    args: function () { this.expect('('); var a = []; if (!this.is(')')) { do { a.push(this.expr()); } while (this.eat(',')); } this.expect(')'); return a; },
    primary: function () {
      var t = this.peek();
      if (t.t === 'int') { this.next(); return { k: 'lit', type: 'int', v: t.v, line: t.line }; }
      if (t.t === 'long') { this.next(); return { k: 'lit', type: 'long', v: t.v, line: t.line }; }
      if (t.t === 'double') { this.next(); return { k: 'lit', type: 'double', v: Number(t.v), line: t.line }; }
      if (t.t === 'str') { this.next(); return { k: 'lit', type: 'String', v: t.v, line: t.line }; }
      if (t.t === 'char') { this.next(); return { k: 'lit', type: 'char', v: t.v, line: t.line }; }
      if (this.eat('true')) return { k: 'lit', type: 'boolean', v: true, line: t.line };
      if (this.eat('false')) return { k: 'lit', type: 'boolean', v: false, line: t.line };
      if (this.eat('null')) return { k: 'lit', type: 'null', v: null, line: t.line };
      if (this.eat('this')) { if (this.is('(')) throw Limit(t.line, 'this(...) constructor calls are not supported in this practice editor'); return { k: 'this', line: t.line }; }
      if (this.eat('(')) { var e = this.expr(); this.expect(')'); return { k: 'paren', e: e, line: t.line }; }
      if (this.eat('new')) {
        var bt = this.peek(); var base;
        if (bt.t === 'kw' && ['int','long','double','boolean','char','String'].indexOf(bt.v) >= 0) base = this.next().v;
        else base = this.ident().v;
        if (this.is('<')) throw Limit(t.line, 'generic types are not supported in this practice editor');
        if (this.is('[')) {
          var dims = [], extra = 0;
          while (this.is('[')) { this.next(); if (this.is(']')) { this.next(); extra++; } else { if (extra) throw new CompileError(t.line, "']' expected"); dims.push(this.expr()); this.expect(']'); } }
          var full = base; for (var q = 0; q < dims.length + extra; q++) full += '[]';
          if (!dims.length) { if (!this.is('{')) throw new CompileError(t.line, 'array dimension missing'); return { k: 'newarr', type: full, init: this.arrayInit(), line: t.line }; }
          if (dims.length > 1) throw Limit(t.line, 'multi-dimensional arrays are not supported in this practice editor');
          return { k: 'newarr', type: full, size: dims[0], line: t.line };
        }
        var as = this.args();
        if (this.is('{')) throw Limit(t.line, 'anonymous classes are not supported in this practice editor');
        return { k: 'new', type: base, args: as, line: t.line };
      }
      if (t.t === 'id') {
        if (UNSUPPORTED_KW.indexOf(t.v) >= 0) throw unsupportedKw(t);
        this.next();
        if (this.is('(')) return { k: 'call', obj: null, name: t.v, args: this.args(), line: t.line };
        if (this.is('->')) throw Limit(t.line, 'lambdas are not supported in this practice editor');
        return { k: 'name', name: t.v, line: t.line };
      }
      if (t.t === 'kw' && t.v === 'String') { this.next(); this.expect('.'); var sm = this.ident(); return { k: 'call', obj: { k: 'name', name: 'String', line: t.line, isType: true }, name: sm.v, args: this.args(), line: t.line }; }
      if (t.t === 'eof') throw new CompileError(t.line, 'reached end of file while parsing');
      throw new CompileError(t.line, 'illegal start of expression');
    }
  };
  function unsupportedKw(t) { return Limit(t.line, "'" + t.v + "' is not supported in this practice editor"); }

  /* ---------- types ---------- */
  var NUM_RANK = { char: 0, int: 1, long: 2, double: 3 };
  function isNum(t) { return t in NUM_RANK; }
  function isPrim(t) { return isNum(t) || t === 'boolean'; }
  function isRef(t) { return !isPrim(t) && t !== 'void'; }
  function widens(from, to) {
    if (from === to) return true;
    if (from === 'null') return isRef(to);
    if (isNum(from) && isNum(to)) { if (to === 'char') return false; if (from === 'char') return true; return NUM_RANK[from] < NUM_RANK[to]; }
    if (to === 'Object') return isRef(from);
    return false;
  }
  function binNum(a, b) { if (a === 'double' || b === 'double') return 'double'; if (a === 'long' || b === 'long') return 'long'; return 'int'; }
  function sig(m) { return m.name + '(' + m.params.map(function (p) { return p.type; }).join(',') + ')'; }

  /* ---------- library ---------- */
  var LIB = {
    'Math.max': [['int','int','int'],['long','long','long'],['double','double','double']],
    'Math.min': [['int','int','int'],['long','long','long'],['double','double','double']],
    'Math.abs': [['int','int'],['long','long'],['double','double']],
    'Math.sqrt': [['double','double']], 'Math.pow': [['double','double','double']],
    'String.valueOf': [['int','String'],['long','String'],['double','String'],['char','String'],['boolean','String'],['char[]','String']],
    'Integer.parseInt': [['String','int']]
  };
  var STRING_METHODS = {
    length: [[], 'int'], charAt: [['int'], 'char'], isEmpty: [[], 'boolean'], toUpperCase: [[], 'String'], toLowerCase: [[], 'String'],
    equals: [['Object'], 'boolean'], substring: [[['int'], 'String'], [['int','int'], 'String']], indexOf: [[['char'], 'int'], [['String'], 'int']],
    toCharArray: [[], 'char[]'], trim: [[], 'String'], contains: [['String'], 'boolean'], equalsIgnoreCase: [['String'], 'boolean'], repeat: [['int'], 'String']
  };
  var EXCEPTIONS = ['IllegalArgumentException', 'ArithmeticException', 'ArrayIndexOutOfBoundsException', 'StringIndexOutOfBoundsException', 'NullPointerException', 'RuntimeException', 'Exception', 'StackOverflowError', 'IllegalStateException', 'NumberFormatException', 'IndexOutOfBoundsException'];
  var EXC_PARENT = { IllegalArgumentException: 'RuntimeException', NumberFormatException: 'IllegalArgumentException', ArithmeticException: 'RuntimeException', ArrayIndexOutOfBoundsException: 'IndexOutOfBoundsException', StringIndexOutOfBoundsException: 'IndexOutOfBoundsException', IndexOutOfBoundsException: 'RuntimeException', NullPointerException: 'RuntimeException', IllegalStateException: 'RuntimeException', RuntimeException: 'Exception', Exception: 'Throwable', StackOverflowError: 'Error', Error: 'Throwable' };
  function excIs(cls, target) { for (var c = cls; c; c = EXC_PARENT[c]) if (c === target) return true; return target === 'Throwable'; }

  /* ---------- checker ---------- */
  function Checker(unit, opts) {
    this.unit = unit; this.opts = opts || {}; this.errors = []; this.classes = {};
    var self = this;
    unit.classes.forEach(function (c) {
      if (self.classes[c.name]) self.err(c.line, 'duplicate class: ' + c.name);
      self.classes[c.name] = c;
    });
  }
  Checker.prototype = {
    err: function (line, msg, extra) { this.errors.push(new CompileError(line, msg, 'error', extra)); },
    limit: function (line, msg) { this.errors.push(Limit(line, msg)); },
    knownType: function (t, line) {
      var base = t.replace(/\[\]/g, '');
      if (isPrim(base) || base === 'String' || base === 'void' || this.classes[base]) return true;
      this.err(line, 'cannot find symbol', ['symbol:   class ' + base]);
      return false;
    },
    run: function () {
      var self = this;
      var file = this.opts.file || 'Main';
      this.unit.classes.forEach(function (c) {
        if (c.pub && c.name !== file) self.err(c.line, 'class ' + c.name + ' is public, should be declared in a file named ' + c.name + '.java');
        var seen = {};
        c.fields.forEach(function (f) {
          if (seen['f:' + f.name]) self.err(f.line, 'variable ' + f.name + ' is already defined in class ' + c.name);
          seen['f:' + f.name] = true;
          self.knownType(f.type, f.line);
        });
        c.methods.forEach(function (m) {
          var erasure = m.name + '(' + m.params.map(function (p) { return p.type; }).join(',') + ')';
          if (seen['m:' + erasure]) self.err(m.line, 'method ' + erasure + ' is already defined in class ' + c.name);
          seen['m:' + erasure] = true;
          self.knownType(m.type, m.line); m.params.forEach(function (p) { self.knownType(p.type, p.line); });
        });
      });
      this.unit.classes.forEach(function (c) {
        self.cls = c;
        c.fields.forEach(function (f) {
          if (f.init) { self.method = { stat: f.stat, name: '<field>', params: [] }; self.scopes = [{}]; self.assignable(f.init, f.type, f.line); }
        });
        c.ctors.forEach(function (k) { self.checkBody(c, { name: c.name, type: 'void', params: k.params, body: k.body, stat: false, ctor: true, line: k.line }); });
        c.methods.forEach(function (m) { self.checkBody(c, m); });
      });
      var mainCls = this.unit.classes.filter(function (c) { return c.methods.some(function (m) { return m.name === 'main' && m.stat && m.params.length === 1 && m.params[0].type === 'String[]' && m.type === 'void'; }); });
      this.mainClass = mainCls[0] || null;
      return this.errors;
    },
    checkBody: function (c, m) {
      var self = this;
      this.method = m; this.scopes = [{}];
      m.params.forEach(function (p) { self.scopes[0][p.name] = { type: p.type, assigned: true, line: p.line }; });
      var completes = this.block(m.body, true);
      if (completes && m.type !== 'void' && !m.ctor) this.err(m.body.endLine, 'missing return statement');
    },
    lookup: function (name) {
      for (var i = this.scopes.length - 1; i >= 0; i--) if (this.scopes[i][name]) return this.scopes[i][name];
      return null;
    },
    declare: function (d, type) {
      if (this.lookup(d.name)) { this.err(d.line, 'variable ' + d.name + ' is already defined in method ' + this.methodLabel()); return; }
      this.scopes[this.scopes.length - 1][d.name] = { type: type, assigned: !!d.init, line: d.line };
    },
    methodLabel: function () { var m = this.method; return m.name + '(' + m.params.map(function (p) { return p.type; }).join(',') + ')'; },
    block: function (b, newScope) {
      if (newScope !== false) this.scopes.push({});
      var completes = true, reported = false;
      for (var i = 0; i < b.body.length; i++) {
        if (!completes && !reported) { this.err(b.body[i].line, 'unreachable statement'); reported = true; }
        completes = this.stmt(b.body[i]) && completes;
      }
      if (newScope !== false) this.scopes.pop();
      return completes;
    },
    snapshot: function () { return this.scopes.map(function (s) { var o = {}; for (var k in s) o[k] = s[k].assigned; return o; }); },
    restore: function (snap) { var self = this; snap.forEach(function (s, i) { for (var k in s) if (self.scopes[i] && self.scopes[i][k]) self.scopes[i][k].assigned = s[k]; }); },
    merge: function (a, b) { return a.map(function (s, i) { var o = {}; for (var k in s) o[k] = s[k] && b[i][k]; return o; }); },
    constTrue: function (e) { return e && e.k === 'lit' && e.v === true; },
    stmt: function (s) {
      var self = this;
      switch (s.k) {
        case 'block': return this.block(s);
        case 'empty': return true;
        case 'local':
          s.decls.forEach(function (d) {
            self.knownType(d.type, d.line);
            if (d.init) self.assignable(d.init, d.type, d.line);
            self.declare(d, d.type);
          });
          return true;
        case 'expr': this.expr(s.e, true); return true;
        case 'if': {
          this.cond(s.cond);
          var before = this.snapshot();
          var a = this.stmt(this.scoped(s.then));
          var afterThen = this.snapshot();
          this.restore(before);
          var b = true;
          if (s.els) { b = this.stmt(this.scoped(s.els)); var afterElse = this.snapshot(); this.restore(!a ? afterElse : (!b ? afterThen : this.merge(afterThen, afterElse))); }
          else this.restore(this.merge(before, afterThen).map(function (x, i) { return a ? x : before[i]; }));
          return s.els ? (a || b) : true;
        }
        case 'while': {
          this.cond(s.cond); var snap = this.snapshot();
          this.loopDepth = (this.loopDepth || 0) + 1; var hadBreak = this.breaks; this.breaks = false;
          this.stmt(this.scoped(s.body));
          var broke = this.breaks; this.breaks = hadBreak; this.loopDepth--;
          this.restore(snap);
          return !(this.constTrue(s.cond) && !broke);
        }
        case 'do': {
          this.loopDepth = (this.loopDepth || 0) + 1; var hb = this.breaks; this.breaks = false;
          this.stmt(this.scoped(s.body)); var br = this.breaks; this.breaks = hb; this.loopDepth--;
          this.cond(s.cond); return !(this.constTrue(s.cond) && !br);
        }
        case 'for': {
          this.scopes.push({});
          s.init.forEach(function (x) { self.stmt(x); });
          if (s.cond) this.cond(s.cond);
          var sn = this.snapshot();
          this.loopDepth = (this.loopDepth || 0) + 1; var hb2 = this.breaks; this.breaks = false;
          this.stmt(this.scoped(s.body));
          s.update.forEach(function (u) { self.expr(u, true); });
          var br2 = this.breaks; this.breaks = hb2; this.loopDepth--;
          this.restore(sn); this.scopes.pop();
          return !(!s.cond && !br2);
        }
        case 'foreach': {
          var it = this.expr(s.iter);
          if (it && !/\[\]$/.test(it)) this.err(s.line, 'for-each not applicable to expression type', ['required: array or java.lang.Iterable', 'found:    ' + it]);
          else if (it && !widens(it.slice(0, -2), s.type)) this.err(s.line, 'incompatible types: ' + it.slice(0, -2) + ' cannot be converted to ' + s.type);
          this.scopes.push({}); this.declare({ name: s.name, line: s.line, init: true }, s.type);
          this.loopDepth = (this.loopDepth || 0) + 1; var hb3 = this.breaks;
          this.stmt(this.scoped(s.body)); this.breaks = hb3; this.loopDepth--;
          this.scopes.pop(); return true;
        }
        case 'return': {
          var m = this.method;
          if (m.type === 'void' || m.ctor) { if (s.e) { this.expr(s.e); this.err(s.line, 'incompatible types: unexpected return value'); } }
          else if (!s.e) this.err(s.line, 'incompatible types: missing return value');
          else this.assignable(s.e, m.type, s.line);
          return false;
        }
        case 'break': if (!this.loopDepth) this.err(s.line, 'break outside switch or loop'); this.breaks = true; return false;
        case 'continue': if (!this.loopDepth) this.err(s.line, 'continue outside of loop'); return false;
        case 'throw': {
          var tt = this.expr(s.e);
          if (tt && EXCEPTIONS.indexOf(tt) < 0) this.err(s.line, 'incompatible types: ' + tt + ' cannot be converted to Throwable');
          if (tt === 'Exception') this.limit(s.line, 'checked exceptions are not supported in this practice editor; throw a RuntimeException subclass');
          return false;
        }
        case 'try': {
          var t1 = this.block(s.body); var any = t1;
          s.catches.forEach(function (c) {
            if (EXCEPTIONS.indexOf(c.type) < 0) self.err(c.line, 'cannot find symbol', ['symbol:   class ' + c.type]);
            self.scopes.push({}); self.declare({ name: c.name, line: c.line, init: true }, 'exc:' + c.type);
            any = self.block(c.body) || any; self.scopes.pop();
          });
          if (s.fin) { var f = this.block(s.fin); if (!f) return false; }
          return any;
        }
      }
      return true;
    },
    scoped: function (s) { return s.k === 'block' ? s : { k: 'block', body: [s], line: s.line, endLine: s.line }; },
    cond: function (e) {
      var t = this.expr(e);
      if (t && t !== 'boolean') this.err(e.line, 'incompatible types: ' + t + ' cannot be converted to boolean');
    },
    assignable: function (e, type, line) {
      if (e.k === 'arrinit') {
        if (!/\[\]$/.test(type)) { this.err(line, 'illegal initializer for ' + type); return; }
        var self = this, el = type.slice(0, -2);
        e.type = type; e.items.forEach(function (it) { self.assignable(it, el, it.line); });
        return;
      }
      var t = this.expr(e);
      if (!t) return;
      if (t === 'void') { this.err(e.line, 'incompatible types: void cannot be converted to ' + type); return; }
      if (widens(t, type)) return;
      if (this.constFits(e, t, type)) { e.narrowTo = type; return; }
      if (isNum(t) && isNum(type)) this.err(line, 'incompatible types: possible lossy conversion from ' + t + ' to ' + type);
      else this.err(line, 'incompatible types: ' + t + ' cannot be converted to ' + type);
    },
    constFits: function (e, from, to) {
      if (from !== 'int' || to !== 'char') return false;
      var v = this.constValue(e);
      return typeof v === 'number' && v >= 0 && v <= 0xFFFF;
    },
    constValue: function (e) {
      if (e.k === 'lit' && (e.type === 'int' || e.type === 'char')) return Number(e.v);
      if (e.k === 'paren') return this.constValue(e.e);
      if (e.k === 'unary' && e.op === '-') { var v = this.constValue(e.e); return v === undefined ? undefined : -v; }
      if (e.k === 'bin' && ['+','-','*'].indexOf(e.op) >= 0) { var a = this.constValue(e.a), b = this.constValue(e.b); if (a === undefined || b === undefined) return undefined; return e.op === '+' ? a + b : e.op === '-' ? a - b : a * b; }
      return undefined;
    },
    staticCtx: function () { return this.method && this.method.stat; },
    expr: function (e, asStmt) {
      var t = this.expr0(e, asStmt);
      e.type = t;
      return t;
    },
    expr0: function (e, asStmt) {
      var self = this, t, a, b;
      switch (e.k) {
        case 'lit': return e.type;
        case 'paren': return this.expr(e.e);
        case 'this': if (this.staticCtx()) this.err(e.line, 'non-static variable this cannot be referenced from a static context'); return this.cls.name;
        case 'name': {
          var v = this.lookup(e.name);
          if (v) {
            if (!v.assigned && !e.lhs) this.err(e.line, 'variable ' + e.name + ' might not have been initialized');
            e.local = true; return v.type.indexOf('exc:') === 0 ? v.type.slice(4) : v.type;
          }
          var f = this.findField(this.cls, e.name);
          if (f) {
            if (!f.stat && this.staticCtx()) { this.err(e.line, 'non-static variable ' + e.name + ' cannot be referenced from a static context'); return f.type; }
            e.field = f; e.fieldCls = this.cls.name; return f.type;
          }
          if (this.classes[e.name] || e.name === 'Math' || e.name === 'System' || e.name === 'Integer' || e.isType) { e.typeRef = e.name; return 'class:' + e.name; }
          this.err(e.line, 'cannot find symbol', ['symbol:   variable ' + e.name, 'location: class ' + this.cls.name]);
          return null;
        }
        case 'field': {
          if (e.obj.k === 'name' && e.obj.name === 'System' && !this.lookup('System') && (e.name === 'out' || e.name === 'err')) { e.sysout = e.name; return 'PrintStream'; }
          var ot = this.expr(e.obj);
          if (!ot) return null;
          if (/\[\]$/.test(ot)) { if (e.name === 'length') { e.arrlen = true; return 'int'; } this.err(e.line, 'cannot find symbol', ['symbol:   variable ' + e.name]); return null; }
          if (ot.indexOf('class:') === 0) {
            var cn = ot.slice(6), cc = this.classes[cn];
            if (cn === 'Integer' && (e.name === 'MAX_VALUE' || e.name === 'MIN_VALUE')) { e.constv = e.name === 'MAX_VALUE' ? 2147483647 : -2147483648; return 'int'; }
            if (cn === 'Math' && e.name === 'PI') { e.constv = Math.PI; return 'double'; }
            var sf = cc && this.findField(cc, e.name);
            if (!sf) { this.err(e.line, 'cannot find symbol', ['symbol:   variable ' + e.name, 'location: class ' + cn]); return null; }
            if (!sf.stat) { this.err(e.line, 'non-static variable ' + e.name + ' cannot be referenced from a static context'); return sf.type; }
            e.field = sf; e.fieldCls = cn; e.staticRef = true; return sf.type;
          }
          var oc = this.classes[ot];
          if (!oc) { if (ot === 'String') this.err(e.line, 'cannot find symbol', ['symbol:   variable ' + e.name, 'location: class String']); else this.limit(e.line, 'this field access is not supported in this practice editor'); return null; }
          var of = this.findField(oc, e.name);
          if (!of) { this.err(e.line, 'cannot find symbol', ['symbol:   variable ' + e.name, 'location: variable of type ' + ot]); return null; }
          e.field = of; e.fieldCls = ot; return of.type;
        }
        case 'index': {
          var at = this.expr(e.arr), it = this.expr(e.idx);
          if (it && !widens(it, 'int')) this.err(e.line, isNum(it) ? 'incompatible types: possible lossy conversion from ' + it + ' to int' : 'incompatible types: ' + it + ' cannot be converted to int');
          if (at && !/\[\]$/.test(at)) { this.err(e.line, 'array required, but ' + at + ' found'); return null; }
          return at ? at.slice(0, -2) : null;
        }
        case 'unary': {
          t = this.expr(e.e); if (!t) return null;
          if (e.op === '!') { if (t !== 'boolean') { this.err(e.line, "bad operand type " + t + " for unary operator '!'"); return null; } return 'boolean'; }
          if (!isNum(t)) { this.err(e.line, "bad operand type " + t + " for unary operator '" + e.op + "'"); return null; }
          return t === 'char' ? 'int' : t;
        }
        case 'incdec': {
          this.lvalue(e.target); t = this.expr(e.target);
          if (t && !isNum(t)) { this.err(e.line, "bad operand type " + t + " for unary operator '" + e.op + "'"); return null; }
          return t;
        }
        case 'cast': {
          t = this.expr(e.e); if (!t) return null;
          if (e.type === 'boolean' ? t !== 'boolean' : !isNum(t)) { this.err(e.line, 'incompatible types: ' + t + ' cannot be converted to ' + e.type); return null; }
          return e.type;
        }
        case 'bin': {
          a = this.expr(e.a); b = this.expr(e.b);
          if (!a || !b) return null;
          if (a === 'void' || b === 'void') { this.err(e.line, "'void' type not allowed here"); return null; }
          var op = e.op;
          if (op === '+' && (a === 'String' || b === 'String')) { e.concat = true; return 'String'; }
          if (['-','*','/','%','+'].indexOf(op) >= 0) { if (isNum(a) && isNum(b)) { e.nt = binNum(a, b); return e.nt; } return this.badBin(e, a, b); }
          if (['<','>','<=','>='].indexOf(op) >= 0) { if (isNum(a) && isNum(b)) { e.nt = binNum(a, b); return 'boolean'; } return this.badBin(e, a, b); }
          if (op === '&&' || op === '||') { if (a === 'boolean' && b === 'boolean') return 'boolean'; return this.badBin(e, a, b); }
          if (op === '==' || op === '!=') {
            if (isNum(a) && isNum(b)) { e.nt = binNum(a, b); return 'boolean'; }
            if (a === 'boolean' && b === 'boolean') return 'boolean';
            if (isRef(a) && isRef(b)) {
              if ((a === 'String' && b !== 'null') || (b === 'String' && a !== 'null')) this.limit(e.line, 'comparing Strings with ' + op + ' compares references, which this practice editor does not model; use equals() to compare text');
              e.refeq = true; return 'boolean';
            }
            if (isRef(a) !== isRef(b)) { this.err(e.line, 'incomparable types: ' + a + ' and ' + b); return null; }
            return this.badBin(e, a, b);
          }
          return null;
        }
        case 'cond': {
          this.cond(e.cond); a = this.expr(e.a); b = this.expr(e.b);
          if (!a || !b) return null;
          if (a === b) return a;
          if (isNum(a) && isNum(b)) return binNum(a, b);
          if (a === 'null') return b; if (b === 'null') return a;
          this.limit(e.line, 'this mix of conditional operand types is not supported in this practice editor'); return null;
        }
        case 'assign': {
          this.lvalue(e.target);
          var tt = this.expr(e.target);
          if (e.target.k === 'name' && e.target.local) { var lv = this.lookup(e.target.name); if (lv) lv.assigned = true; }
          if (!tt) { if (e.value.k !== 'arrinit') this.expr(e.value); return null; }
          if (e.op === '=') { this.assignable(e.value, tt, e.line); return tt; }
          var vt = this.expr(e.value); if (!vt) return null;
          if (e.op === '+=' && tt === 'String') { e.concat = true; return tt; }
          if (!isNum(tt) || !isNum(vt)) { this.err(e.line, "bad operand types for binary operator '" + e.op.charAt(0) + "'", ['first type:  ' + tt, 'second type: ' + vt]); return null; }
          e.nt = binNum(tt, vt); return tt;
        }
        case 'arrinit': this.err(e.line, 'illegal start of expression'); return null;
        case 'newarr': {
          if (e.init) { this.assignable(e.init, e.type, e.line); return e.type; }
          var st = this.expr(e.size); if (st && !widens(st, 'int')) this.err(e.line, 'incompatible types: possible lossy conversion from ' + st + ' to int');
          this.knownType(e.type, e.line); return e.type;
        }
        case 'new': {
          var argTypes = e.args.map(function (x) { return self.expr(x); });
          if (EXCEPTIONS.indexOf(e.type) >= 0) {
            if (argTypes.length > 1 || (argTypes.length === 1 && argTypes[0] !== 'String' && argTypes[0] !== 'null')) this.limit(e.line, 'this exception constructor is not supported in this practice editor');
            e.exc = true; return e.type;
          }
          if (e.type === 'String') {
            if (argTypes.length === 1 && argTypes[0] === 'char[]') { e.strFromChars = true; return 'String'; }
            this.limit(e.line, 'this String constructor is not supported in this practice editor'); return 'String';
          }
          var nc = this.classes[e.type];
          if (!nc) { this.err(e.line, 'cannot find symbol', ['symbol:   class ' + e.type]); return null; }
          if (argTypes.some(function (x) { return !x; })) return e.type;
          if (!nc.ctors.length) { if (argTypes.length) this.err(e.line, 'constructor ' + nc.name + ' in class ' + nc.name + ' cannot be applied to given types;', ['required: no arguments', 'found:    ' + argTypes.join(',')]); return e.type; }
          var pick = this.resolve(nc.ctors.map(function (k) { return { name: nc.name, params: k.params, decl: k }; }), argTypes, e, 'constructor ' + nc.name);
          if (pick) e.ctor = pick.decl;
          return e.type;
        }
        case 'call': return this.call(e, asStmt);
      }
      return null;
    },
    badBin: function (e, a, b) { this.err(e.line, "bad operand types for binary operator '" + e.op + "'", ['first type:  ' + a, 'second type: ' + b]); return null; },
    lvalue: function (t) {
      if (t.k === 'name') { t.lhs = true; var v = this.lookup(t.name); if (v) return; }
      if (t.k === 'name' || t.k === 'field' || t.k === 'index') return;
      this.err(t.line, 'unexpected type', ['required: variable', 'found:    value']);
    },
    findField: function (c, name) { for (var i = 0; i < c.fields.length; i++) if (c.fields[i].name === name) return c.fields[i]; return null; },
    resolve: function (cands, argTypes, e, label) {
      var appl = cands.filter(function (m) { return m.params.length === argTypes.length && m.params.every(function (p, i) { return widens(argTypes[i], p.type); }); });
      if (!appl.length) {
        var shown = e.name ? e.name + '(' + argTypes.join(',') + ')' : label;
        if (cands.length === 1 && cands[0].params.length === argTypes.length) {
          for (var ai = 0; ai < argTypes.length; ai++) if (!widens(argTypes[ai], cands[0].params[ai].type)) {
            var ft = argTypes[ai], tt2 = cands[0].params[ai].type;
            this.err(e.args && e.args[ai] ? e.args[ai].line : e.line, isNum(ft) && isNum(tt2) ? 'incompatible types: possible lossy conversion from ' + ft + ' to ' + tt2 : 'incompatible types: ' + ft + ' cannot be converted to ' + tt2);
            return null;
          }
        }
        if (cands.length === 1) {
          var m = cands[0];
          var what = label.indexOf('constructor') === 0 ? label + ' in class ' + m.name : 'method ' + m.name + ' in class ' + (m.cls || this.cls.name);
          var reason = m.params.length !== argTypes.length ? 'actual and formal argument lists differ in length' :
            (function () { for (var i = 0; i < argTypes.length; i++) if (!widens(argTypes[i], m.params[i].type)) return 'argument mismatch; ' + (isNum(argTypes[i]) && isNum(m.params[i].type) ? 'possible lossy conversion from ' + argTypes[i] + ' to ' + m.params[i].type : argTypes[i] + ' cannot be converted to ' + m.params[i].type); return ''; })();
          this.err(e.line, what + ' cannot be applied to given types;', ['required: ' + (m.params.length ? m.params.map(function (p) { return p.type; }).join(',') : 'no arguments'), 'found:    ' + (argTypes.length ? argTypes.join(',') : 'no arguments'), 'reason: ' + reason]);
        } else this.err(e.line, 'no suitable ' + (label.indexOf('constructor') === 0 ? 'constructor' : 'method') + ' found for ' + shown);
        return null;
      }
      var most = appl.filter(function (m1) { return appl.every(function (m2) { return m1 === m2 || m1.params.every(function (p, i) { return widens(p.type, m2.params[i].type); }); }); });
      if (most.length !== 1) {
        this.err(e.line, 'reference to ' + (e.name || label) + ' is ambiguous', ['both method ' + sig(appl[0]) + ' in ' + (appl[0].cls || this.cls.name) + ' and method ' + sig(appl[1]) + ' in ' + (appl[1].cls || this.cls.name) + ' match']);
        return null;
      }
      return most[0];
    },
    call: function (e, asStmt) {
      var self = this;
      var argTypes = e.args.map(function (x) { return self.expr(x); });
      if (argTypes.some(function (x) { return !x; })) return null;
      if (argTypes.some(function (x) { return x === 'void'; })) { this.err(e.line, "'void' type not allowed here"); return null; }
      if (e.obj && e.obj.k === 'field' && e.obj.obj.k === 'name' && e.obj.obj.name === 'System' && (e.obj.name === 'out' || e.obj.name === 'err')) {
        if (e.name !== 'println' && e.name !== 'print') { this.limit(e.line, 'System.' + e.obj.name + '.' + e.name + ' is not supported in this practice editor'); return 'void'; }
        if (argTypes.length > 1 || (e.name === 'print' && !argTypes.length)) { this.err(e.line, 'no suitable method found for ' + e.name + '(' + argTypes.join(',') + ')'); return null; }
        e.print = e.obj.name === 'err' ? 'err' : 'out'; e.newline = e.name === 'println'; return 'void';
      }
      var ot = null;
      if (e.obj) {
        if (e.obj.k === 'name' && (e.obj.name === 'Math' || e.obj.name === 'String' || e.obj.name === 'Integer') && !this.lookup(e.obj.name)) ot = 'class:' + e.obj.name;
        else ot = this.expr(e.obj);
        if (!ot) return null;
      }
      if (ot && ot.indexOf('class:') === 0 && !this.classes[ot.slice(6)]) {
        var key = ot.slice(6) + '.' + e.name, lib = LIB[key];
        if (!lib) { this.limit(e.line, key + ' is not supported in this practice editor'); return null; }
        var cands = lib.map(function (s) { return { name: e.name, params: s.slice(0, -1).map(function (t) { return { type: t }; }), ret: s[s.length - 1], cls: ot.slice(6) }; });
        var pick = this.resolve(cands, argTypes, e, 'method ' + e.name);
        if (!pick) return null;
        e.lib = key; e.libSig = pick.params.map(function (p) { return p.type; }); return pick.ret;
      }
      if (ot === 'String') {
        var sm = STRING_METHODS[e.name];
        if (!sm) { this.limit(e.line, 'String.' + e.name + '() is not supported in this practice editor'); return null; }
        var forms = Array.isArray(sm[0][0]) || (sm.length > 1 && Array.isArray(sm[0]) && Array.isArray(sm[1]) && typeof sm[1] !== 'string') ? sm : [sm];
        if (typeof sm[1] === 'string') forms = [sm];
        var sc = forms.map(function (f) { return { name: e.name, params: f[0].map(function (t) { return { type: t }; }), ret: f[1], cls: 'String' }; });
        var sp = this.resolve(sc, argTypes, e, 'method ' + e.name);
        if (!sp) return null;
        e.strMethod = e.name; e.strSig = sp.params.map(function (p) { return p.type; }); return sp.ret;
      }
      if (ot && /\[\]$/.test(ot)) { this.limit(e.line, 'array methods are not supported in this practice editor'); return null; }
      if (ot && ot.indexOf('exc:') === 0) ot = ot.slice(4);
      if (ot && EXCEPTIONS.indexOf(ot) >= 0) { if (e.name === 'getMessage') { e.excMsg = true; return 'String'; } this.limit(e.line, 'this exception method is not supported in this practice editor'); return null; }
      var target = this.cls, viaClass = false, viaObj = false;
      if (ot) { if (ot.indexOf('class:') === 0) { target = this.classes[ot.slice(6)]; viaClass = true; } else { target = this.classes[ot]; viaObj = true; } }
      if (!target) { this.limit(e.line, 'this method call is not supported in this practice editor'); return null; }
      var ms = target.methods.filter(function (m) { return m.name === e.name; });
      if (!ms.length) { this.err(e.line, 'cannot find symbol', ['symbol:   method ' + e.name + '(' + argTypes.join(',') + ')', 'location: class ' + target.name]); return null; }
      var chosen = this.resolve(ms, argTypes, e, 'method ' + e.name);
      if (!chosen) return null;
      if (!chosen.stat && (viaClass || (!viaObj && this.staticCtx()))) { this.err(e.line, 'non-static method ' + sig(chosen) + ' cannot be referenced from a static context'); return chosen.type; }
      e.target = chosen; e.targetCls = target.name;
      if (chosen.type !== 'void' && asStmt) e.discard = true;
      return chosen.type;
    }
  };

  /* ---------- runtime ---------- */
  function JavaThrow(cls, msg, line) { this.cls = cls; this.msg = msg; this.line = line; }
  function Signal(kind, value) { this.kind = kind; this.value = value; }
  function Stop(message) { this.message = message; }
  var hashSeq = 0x1b6d3586;
  function fmtDouble(x) {
    if (Number.isNaN(x)) return 'NaN';
    if (x === Infinity) return 'Infinity'; if (x === -Infinity) return '-Infinity';
    if (x === 0) return (1 / x < 0) ? '-0.0' : '0.0';
    var ax = Math.abs(x);
    if (ax >= 1e-3 && ax < 1e7) { var s = String(x); if (s.indexOf('e') >= 0) s = x.toFixed(20).replace(/0+$/, ''); if (s.indexOf('.') < 0) s += '.0'; return s; }
    var ex = x.toExponential(); var parts = ex.split('e'); var mant = parts[0]; if (mant.indexOf('.') < 0) mant += '.0';
    return mant + 'E' + Number(parts[1]);
  }
  function jstr(v, type) {
    if (v === null || v === undefined) return 'null';
    if (type === 'char') return String.fromCharCode(v);
    if (type === 'double') return fmtDouble(v);
    if (type === 'boolean') return v ? 'true' : 'false';
    if (typeof v === 'bigint') return v.toString();
    if (typeof v === 'number') return String(v);
    if (typeof v === 'string') return v;
    if (v.arr) return (v.elem === 'int' ? '[I' : v.elem === 'char' ? '[C' : v.elem === 'double' ? '[D' : v.elem === 'long' ? '[J' : v.elem === 'boolean' ? '[Z' : '[L' + (v.elem === 'String' ? 'java.lang.String' : v.elem) + ';') + '@' + v.hash.toString(16);
    if (v.obj) return v.cls + '@' + v.hash.toString(16);
    if (v.exc) return 'java.lang.' + v.cls + (v.msg != null ? ': ' + v.msg : '');
    return String(v);
  }
  function defaultValue(t) { if (t === 'int' || t === 'char') return 0; if (t === 'long') return 0n; if (t === 'double') return 0; if (t === 'boolean') return false; return null; }
  function convert(v, from, to) {
    if (from === to || !isNum(to)) return v;
    if (to === 'double') return typeof v === 'bigint' ? Number(v) : Number(v);
    if (to === 'long') { if (from === 'double') { if (Number.isNaN(v)) return 0n; if (v >= 9223372036854775807) return 9223372036854775807n; if (v <= -9223372036854775808) return -9223372036854775808n; return BigInt(Math.trunc(v)); } return BigInt.asIntN(64, BigInt(v)); }
    if (to === 'int') { if (from === 'double') { if (Number.isNaN(v)) return 0; if (v >= 2147483647) return 2147483647; if (v <= -2147483648) return -2147483648; return Math.trunc(v) | 0; } if (from === 'long') return Number(BigInt.asIntN(32, v)); return v | 0; }
    if (to === 'char') { if (from === 'double') return (convert(v, 'double', 'int')) & 0xFFFF; if (from === 'long') return Number(BigInt.asUintN(16, v)); return v & 0xFFFF; }
    return v;
  }
  function Interp(unit, checker, opts) {
    this.unit = unit; this.classes = checker.classes; this.opts = opts || {};
    this.out = []; this.steps = 0; this.maxSteps = this.opts.maxSteps || 200000; this.maxDepth = this.opts.maxDepth || 1000;
    this.frames = []; this.statics = {}; this.depthNow = {}; this.depthMax = {}; this.trace = this.opts.trace ? [] : null; this.maxTrace = this.opts.maxTrace || 3000; this.returnMarks = this.opts.returnMarks ? [] : null;
  }
  Interp.prototype = {
    print: function (s) { this.out.push(s); if (this.out.join('').length > 20000) throw new Stop('output limit reached: the practice editor stops after about 20,000 characters of output'); },
    tick: function (line, kind) {
      if (++this.steps > this.maxSteps) throw new Stop('the program ran more than ' + this.maxSteps.toLocaleString('en-US') + ' steps, so the practice editor stopped it (a real JVM would keep running, for example in an infinite loop)');
      if (this.trace && this.trace.length < this.maxTrace) this.snap(line, kind || 'line');
    },
    snap: function (line, kind, extra) {
      var self = this;
      var ev = { line: line, kind: kind, depth: this.frames.length, out: this.out.join(''), frames: this.frames.map(function (f) { return { name: f.label, line: f.line, vars: self.vars(f) }; }) };
      if (extra) for (var k in extra) ev[k] = extra[k];
      this.trace.push(ev);
    },
    vars: function (f) {
      var list = [];
      f.scopes.forEach(function (s) { for (var k in s) list.push({ name: k, type: s[k].type, value: show(s[k].v, s[k].type) }); });
      return list;
    },
    clsStatics: function (cn) {
      var self = this;
      if (!this.statics[cn]) {
        this.statics[cn] = {};
        var c = this.classes[cn];
        c.fields.forEach(function (f) { if (f.stat) self.statics[cn][f.name] = defaultValue(f.type); });
        var saved = this.frames;
        this.frames = [{ label: cn + '.<clinit>', scopes: [{}], cls: cn, line: c.line }];
        c.fields.forEach(function (f) { if (f.stat && f.init) self.statics[cn][f.name] = self.value(f.init, f.type); });
        this.frames = saved;
      }
      return this.statics[cn];
    },
    run: function (mainCls) {
      var m = mainCls.methods.filter(function (x) { return x.name === 'main' && x.stat; })[0];
      var argsArr = { arr: true, elem: 'String', a: [], hash: hashSeq++ };
      try {
        this.clsStatics(mainCls.name);
        this.invoke(m, mainCls.name, null, [argsArr], m.line);
        return { ok: true, out: this.out.join(''), trace: this.trace };
      } catch (ex) {
        if (ex instanceof JavaThrow) {
          var stackLines = (ex.stack || []).slice(0, 6).map(function (s) { return '\tat ' + s; });
          this.out.push('Exception in thread "main" java.lang.' + ex.cls + (ex.msg != null ? ': ' + ex.msg : '') + '\n' + stackLines.join('\n') + (stackLines.length ? '\n' : ''));
          if (this.trace) this.snap(ex.line, 'exception', { exception: ex.cls });
          return { ok: false, exception: ex.cls, message: ex.msg, line: ex.line, out: this.out.join(''), trace: this.trace };
        }
        if (ex instanceof Stop) return { ok: false, stopped: ex.message, out: this.out.join(''), trace: this.trace };
        if (ex instanceof RangeError) { this.out.push('Exception in thread "main" java.lang.StackOverflowError\n'); return { ok: false, exception: 'StackOverflowError', jsLimit: true, out: this.out.join(''), trace: this.trace }; }
        throw ex;
      }
    },
    throwJ: function (cls, msg, line) { var t = new JavaThrow(cls, msg, line); t.stack = this.stackTrace(line); throw t; },
    stackTrace: function (line) { var fs = this.frames.slice().reverse(); return fs.map(function (f, i) { return f.label.replace('(', '').replace(/\(.*$/, '') + '(Main.java:' + (i === 0 ? line : f.callLine || f.line) + ')'; }); },
    invoke: function (m, cn, self, args, callLine) {
      if (this.frames.length >= this.maxDepth) this.throwJ('StackOverflowError', null, callLine);
      var scope = {};
      m.params.forEach(function (p, i) { scope[p.name] = { v: args[i], type: p.type }; });
      if (this.frames.length) this.frames[this.frames.length - 1].callLine = callLine;
      var frame = { label: cn + '.' + (m.ctor ? '<init>' : m.name), scopes: [scope], cls: cn, self: self, line: m.line, method: m };
      this.frames.push(frame);
      var dk = frame.label; this.depthNow[dk] = (this.depthNow[dk] || 0) + 1; if ((this.depthMax[dk] || 0) < this.depthNow[dk]) this.depthMax[dk] = this.depthNow[dk];
      if (this.trace && this.trace.length < this.maxTrace) this.snap(m.line, 'call');
      try {
        this.execBlock(m.body);
        if (this.trace && this.trace.length < this.maxTrace) this.snap(m.body.endLine, 'return', { ret: m.type === 'void' ? null : undefined });
        return undefined;
      } catch (s) {
        if (s instanceof Signal && s.kind === 'return') {
          if (this.trace && this.trace.length < this.maxTrace) this.snap(frame.line, 'return', { ret: m.type === 'void' ? null : show(s.value, m.type) });
          return s.value;
        }
        throw s;
      } finally { this.frames.pop(); this.depthNow[dk]--; }
    },
    frame: function () { return this.frames[this.frames.length - 1]; },
    execBlock: function (b) {
      var f = this.frame(); f.scopes.push({});
      try { for (var i = 0; i < b.body.length; i++) this.exec(b.body[i]); }
      finally { f.scopes.pop(); }
    },
    find: function (name) { var f = this.frame(); for (var i = f.scopes.length - 1; i >= 0; i--) if (name in f.scopes[i]) return f.scopes[i][name]; return null; },
    exec: function (s) {
      var self = this, f = this.frame();
      if (s.k !== 'block' && s.k !== 'empty') { f.line = s.line; this.tick(s.line); }
      switch (s.k) {
        case 'block': return this.execBlock(s);
        case 'empty': return;
        case 'local': s.decls.forEach(function (d) { f.scopes[f.scopes.length - 1][d.name] = { v: d.init ? self.value(d.init, d.type) : defaultValue(d.type), type: d.type }; }); return;
        case 'expr': this.eval(s.e); return;
        case 'if': if (this.eval(s.cond)) this.exec(s.then); else if (s.els) this.exec(s.els); return;
        case 'while': while (this.eval(s.cond)) { try { this.exec(s.body); } catch (x) { if (x instanceof Signal && x.kind === 'break') break; if (x instanceof Signal && x.kind === 'continue') continue; throw x; } f.line = s.line; this.tick(s.line, 'loop'); } return;
        case 'do': do { try { this.exec(s.body); } catch (x) { if (x instanceof Signal && x.kind === 'break') break; if (x instanceof Signal && x.kind === 'continue') continue; throw x; } f.line = s.line; this.tick(s.line, 'loop'); } while (this.eval(s.cond)); return;
        case 'for': {
          f.scopes.push({});
          try {
            s.init.forEach(function (x) { if (x.k === 'local') x.decls.forEach(function (d) { f.scopes[f.scopes.length - 1][d.name] = { v: d.init ? self.value(d.init, d.type) : defaultValue(d.type), type: d.type }; }); else self.eval(x.e); });
            for (;;) {
              if (s.cond && !this.eval(s.cond)) break;
              try { this.exec(s.body); } catch (x) { if (x instanceof Signal && x.kind === 'break') break; if (!(x instanceof Signal && x.kind === 'continue')) throw x; }
              f.line = s.line; this.tick(s.line, 'loop');
              s.update.forEach(function (u) { self.eval(u); });
            }
          } finally { f.scopes.pop(); }
          return;
        }
        case 'foreach': {
          var arr = this.eval(s.iter); if (arr === null) this.throwJ('NullPointerException', null, s.line);
          var items = arr.a.slice();
          for (var i = 0; i < items.length; i++) {
            f.scopes.push({}); f.scopes[f.scopes.length - 1][s.name] = { v: convert(items[i], arr.elem, s.type), type: s.type };
            try { this.exec(s.body); } catch (x) { if (x instanceof Signal && x.kind === 'break') { f.scopes.pop(); break; } if (!(x instanceof Signal && x.kind === 'continue')) { f.scopes.pop(); throw x; } }
            f.scopes.pop();
          }
          return;
        }
        case 'return': { var rv = s.e ? this.value(s.e, f.method.type) : undefined; if (this.returnMarks) this.returnMarks.push({ node: s, depth: this.frames.length, at: this.trace ? this.trace.length : 0 }); throw new Signal('return', rv); }
        case 'break': throw new Signal('break');
        case 'continue': throw new Signal('continue');
        case 'throw': {
          var ex = this.eval(s.e);
          if (ex === null) this.throwJ('NullPointerException', null, s.line);
          var t = new JavaThrow(ex.cls, ex.msg, s.line); t.stack = this.stackTrace(s.line); throw t;
        }
        case 'try': {
          try { this.execBlock(s.body); }
          catch (x) {
            if (!(x instanceof JavaThrow)) throw x;
            var handler = null;
            for (var c = 0; c < s.catches.length; c++) if (excIs(x.cls, s.catches[c].type)) { handler = s.catches[c]; break; }
            if (!handler) throw x;
            f.scopes.push({}); f.scopes[f.scopes.length - 1][handler.name] = { v: { exc: true, cls: x.cls, msg: x.msg }, type: handler.type };
            try { this.execBlock(handler.body); } finally { f.scopes.pop(); }
          } finally { if (s.fin) this.execBlock(s.fin); }
          return;
        }
      }
    },
    value: function (e, type) {
      if (e.k === 'arrinit') { var self = this, el = type.slice(0, -2); return { arr: true, elem: el, a: e.items.map(function (it) { return self.value(it, el); }), hash: hashSeq++ }; }
      var v = this.eval(e);
      return convert(v, e.narrowTo ? 'int' : e.type, type);
    },
    getField: function (e) {
      if (e.constv !== undefined) return e.constv;
      if (e.field.stat) return this.clsStatics(e.fieldCls)[e.field.name];
      var obj = e.k === 'name' ? this.frame().self : this.eval(e.obj);
      if (obj === null) this.throwJ('NullPointerException', 'Cannot read field "' + e.name + '" because value is null', e.line);
      return obj.f[e.field.name];
    },
    setField: function (e, v) {
      if (e.field.stat) { this.clsStatics(e.fieldCls)[e.field.name] = v; return; }
      var obj = e.k === 'name' ? this.frame().self : this.eval(e.obj);
      if (obj === null) this.throwJ('NullPointerException', 'Cannot assign field "' + e.name + '" because value is null', e.line);
      obj.f[e.field.name] = v;
    },
    arrCheck: function (arr, i, line) {
      if (arr === null) this.throwJ('NullPointerException', 'Cannot load from array because value is null', line);
      if (i < 0 || i >= arr.a.length) this.throwJ('ArrayIndexOutOfBoundsException', 'Index ' + i + ' out of bounds for length ' + arr.a.length, line);
    },
    read: function (t) {
      if (t.k === 'name') { if (t.local) return this.find(t.name).v; return this.getField(t); }
      if (t.k === 'field') return this.getField(t);
      var arr = this.eval(t.arr), i = this.eval(t.idx); this.arrCheck(arr, i, t.line); return arr.a[i];
    },
    write: function (t, v) {
      if (t.k === 'name') { if (t.local) { this.find(t.name).v = v; return; } this.setField(t, v); return; }
      if (t.k === 'field') { this.setField(t, v); return; }
      var arr = this.eval(t.arr), i = this.eval(t.idx); this.arrCheck(arr, i, t.line); arr.a[i] = v;
    },
    arith: function (op, a, b, nt, line) {
      if (nt === 'long') {
        a = BigInt(a); b = BigInt(b);
        if ((op === '/' || op === '%') && b === 0n) this.throwJ('ArithmeticException', '/ by zero', line);
        var r = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : op === '/' ? a / b : a % b;
        return BigInt.asIntN(64, r);
      }
      if (nt === 'double') { a = Number(a); b = Number(b); return op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : op === '/' ? a / b : a % b; }
      if ((op === '/' || op === '%') && b === 0) this.throwJ('ArithmeticException', '/ by zero', line);
      if (op === '+') return (a + b) | 0; if (op === '-') return (a - b) | 0; if (op === '*') return Math.imul(a, b);
      if (op === '/') return (a / b) | 0; return (a % b) | 0;
    },
    eval: function (e) {
      var self = this, a, b;
      switch (e.k) {
        case 'lit': if (e.type === 'int') return Number(e.v) | 0; if (e.type === 'long') return BigInt.asIntN(64, BigInt(e.v)); return e.v;
        case 'paren': return this.eval(e.e);
        case 'this': return this.frame().self;
        case 'name': if (e.typeRef) return null; return this.read(e);
        case 'field': if (e.arrlen) { var ar = this.eval(e.obj); if (ar === null) this.throwJ('NullPointerException', 'Cannot read the array length because value is null', e.line); return ar.a.length; } return this.getField(e);
        case 'index': return this.read(e);
        case 'unary': a = this.eval(e.e); if (e.op === '!') return !a; if (e.op === '+') return convert(a, e.e.type, e.type); return e.type === 'long' ? BigInt.asIntN(64, -a) : e.type === 'double' ? -a : (-convert(a, e.e.type, 'int')) | 0;
        case 'cast': return convert(this.eval(e.e), e.e.type, e.type);
        case 'incdec': {
          var old = this.read(e.target), t = e.target.type;
          var one = t === 'long' ? 1n : 1;
          var nv = e.op === '++' ? old + one : old - one;
          nv = t === 'int' ? nv | 0 : t === 'char' ? nv & 0xFFFF : t === 'long' ? BigInt.asIntN(64, nv) : nv;
          this.write(e.target, nv);
          return e.prefix ? nv : old;
        }
        case 'bin': {
          if (e.op === '&&') return this.eval(e.a) && this.eval(e.b);
          if (e.op === '||') return this.eval(e.a) || this.eval(e.b);
          a = this.eval(e.a); b = this.eval(e.b);
          if (e.concat) return jstr(a, e.a.type) + jstr(b, e.b.type);
          if (e.refeq) return e.op === '==' ? a === b : a !== b;
          if (e.nt) {
            var ca = convert(a, e.a.type, e.nt), cb = convert(b, e.b.type, e.nt);
            switch (e.op) { case '<': return ca < cb; case '>': return ca > cb; case '<=': return ca <= cb; case '>=': return ca >= cb; case '==': return ca === cb || (e.nt === 'double' && ca == cb); case '!=': return ca !== cb; }
            return this.arith(e.op, ca, cb, e.nt, e.line);
          }
          return e.op === '==' ? a === b : a !== b;
        }
        case 'cond': return this.eval(e.cond) ? convert(this.eval(e.a), e.a.type, e.type) : convert(this.eval(e.b), e.b.type, e.type);
        case 'assign': {
          var tt = e.target.type;
          if (e.op === '=') { var v = this.value(e.value, tt); this.write(e.target, v); return v; }
          var cur = this.read(e.target), rhs = this.eval(e.value), res;
          if (e.concat) res = jstr(cur, tt) + jstr(rhs, e.value.type);
          else res = convert(this.arith(e.op.charAt(0), convert(cur, tt, e.nt), convert(rhs, e.value.type, e.nt), e.nt, e.line), e.nt, tt);
          this.write(e.target, res); return res;
        }
        case 'newarr': {
          if (e.init) return this.value(e.init, e.type);
          var n = this.eval(e.size); if (n < 0) this.throwJ('NegativeArraySizeException', String(n), e.line);
          var el = e.type.slice(0, -2), arr = []; for (var i = 0; i < n; i++) arr.push(defaultValue(el));
          return { arr: true, elem: el, a: arr, hash: hashSeq++ };
        }
        case 'new': {
          if (e.exc) return { exc: true, cls: e.type, msg: e.args.length ? this.eval(e.args[0]) : null };
          if (e.strFromChars) { var ca2 = this.eval(e.args[0]); if (ca2 === null) this.throwJ('NullPointerException', null, e.line); return ca2.a.map(function (c) { return String.fromCharCode(c); }).join(''); }
          var c = this.classes[e.type], obj = { obj: true, cls: e.type, f: {}, hash: hashSeq++ };
          c.fields.forEach(function (fd) { if (!fd.stat) obj.f[fd.name] = defaultValue(fd.type); });
          this.clsStatics(e.type);
          var saved = this.frames.length;
          this.frames.push({ label: e.type + '.<init>', scopes: [{}], cls: e.type, self: obj, line: e.line, method: { type: 'void' } });
          try { c.fields.forEach(function (fd) { if (!fd.stat && fd.init) obj.f[fd.name] = self.value(fd.init, fd.type); }); } finally { this.frames.length = saved; }
          if (e.ctor) { var args = e.args.map(function (x, i) { return self.value(x, e.ctor.params[i].type); }); this.invoke({ name: '<init>', ctor: true, type: 'void', params: e.ctor.params, body: e.ctor.body, line: e.ctor.line }, e.type, obj, args, e.line); }
          return obj;
        }
        case 'call': return this.call(e);
      }
      throw new Stop('internal: unsupported expression');
    },
    call: function (e) {
      var self = this;
      if (e.print) {
        var s = e.args.length ? this.eval(e.args[0]) : '';
        var type = e.args.length ? e.args[0].type : 'String';
        var text = (type === 'char[]' && s) ? s.a.map(function (c) { return String.fromCharCode(c); }).join('') : (e.args.length ? jstr(s, type) : '');
        this.print(text + (e.newline ? '\n' : '')); return undefined;
      }
      if (e.lib) {
        var av = e.args.map(function (x, i) { return convert(self.eval(x), x.type, e.libSig[i]); });
        switch (e.lib) {
          case 'Math.max': return av[0] > av[1] ? av[0] : av[1];
          case 'Math.min': return av[0] < av[1] ? av[0] : av[1];
          case 'Math.abs': return e.libSig[0] === 'long' ? (av[0] < 0n ? BigInt.asIntN(64, -av[0]) : av[0]) : e.libSig[0] === 'int' ? (av[0] < 0 ? (-av[0]) | 0 : av[0]) : Math.abs(av[0]);
          case 'Math.sqrt': return Math.sqrt(av[0]);
          case 'Math.pow': return Math.pow(av[0], av[1]);
          case 'String.valueOf': if (e.libSig[0] === 'char[]') return av[0].a.map(function (c) { return String.fromCharCode(c); }).join(''); return jstr(av[0], e.libSig[0]);
          case 'Integer.parseInt': if (av[0] === null || !/^[+-]?\d+$/.test(av[0]) || Number(av[0]) > 2147483647 || Number(av[0]) < -2147483648) this.throwJ('NumberFormatException', av[0] === null ? 'Cannot parse null string: null' : 'For input string: "' + av[0] + '"', e.line); return Number(av[0]) | 0;
        }
      }
      if (e.strMethod) {
        var str = this.eval(e.obj);
        if (str === null) this.throwJ('NullPointerException', 'Cannot invoke "String.' + e.strMethod + '()" because value is null', e.line);
        var sa = e.args.map(function (x, i) { return convert(self.eval(x), x.type, e.strSig[i]); });
        switch (e.strMethod) {
          case 'length': return str.length;
          case 'charAt': if (sa[0] < 0 || sa[0] >= str.length) this.throwJ('StringIndexOutOfBoundsException', (this.opts.jdk17 ? 'String index out of range: ' + sa[0] : 'Index ' + sa[0] + ' out of bounds for length ' + str.length), e.line); return str.charCodeAt(sa[0]);
          case 'isEmpty': return str.length === 0;
          case 'toUpperCase': return str.toUpperCase();
          case 'toLowerCase': return str.toLowerCase();
          case 'equals': { var o = sa[0]; return typeof o === 'string' && o === str; }
          case 'equalsIgnoreCase': return sa[0] !== null && sa[0].toLowerCase() === str.toLowerCase();
          case 'contains': return str.indexOf(sa[0]) >= 0;
          case 'trim': return str.replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, '');
          case 'repeat': if (sa[0] < 0) this.throwJ('IllegalArgumentException', 'count is negative: ' + sa[0], e.line); return str.repeat(sa[0]);
          case 'substring': { var b0 = sa[0], e0 = sa.length > 1 ? sa[1] : str.length; if (b0 < 0 || e0 > str.length || b0 > e0) this.throwJ('StringIndexOutOfBoundsException', 'begin ' + b0 + ', end ' + e0 + ', length ' + str.length, e.line); return str.slice(b0, e0); }
          case 'indexOf': return e.strSig[0] === 'char' ? str.indexOf(String.fromCharCode(sa[0])) : str.indexOf(sa[0]);
          case 'toCharArray': return { arr: true, elem: 'char', a: str.split('').map(function (c) { return c.charCodeAt(0); }), hash: hashSeq++ };
        }
      }
      if (e.excMsg) { var ex = this.eval(e.obj); return ex.msg; }
      var m = e.target, recv = null;
      if (!m.stat) recv = e.obj ? this.eval(e.obj) : this.frame().self;
      if (!m.stat && recv === null) this.throwJ('NullPointerException', 'Cannot invoke "' + e.targetCls + '.' + m.name + '()" because value is null', e.line);
      var args = e.args.map(function (x, i) { return self.value(x, m.params[i].type); });
      this.clsStatics(e.targetCls);
      return this.invoke(m, e.targetCls, recv, args, e.line);
    }
  };
  function show(v, type) {
    if (v === undefined) return '';
    if (type === 'String') return v === null ? 'null' : JSON.stringify(v);
    if (type === 'char') return "'" + String.fromCharCode(v) + "'";
    if (v && v.arr) return v.elem + '[' + v.a.length + '] {' + v.a.map(function (x) { return show(x, v.elem); }).join(', ') + '}' + ' (ref #' + (v.hash % 1000) + ')';
    if (v && v.obj) return v.cls + ' {' + Object.keys(v.f).map(function (k) { return k + '=' + jstr(v.f[k]); }).join(', ') + '} (ref #' + (v.hash % 1000) + ')';
    if (v && v.exc) return v.cls;
    return jstr(v, type);
  }

  function walk(node, fn) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(function (n) { walk(n, fn); }); return; }
    if (node.k) fn(node);
    for (var key in node) {
      if (key === 'type' || key === 'target' || key === 'field' || key === 'ctor' || key === 'decl') continue;
      var v = node[key]; if (v && typeof v === 'object') walk(v, fn);
    }
  }
  function analyze(unit) {
    var methods = [], calls = [];
    unit.classes.forEach(function (c) {
      c.methods.forEach(function (m) {
        var info = { cls: c.name, name: m.name, type: m.type, params: m.params.map(function (p) { return p.type; }), stat: m.stat, line: m.line, node: m };
        methods.push(info);
        walk(m.body, function (n) {
          if (n.k === 'call' && n.target) calls.push({ fromCls: c.name, from: m.name, fromNode: m, to: n.target.name, toCls: n.targetCls, toNode: n.target, viaClass: !!(n.obj && n.obj.typeRef), line: n.line, args: n.args });
        });
      });
    });
    return { methods: methods, calls: calls };
  }
  function compile(src, opts) {
    opts = opts || {};
    var unit;
    try { unit = new Parser(lex(src)).unit(); }
    catch (e) { if (e instanceof CompileError) return { errors: [e] }; throw e; }
    var ch = new Checker(unit, opts);
    var errors;
    try { errors = ch.run(); } catch (e) { if (e instanceof CompileError) return { errors: [e] }; throw e; }
    if (!errors.length && !ch.mainClass) errors = [Limit(1, 'no public static void main(String[] args) method was found to run')];
    var hard = errors.filter(function (x) { return x.kind === 'error'; });
    var limits = errors.filter(function (x) { return x.kind === 'limit'; });
    return { unit: unit, checker: ch, errors: hard.length ? hard : limits, mainClass: ch.mainClass };
  }
  function runSource(src, opts) {
    opts = opts || {};
    var c = compile(src, opts);
    if (c.errors.length) return { compiled: false, errors: c.errors, unit: c.unit };
    var it = new Interp(c.unit, c.checker, opts);
    var r = it.run(c.mainClass);
    r.depthMax = it.depthMax; r.statics = it.statics; r.returnMarks = it.returnMarks; r.analysis = analyze(c.unit);
    r.compiled = true; r.errors = []; r.unit = c.unit; r.checker = c.checker;
    return r;
  }
  function formatError(e, file) { return (file || 'Main.java') + ':' + e.line + ': ' + (e.kind === 'limit' ? 'practice-editor limit: ' : 'error: ') + e.message; }
  return { lex: lex, compile: compile, run: runSource, walk: walk, analyze: analyze, formatError: formatError, fmtDouble: fmtDouble, CompileError: CompileError };
})();
