/* code-highlight@1: offline syntax and bracket-pair colouring layered over an editor textarea.
   The textarea stays the control; an aria-hidden pre above it (pointer-events: none) draws the colours. */
(function (root) {
  'use strict';
  var BR_OPEN = '([{', BR_CLOSE = ')]}';
  function Out() { this.t = []; }
  Out.prototype.add = function (type, text) {
    if (!text) return;
    var t = this.t, last = t[t.length - 1];
    if (last && last[0] === type && type !== 'br') last[1] += text; else t.push([type, text]);
  };
  function words(list) { var o = Object.create(null); list.split(' ').forEach(function (w) { o[w] = 1; }); return o; }
  function re(src, flags) { return new RegExp(src, 'y' + (flags || '')); }
  function at(rx, s, i) { rx.lastIndex = i; var m = rx.exec(s); return m ? m[0] : ''; }
  function isBr(c) { return c !== '' && (BR_OPEN.indexOf(c) >= 0 || BR_CLOSE.indexOf(c) >= 0); }
  var ID = re('[A-Za-z_$\\u00C0-\\uFFFF][\\w$\\u00C0-\\uFFFF]*');
  var NUM = re('(?:0[xX][\\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\\d[\\d_]*(?:\\.(?!\\.)[\\d_]*)?|\\.\\d[\\d_]*)(?:[eE][+-]?\\d[\\d_]*)?)[a-zA-Z]*');
  var WS = re('\\s+');
  function digitStart(s, i) { var c = s[i]; return (c >= '0' && c <= '9') || (c === '.' && s[i + 1] >= '0' && s[i + 1] <= '9'); }
  function lineEnd(s, i) { var j = s.indexOf('\n', i); return j < 0 ? s.length : j; }
  function upto(s, i, end) { var j = s.indexOf(end, i); return j < 0 ? s.length : j + end.length; }
  /* End of a quoted run starting at i (the quote). Backslash escapes; stops before a newline unless multiline. */
  function quoted(s, i, q, multiline, noEscape) {
    for (var j = i + 1; j < s.length; j++) {
      var c = s[j];
      if (c === '\\' && !noEscape) { j++; continue; }
      if (c === q) return j + 1;
      if (c === '\n' && !multiline) return j;
    }
    return s.length;
  }
  function tripleEnd(s, i, q3) {
    for (var j = i + 3; j < s.length; j++) {
      if (s[j] === '\\') { j++; continue; }
      if (s.startsWith(q3, j)) return j + 3;
    }
    return s.length;
  }
  var NONE = Object.create(null);
  function word(s, i, o, kw, types) {
    var w = at(ID, s, i);
    o.add(kw[w] ? 'kw' : (types && (types[w] || isTypeName(w)) ? 'type' : ''), w);
    return i + w.length;
  }
  /* Capitalised names that are not ALL_CAPS constants read as types or components. */
  function isTypeName(w) { return /^[A-Z]/.test(w) && /[a-z]/.test(w); }
  function punct(s, i, o) { var c = s[i]; o.add(isBr(c) ? 'br' : '', c); return i + 1; }

  /* ---- Java ---- */
  var JAVA_KW = words('abstract assert boolean break byte case catch char class const continue default do double else enum ' +
    'extends final finally float for goto if implements import instanceof int interface long native new package private ' +
    'protected public return short static strictfp super switch synchronized this throw throws transient try void volatile ' +
    'while var record yield sealed permits true false null');
  function java(s, o) {
    var i = 0, n = s.length, j, w;
    while (i < n) {
      var c = s[i];
      if (c === '/' && s[i + 1] === '/') { j = lineEnd(s, i); o.add('com', s.slice(i, j)); i = j; }
      else if (c === '/' && s[i + 1] === '*') { j = upto(s, i + 2, '*/'); o.add('com', s.slice(i, j)); i = j; }
      else if (s.startsWith('"""', i)) { j = tripleEnd(s, i, '"""'); o.add('str', s.slice(i, j)); i = j; }
      else if (c === '"' || c === "'") { j = quoted(s, i, c); o.add('str', s.slice(i, j)); i = j; }
      else if (c === '@' && (w = at(ID, s, i + 1))) { o.add(w === 'interface' ? 'kw' : 'type', '@' + w); i += 1 + w.length; }
      else if (digitStart(s, i)) { j = at(NUM, s, i); o.add('num', j); i += j.length; }
      else if (at(ID, s, i)) i = word(s, i, o, JAVA_KW, NONE);
      else if ((w = at(WS, s, i))) { o.add('', w); i += w.length; }
      else i = punct(s, i, o);
    }
  }

  /* ---- JavaScript and JSX ---- */
  var JS_KW = words('break case catch class const continue debugger default delete do else export extends finally for ' +
    'function if import in instanceof let new return super switch this throw try typeof var void while with yield async ' +
    'await of as from static true false null undefined NaN Infinity');
  var JS_VALUE_KW = words('this super true false null undefined NaN Infinity');
  var JSX_NAME = re('[A-Za-z_$][\\w$.:-]*');
  function tagKind(name) { return /^[A-Z]/.test(name) ? 'type' : 'tag'; }
  function jsRegexEnd(s, i) {
    var cls = false;
    for (var j = i + 1; j < s.length; j++) {
      var c = s[j];
      if (c === '\\') { j++; continue; }
      if (c === '\n') return -1;
      if (c === '[') cls = true; else if (c === ']') cls = false;
      else if (c === '/' && !cls) { var f = at(/[a-z]*/y, s, j + 1); return j + 1 + f.length; }
    }
    return -1;
  }
  /* Scans JavaScript from i. With stop, returns just after the '}' that closes an enclosing ${ or { expression. */
  function js(s, i, o, jsx, stop) {
    var n = s.length, depth = 0, expr = true, j, w;
    while (i < n) {
      var c = s[i];
      if (c === '/' && s[i + 1] === '/') { j = lineEnd(s, i); o.add('com', s.slice(i, j)); i = j; continue; }
      if (c === '/' && s[i + 1] === '*') { j = upto(s, i + 2, '*/'); o.add('com', s.slice(i, j)); i = j; continue; }
      if ((w = at(WS, s, i))) { o.add('', w); i += w.length; continue; }
      if (c === '"' || c === "'") { j = quoted(s, i, c); o.add('str', s.slice(i, j)); i = j; expr = false; continue; }
      if (c === '`') { i = jsTemplate(s, i, o, jsx); expr = false; continue; }
      if (c === '/' && expr && (j = jsRegexEnd(s, i)) > 0) { o.add('str', s.slice(i, j)); i = j; expr = false; continue; }
      if (c === '<' && jsx && expr && (s[i + 1] === '>' || at(JSX_NAME, s, i + 1))) { i = jsxElement(s, i, o); expr = false; continue; }
      if (digitStart(s, i)) { w = at(NUM, s, i); o.add('num', w); i += w.length; expr = false; continue; }
      if ((w = at(ID, s, i))) {
        o.add(JS_KW[w] ? 'kw' : isTypeName(w) ? 'type' : '', w); i += w.length;
        expr = !!JS_KW[w] && !JS_VALUE_KW[w];
        continue;
      }
      if (c === '{') depth++;
      if (c === '}') { if (stop && depth === 0) { o.add('br', '}'); return i + 1; } depth--; }
      i = punct(s, i, o);
      expr = c !== ')' && c !== ']' && c !== '}';
    }
    return i;
  }
  function jsTemplate(s, i, o, jsx) {
    var n = s.length, start = i, j = i + 1;
    while (j < n) {
      var c = s[j];
      if (c === '\\') { j += 2; continue; }
      if (c === '`') { j++; break; }
      if (c === '$' && s[j + 1] === '{') {
        o.add('str', s.slice(start, j)); o.add('kw', '$'); o.add('br', '{');
        j = js(s, j + 2, o, jsx, true); start = j; continue;
      }
      j++;
    }
    j = Math.min(j, n); o.add('str', s.slice(start, j));
    return j;
  }
  function jsxElement(s, i, o) {
    var n = s.length, w, j;
    o.add('', '<'); i++;
    if (s[i] === '>') { o.add('', '>'); return jsxChildren(s, i + 1, o); }
    w = at(JSX_NAME, s, i); o.add(tagKind(w), w); i += w.length;
    while (i < n) {
      var c = s[i];
      if ((w = at(WS, s, i))) { o.add('', w); i += w.length; continue; }
      if (c === '/' && s[i + 1] === '>') { o.add('', '/>'); return i + 2; }
      if (c === '>') { o.add('', '>'); return jsxChildren(s, i + 1, o); }
      if (c === '{') { o.add('br', '{'); i = js(s, i + 1, o, true, true); continue; }
      if (c === '"' || c === "'") { j = quoted(s, i, c, true, true); o.add('str', s.slice(i, j)); i = j; continue; }
      if (c === '<') return i;
      if ((w = at(JSX_NAME, s, i))) { o.add('attr', w); i += w.length; continue; }
      i = punct(s, i, o);
    }
    return i;
  }
  function jsxChildren(s, i, o) {
    var n = s.length, w, j;
    while (i < n) {
      var c = s[i];
      if (c === '<' && s[i + 1] === '/') {
        o.add('', '</'); i += 2; w = at(JSX_NAME, s, i); o.add(tagKind(w), w); i += w.length;
        if ((w = at(WS, s, i))) { o.add('', w); i += w.length; }
        if (s[i] === '>') { o.add('', '>'); i++; }
        return i;
      }
      if (c === '<') { i = jsxElement(s, i, o); continue; }
      if (c === '{') { o.add('br', '{'); i = js(s, i + 1, o, true, true); continue; }
      for (j = i; j < n && s[j] !== '<' && s[j] !== '{'; j++);
      o.add('', s.slice(i, j)); i = j;
    }
    return i;
  }

  /* ---- Python ---- */
  var PY_KW = words('False None True and as assert async await break class continue def del elif else except finally for ' +
    'from global if import in is lambda nonlocal not or pass raise return try while with yield');
  var PY_TYPES = words('int float str bool list dict set tuple bytes bytearray object frozenset complex type');
  var PY_STR = re('([rRbBuUfF]{1,2})?(\'\'\'|"""|\'|")');
  /* mode 'f' scans an f-string replacement field: stops at a depth-0 '}', ':' or '!' (or a newline in a one-line string). */
  function py(s, i, o, mode, multiline) {
    var n = s.length, depth = 0, lineStart = true, j, w, m;
    while (i < n) {
      var c = s[i];
      if (mode === 'f' && depth === 0 && (c === '}' || c === ':' || (c === '!' && s[i + 1] !== '=') || (c === '\n' && !multiline))) return i;
      if (c === '#') { j = lineEnd(s, i); o.add('com', s.slice(i, j)); i = j; continue; }
      if ((w = at(WS, s, i))) { o.add('', w); i += w.length; if (w.indexOf('\n') >= 0) lineStart = true; continue; }
      PY_STR.lastIndex = i; m = PY_STR.exec(s);
      if (m && (!m[1] || !/[\w$]/.test(s[i - 1] || ''))) { i = pyString(s, i, o, m[1] || '', m[2]); lineStart = false; continue; }
      if (c === '@' && lineStart && (w = at(/@[A-Za-z_][\w.]*/y, s, i))) { o.add('type', w); i += w.length; lineStart = false; continue; }
      lineStart = false;
      if (digitStart(s, i)) { w = at(NUM, s, i); o.add('num', w); i += w.length; continue; }
      if (at(ID, s, i)) { i = word(s, i, o, PY_KW, PY_TYPES); continue; }
      if (BR_OPEN.indexOf(c) >= 0) depth++; else if (BR_CLOSE.indexOf(c) >= 0) depth--;
      i = punct(s, i, o);
    }
    return i;
  }
  function pyString(s, i, o, prefix, q) {
    var n = s.length, f = /f/i.test(prefix), triple = q.length === 3, start = i, j = i + prefix.length + q.length;
    while (j < n) {
      var c = s[j];
      if (c === '\\') { j += 2; continue; }
      if (s.startsWith(q, j)) { j += q.length; break; }
      if (c === '\n' && !triple) break;
      if (f && c === '{' && s[j + 1] === '{') { j += 2; continue; }
      if (f && c === '}' && s[j + 1] === '}') { j += 2; continue; }
      if (f && c === '{') { o.add('str', s.slice(start, j)); j = pyField(s, j, o, triple); start = j; continue; }
      j++;
    }
    j = Math.min(j, n); o.add('str', s.slice(start, j));
    return j;
  }
  function pyField(s, j, o, triple) {
    var n = s.length, start;
    o.add('br', '{'); j = py(s, j + 1, o, 'f', triple);
    if (s[j] === '!' || s[j] === ':') {
      start = j;
      while (j < n && s[j] !== '}' && !(s[j] === '\n' && !triple)) {
        if (s[j] === '{') { o.add('str', s.slice(start, j)); j = pyField(s, j, o, triple); start = j; continue; }
        j++;
      }
      o.add('str', s.slice(start, j));
    }
    if (s[j] === '}') { o.add('br', '}'); j++; }
    return j;
  }

  /* ---- SQL ---- */
  var SQL_KW = words('SELECT FROM WHERE AND OR NOT IN IS NULL LIKE ILIKE BETWEEN EXISTS AS ON JOIN INNER LEFT RIGHT FULL ' +
    'OUTER CROSS NATURAL USING GROUP BY ORDER HAVING LIMIT OFFSET FETCH FIRST NEXT ROWS ROW ONLY DISTINCT ALL ANY SOME UNION ' +
    'INTERSECT EXCEPT INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE DROP ALTER ADD COLUMN CONSTRAINT PRIMARY KEY FOREIGN ' +
    'REFERENCES UNIQUE CHECK DEFAULT INDEX VIEW IF CASE WHEN THEN ELSE END ASC DESC TRUE FALSE BEGIN COMMIT ROLLBACK ' +
    'TRANSACTION CASCADE RESTRICT RETURNING WITH RECURSIVE OVER PARTITION WINDOW NULLS LAST LATERAL CAST GENERATED ALWAYS IDENTITY ' +
    'AUTO_INCREMENT TRUNCATE REPLACE TEMPORARY TEMP SCHEMA DATABASE GRANT REVOKE CONFLICT DO NOTHING');
  var SQL_TYPES = words('INT INTEGER BIGINT SMALLINT TINYINT SERIAL BIGSERIAL DECIMAL NUMERIC REAL DOUBLE PRECISION FLOAT ' +
    'VARCHAR CHAR CHARACTER VARYING TEXT DATE TIME TIMESTAMP TIMESTAMPTZ INTERVAL BOOLEAN BOOL UUID JSON JSONB BLOB BYTEA');
  function sqlString(s, i) {
    for (var j = i + 1; j < s.length; j++) if (s[j] === "'") { if (s[j + 1] === "'") j++; else return j + 1; }
    return s.length;
  }
  function sql(s, o) {
    var i = 0, n = s.length, j, w, u;
    while (i < n) {
      var c = s[i];
      if (c === '-' && s[i + 1] === '-') { j = lineEnd(s, i); o.add('com', s.slice(i, j)); i = j; }
      else if (c === '/' && s[i + 1] === '*') { j = upto(s, i + 2, '*/'); o.add('com', s.slice(i, j)); i = j; }
      else if (c === "'") { j = sqlString(s, i); o.add('str', s.slice(i, j)); i = j; }
      else if (c === '"' || c === '`') { j = quoted(s, i, c, false, true); o.add('', s.slice(i, j)); i = j; }
      else if (digitStart(s, i)) { w = at(NUM, s, i); o.add('num', w); i += w.length; }
      else if ((w = at(ID, s, i))) { u = w.toUpperCase(); o.add(SQL_KW[u] ? 'kw' : SQL_TYPES[u] ? 'type' : '', w); i += w.length; }
      else if ((w = at(WS, s, i))) { o.add('', w); i += w.length; }
      else i = punct(s, i, o);
    }
  }

  /* ---- CSS ---- */
  var CSS_ID = re('-{0,2}[A-Za-z_\\u00C0-\\uFFFF][\\w\\u00C0-\\uFFFF-]*');
  var CSS_NUM = re('[+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][+-]?\\d+)?(?:%|[A-Za-z]+)?');
  function css(s, o) {
    var i = 0, n = s.length, depth = 0, parens = 0, mode = 'sel', j, w;
    while (i < n) {
      var c = s[i];
      if (c === '/' && s[i + 1] === '*') { j = upto(s, i + 2, '*/'); o.add('com', s.slice(i, j)); i = j; continue; }
      if ((w = at(WS, s, i))) { o.add('', w); i += w.length; continue; }
      if (mode === 'stmt') {
        var semi = s.indexOf(';', i), open = s.indexOf('{', i), close = s.indexOf('}', i);
        if (semi < 0) semi = n; if (close < 0) close = n;
        mode = open >= 0 && open < semi && open < close ? 'sel' : 'prop';
      }
      if (c === '"' || c === "'") { j = quoted(s, i, c); o.add('str', s.slice(i, j)); i = j; continue; }
      if (c === '{') { depth++; mode = 'stmt'; i = punct(s, i, o); continue; }
      if (c === '}') { depth = Math.max(0, depth - 1); mode = depth ? 'stmt' : 'sel'; i = punct(s, i, o); continue; }
      if (c === ';') { mode = depth ? 'stmt' : 'sel'; o.add('', c); i++; continue; }
      if (c === '@' && (w = at(CSS_ID, s, i + 1))) { o.add('kw', '@' + w); i += 1 + w.length; continue; }
      if (mode === 'prop') {
        if (c === ':') { mode = 'val'; o.add('', c); i++; continue; }
        if ((w = at(CSS_ID, s, i))) { o.add('attr', w); i += w.length; continue; }
      } else if (mode === 'val') {
        if (c === '!' && (w = at(/!\s*important/iy, s, i))) { o.add('kw', w); i += w.length; continue; }
        if (c === '#' && (w = at(/#[\da-fA-F]{3,8}\b/y, s, i))) { o.add('num', w); i += w.length; continue; }
        if ((digitStart(s, i) || ((c === '-' || c === '+') && digitStart(s, i + 1))) && (w = at(CSS_NUM, s, i))) { o.add('num', w); i += w.length; continue; }
        if ((w = at(CSS_ID, s, i))) { o.add('', w); i += w.length; continue; }
      } else {
        if ((c === '.' || c === '#') && (w = at(CSS_ID, s, i + 1))) { o.add('type', c + w); i += 1 + w.length; continue; }
        if (c === ':' && (w = at(/::?[A-Za-z-]+/y, s, i))) { o.add('kw', w); i += w.length; continue; }
        if (digitStart(s, i) && (w = at(CSS_NUM, s, i))) { o.add('num', w); i += w.length; continue; }
        if (c === '[') {
          o.add('br', '['); i++;
          if ((w = at(CSS_ID, s, i))) { o.add('attr', w); i += w.length; }
          continue;
        }
        if ((w = at(CSS_ID, s, i))) { o.add(parens ? 'attr' : 'tag', w); i += w.length; continue; }
        if (c === '(') parens++; else if (c === ')') parens = Math.max(0, parens - 1);
      }
      i = punct(s, i, o);
    }
  }

  /* ---- HTML ---- */
  var TAG_NAME = re('[A-Za-z][\\w:-]*');
  var ATTR_NAME = re('[^\\s"\'>/=]+');
  function html(s, o) {
    var i = 0, n = s.length, j, w;
    while (i < n) {
      var c = s[i];
      if (s.startsWith('<!-' + '-', i)) { j = upto(s, i + 4, '-->'); o.add('com', s.slice(i, j)); i = j; continue; }
      if (c === '<' && s[i + 1] === '!') { j = upto(s, i, '>'); o.add('kw', s.slice(i, j)); i = j; continue; }
      if (c === '<' && s[i + 1] === '/' && (w = at(TAG_NAME, s, i + 2))) {
        o.add('', '</'); o.add('tag', w); i += 2 + w.length;
        j = upto(s, i, '>'); o.add('', s.slice(i, j)); i = j; continue;
      }
      if (c === '<' && (w = at(TAG_NAME, s, i + 1))) { i = htmlTag(s, i, o, w); continue; }
      if (c === '&' && (w = at(/&#?\w+;/y, s, i))) { o.add('kw', w); i += w.length; continue; }
      for (j = i + 1; j < n && s[j] !== '<' && s[j] !== '&'; j++);
      o.add('', s.slice(i, j)); i = j;
    }
  }
  function htmlTag(s, i, o, name) {
    var n = s.length, j, w, selfClose = false;
    o.add('', '<'); o.add('tag', name); i += 1 + name.length;
    while (i < n) {
      var c = s[i];
      if ((w = at(WS, s, i))) { o.add('', w); i += w.length; continue; }
      if (c === '/' && s[i + 1] === '>') { o.add('', '/>'); i += 2; selfClose = true; break; }
      if (c === '>') { o.add('', '>'); i++; break; }
      if (c === '<') return i;
      if (c === '"' || c === "'") { j = quoted(s, i, c, true, true); o.add('str', s.slice(i, j)); i = j; continue; }
      if (c === '=') {
        o.add('', '='); i++;
        if ((w = at(/[^\s"'>]+/y, s, i))) { o.add('str', w); i += w.length; }
        continue;
      }
      if ((w = at(ATTR_NAME, s, i))) { o.add('attr', w); i += w.length; continue; }
      o.add('', c); i++;
    }
    var lower = name.toLowerCase();
    if (!selfClose && (lower === 'script' || lower === 'style')) {
      var close = s.toLowerCase().indexOf('<' + '/' + lower, i);
      if (close < 0) close = n;
      var inner = new Out();
      if (lower === 'script') js(s.slice(i, close), 0, inner, false, false); else css(s.slice(i, close), inner);
      inner.t.forEach(function (t) { o.add(t[0], t[1]); });
      i = close;
    }
    return i;
  }

  /* ---- Shell ---- */
  var SH_KW = words('if then else elif fi for while until do done case esac in function select return exit export local ' +
    'readonly unset declare source time');
  var SH_WORD = re('[^\\s;&|<>()\\[\\]{}\'"`$]+');
  function shVar(s, i) {
    var w;
    if (s[i + 1] === '{') return upto(s, i + 2, '}');
    if ((w = at(/[A-Za-z_]\w*|\d|[@*#?$!-]/y, s, i + 1))) return i + 1 + w.length;
    return i;
  }
  function sh(s, o) {
    var i = 0, n = s.length, start = true, j, w, k;
    while (i < n) {
      var c = s[i];
      if ((w = at(WS, s, i))) { o.add('', w); i += w.length; if (w.indexOf('\n') >= 0) start = true; continue; }
      if (c === '#') { j = lineEnd(s, i); o.add('com', s.slice(i, j)); i = j; continue; }
      if (c === '\\' && i + 1 < n) { o.add('', s.slice(i, i + 2)); i += 2; continue; }
      if (c === "'") { j = s.indexOf("'", i + 1); j = j < 0 ? n : j + 1; o.add('str', s.slice(i, j)); i = j; start = false; continue; }
      if (c === '`') { j = s.indexOf('`', i + 1); j = j < 0 ? n : j + 1; o.add('str', s.slice(i, j)); i = j; start = false; continue; }
      if (c === '"') {
        var from = i; j = i + 1;
        while (j < n && s[j] !== '"') {
          if (s[j] === '\\') { j += 2; continue; }
          if (s[j] === '$' && (k = shVar(s, j)) > j) { o.add('str', s.slice(from, j)); o.add('type', s.slice(j, k)); j = from = k; continue; }
          j++;
        }
        j = Math.min(n, j + 1); o.add('str', s.slice(from, j)); i = j; start = false; continue;
      }
      if (c === '$') {
        if ((k = shVar(s, i)) > i) { o.add('type', s.slice(i, k)); i = k; start = false; continue; }
        o.add('kw', '$'); i++; continue;
      }
      if ((w = at(SH_WORD, s, i))) {
        var assign = start ? /^[A-Za-z_]\w*=/.exec(w) : null;
        if (assign) { o.add('attr', assign[0].slice(0, -1)); o.add('', '='); i += assign[0].length; continue; }
        o.add(w[0] === '-' ? 'attr' : SH_KW[w] ? 'kw' : /^\d+$/.test(w) ? 'num' : '', w);
        i += w.length;
        start = !!SH_KW[w] && w !== 'in';
        continue;
      }
      start = c === ';' || c === '&' || c === '|' || c === '(' || c === '{';
      i = punct(s, i, o);
    }
  }

  /* ---- Dockerfile ---- */
  var DOCKER_KW = words('FROM RUN CMD LABEL EXPOSE ENV ADD COPY ENTRYPOINT VOLUME USER WORKDIR ARG ONBUILD STOPSIGNAL ' +
    'HEALTHCHECK SHELL MAINTAINER');
  var DOCKER_SHELL = words('RUN CMD ENTRYPOINT SHELL');
  function logicalEnd(s, i) {
    var n = s.length, j = i;
    for (;;) {
      var e = lineEnd(s, j);
      if (e >= n || !/\\[ \t]*$/.test(s.slice(j, e))) return e;
      j = e + 1;
    }
  }
  function dockerArgs(s, o, instr) {
    var i = 0, n = s.length, j, w, k;
    while (i < n) {
      var c = s[i];
      if ((w = at(WS, s, i))) { o.add('', w); i += w.length; continue; }
      if (c === '"' || c === "'") { j = quoted(s, i, c, true); o.add('str', s.slice(i, j)); i = j; continue; }
      if (c === '$' && (k = shVar(s, i)) > i) { o.add('type', s.slice(i, k)); i = k; continue; }
      if (c === '-' && s[i + 1] === '-' && (w = at(/--[\w-]+/y, s, i))) { o.add('attr', w); i += w.length; continue; }
      if (c === '\\') { o.add('', c); i++; continue; }
      if ((w = at(/[^\s"'$=\\\[\],]+/y, s, i))) {
        if (s[i + w.length] === '=' && (instr === 'ENV' || instr === 'ARG' || instr === 'LABEL')) o.add('attr', w);
        else o.add(instr === 'FROM' && /^as$/i.test(w) ? 'kw' : /^\d+(\/(tcp|udp))?$/.test(w) ? 'num' : '', w);
        i += w.length; continue;
      }
      i = punct(s, i, o);
    }
  }
  function dockerfile(s, o) {
    var i = 0, n = s.length, j, w;
    while (i < n) {
      if ((w = at(WS, s, i))) { o.add('', w); i += w.length; continue; }
      if (s[i] === '#') { j = lineEnd(s, i); o.add('com', s.slice(i, j)); i = j; continue; }
      j = logicalEnd(s, i);
      w = at(/[A-Za-z]+/y, s, i);
      var instr = w.toUpperCase();
      if (w && DOCKER_KW[instr]) {
        o.add('kw', w); i += w.length;
        var rest = s.slice(i, j);
        if (DOCKER_SHELL[instr] && !/^\s*\[/.test(rest)) sh(rest, o); else dockerArgs(rest, o, instr);
      } else dockerArgs(s.slice(i, j), o, '');
      i = j;
    }
  }

  /* ---- YAML ---- */
  var YAML_KEY = re('(?:"[^"\\n]*"|\'[^\'\\n]*\'|[^\\s#\'"\\[\\]{},&*!|>%@`][^\\n#]*?)(?=[ \\t]*:(?:[ \\t]|$|\\n))');
  function yamlScalar(t) {
    if (/^[-+]?(\d[\d_]*(\.\d*)?([eE][-+]?\d+)?|0x[\da-fA-F]+|0o[0-7]+|\.inf|\.nan)$/i.test(t)) return 'num';
    if (/^(true|false|yes|no|on|off|null|~)$/i.test(t)) return 'kw';
    return 'str';
  }
  function yaml(s, o) {
    var i = 0, n = s.length, block = -1;
    while (i < n) {
      var e = lineEnd(s, i), line = s.slice(i, e), indent = /^ */.exec(line)[0].length;
      if (block >= 0 && (!line.trim() || indent > block)) { o.add('str', line); }
      else { block = yamlLine(line, o, indent); }
      if (e < n) o.add('', '\n');
      i = e + 1;
    }
  }
  function yamlLine(s, o, indent) {
    var i = 0, n = s.length, key = true, flow = [], block = -1, w, j;
    if (/^(---|\.\.\.)(\s|$)/.test(s)) { o.add('kw', s.slice(0, 3)); i = 3; }
    while (i < n) {
      var c = s[i];
      if ((w = at(WS, s, i))) { o.add('', w); i += w.length; continue; }
      if (c === '#' && (i === 0 || /\s/.test(s[i - 1]))) { o.add('com', s.slice(i)); break; }
      if (key && c === '-' && (i + 1 === n || /\s/.test(s[i + 1]))) { o.add('', '-'); i++; continue; }
      if (key && (w = at(YAML_KEY, s, i))) { o.add('attr', w); i += w.length; key = false; continue; }
      if (c === ':') { o.add('', c); i++; key = false; continue; }
      if (c === '"' || c === "'") { j = quoted(s, i, c, false, c === "'"); o.add('str', s.slice(i, j)); i = j; continue; }
      if ((c === '&' || c === '*' || c === '!') && (w = at(/[&*!][^\s,\[\]{}]*/y, s, i))) { o.add('type', w); i += w.length; continue; }
      if (c === '[' || c === '{') { flow.push(c); key = c === '{'; i = punct(s, i, o); continue; }
      if (c === ']' || c === '}') { flow.pop(); i = punct(s, i, o); continue; }
      if (c === ',') { o.add('', c); i++; key = flow[flow.length - 1] === '{'; continue; }
      if ((c === '|' || c === '>') && (w = at(/[|>][-+0-9]*(?=\s*(#.*)?$)/y, s, i))) { o.add('kw', w); i += w.length; block = indent; continue; }
      j = i;
      while (j < n && !(s[j] === '#' && /\s/.test(s[j - 1])) && !(flow.length && /[,\[\]{}]/.test(s[j]))) j++;
      var t = s.slice(i, j), trimmed = t.replace(/\s+$/, '');
      o.add(yamlScalar(trimmed), trimmed); o.add('', t.slice(trimmed.length)); i = j;
    }
    return block;
  }

  var LANGS = {
    java: java, sql: sql, css: css, html: html, yaml: yaml, dockerfile: dockerfile, shell: sh,
    python: function (s, o) { py(s, 0, o, '', true); },
    javascript: function (s, o) { js(s, 0, o, false, false); },
    jsx: function (s, o) { js(s, 0, o, true, false); }
  };
  var ALIAS = { js: 'javascript', mjs: 'javascript', cjs: 'javascript', py: 'python', yml: 'yaml', docker: 'dockerfile',
    sh: 'shell', bash: 'shell', htm: 'html', postgresql: 'sql' };
  function lang(name) { name = String(name || '').toLowerCase(); return LANGS[name] ? name : ALIAS[name] || null; }
  /* Returns [type, text] tokens whose texts join to exactly src. Types: '' kw str com num type tag attr br. */
  function tokenize(name, src) {
    var o = new Out(), l = lang(name);
    src = String(src);
    if (l) LANGS[l](src, o); else o.add('', src);
    return o.t;
  }
  /* Bracket pairs by nesting depth. Returns one entry per token: null, or {depth, match, bad} for a bracket.
     Only a closing bracket with no opening partner is bad. An unclosed opening bracket is never marked: while a
     learner types a new block, the brackets after the caret pair with it and leave some earlier, untouched opener
     unclosed, so marking openers would flag code the learner has not changed. */
  function pairs(tokens) {
    var stack = [], info = tokens.map(function () { return null; });
    tokens.forEach(function (t, k) {
      if (t[0] !== 'br') return;
      var c = t[1], open = BR_OPEN.indexOf(c);
      if (open >= 0) { info[k] = { depth: stack.length, match: -1, bad: false }; stack.push(k); return; }
      var want = BR_OPEN[BR_CLOSE.indexOf(c)], m = stack.length - 1;
      while (m >= 0 && tokens[stack[m]][1] !== want) m--;
      if (m < 0) { info[k] = { depth: stack.length, match: -1, bad: true }; return; }
      var o = stack[m]; info[o].match = k; info[k] = { depth: info[o].depth, match: o, bad: false };
      stack.length = m;
    });
    return info;
  }

  var api = { version: '1', languages: Object.keys(LANGS), language: lang, tokenize: tokenize, pairs: pairs };
  root.pepCodeHighlight = api;
  if (typeof document === 'undefined' || typeof HTMLTextAreaElement === 'undefined') return;

  /* ---- Overlay ---- */
  var ATTR = 'data-pep-highlight';
  var COPY = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontStretch', 'fontVariant', 'fontFeatureSettings',
    'fontVariationSettings', 'fontKerning', 'fontOpticalSizing', 'lineHeight', 'letterSpacing', 'wordSpacing', 'textIndent',
    'textTransform', 'textRendering', 'tabSize', 'whiteSpace', 'whiteSpaceCollapse', 'textWrapMode', 'overflowWrap',
    'wordBreak', 'lineBreak', 'hyphens', 'direction', 'unicodeBidi', 'textAlign', 'paddingTop', 'paddingLeft', 'color',
    'webkitFontSmoothing'];
  var VALUE = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
  var CLS = { kw: 'pep-ch-kw', str: 'pep-ch-str', com: 'pep-ch-com', num: 'pep-ch-num', type: 'pep-ch-type', tag: 'pep-ch-tag', attr: 'pep-ch-attr' };
  function px(v) { return parseFloat(v) || 0; }

  function attach(ta, name) {
    if (!ta || ta.pepCodeHighlight) return ta && ta.pepCodeHighlight || null;
    var l = lang(name || ta.getAttribute(ATTR));
    var host = ta.parentNode;
    if (!l || !host || !host.insertBefore) return null;
    var pre = document.createElement('pre'), last = null, brs = [], lit = [], queued = false, frame = 0, listeners = [], ro = null, mo = null, theme = null, hosted = false;
    function on(target, type, fn) { target.addEventListener(type, fn); listeners.push([target, type, fn]); }
    function read() { return VALUE.get.call(ta); }
    function render() {
      var v = read();
      if (v === last) return;
      last = v;
      var toks = tokenize(l, v), info = pairs(toks), frag = document.createDocumentFragment(), off = 0, spans = [];
      brs = [];
      toks.forEach(function (t, k) {
        if (!t[0]) { frag.appendChild(document.createTextNode(t[1])); off += t[1].length; spans.push(null); return; }
        var span = document.createElement('span');
        if (t[0] === 'br') {
          var b = info[k];
          span.className = 'pep-ch-b' + (b.depth % 3 + 1) + (b.bad ? ' pep-ch-bad' : '');
          brs[off] = { span: span, match: b.match };
        } else span.className = CLS[t[0]];
        span.textContent = t[1]; frag.appendChild(span); spans.push(span); off += t[1].length;
      });
      brs.forEach(function (b) { if (b && b.match >= 0) b.partner = spans[b.match]; });
      frag.appendChild(document.createElement('br'));
      pre.textContent = '';
      pre.appendChild(frag);
      lit = [];
    }
    function layout() {
      if (!ta.isConnected) { detach(); return; }
      /* A hidden editor shows its own text again, so revealing it never paints transparent text without colours. */
      if (!ta.getClientRects().length) { pre.style.display = 'none'; ta.classList.remove('pep-ch-on'); return; }
      pre.style.display = '';
      var cs = getComputedStyle(ta), ps = pre.style;
      COPY.forEach(function (p) { if (p in ps && cs[p] !== undefined) ps[p] = cs[p]; });
      var nowrap = /^(pre|nowrap)$/.test(cs.whiteSpace) || cs.textWrapMode === 'nowrap';
      ps.paddingRight = (px(cs.paddingRight) + (nowrap ? 64 : 0)) + 'px';
      ps.paddingBottom = (px(cs.paddingBottom) + 64) + 'px';
      var tr = ta.getBoundingClientRect(), hr = host.getBoundingClientRect();
      var bl = px(cs.borderLeftWidth), br = px(cs.borderRightWidth), bt = px(cs.borderTopWidth), bb = px(cs.borderBottomWidth);
      var sx = Math.max(0, ta.offsetWidth - bl - br - ta.clientWidth), sy = Math.max(0, ta.offsetHeight - bt - bb - ta.clientHeight);
      ps.left = (tr.left - hr.left - host.clientLeft + host.scrollLeft + bl) + 'px';
      ps.top = (tr.top - hr.top - host.clientTop + host.scrollTop + bt) + 'px';
      ps.width = Math.max(0, tr.width - bl - br - sx) + 'px';
      ps.height = Math.max(0, tr.height - bt - bb - sy) + 'px';
      scroll();
      ta.classList.add('pep-ch-on');
    }
    function scroll() { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; }
    function caret() {
      lit.forEach(function (s) { s.classList.remove('pep-ch-match'); });
      lit = [];
      if (document.activeElement !== ta || ta.selectionStart !== ta.selectionEnd) return;
      var p = ta.selectionStart, b = (brs[p - 1] && brs[p - 1].partner) ? brs[p - 1] : brs[p];
      if (!b || !b.partner) return;
      lit = [b.span, b.partner];
      lit.forEach(function (s) { s.classList.add('pep-ch-match'); });
    }
    function update() {
      queued = false; frame = 0;
      if (!pre.parentNode) return;
      render(); layout(); caret();
    }
    function soon() { if (!queued) { queued = true; Promise.resolve().then(update); } }
    function later() { if (!frame) frame = requestAnimationFrame(update); }
    function ime(start) {
      ta.classList.toggle('pep-ch-ime', start);
      pre.style.visibility = start ? 'hidden' : '';
      if (!start) update();
    }
    function detach() {
      listeners.forEach(function (x) { x[0].removeEventListener(x[1], x[2]); });
      listeners = [];
      if (ro) ro.disconnect();
      if (mo) mo.disconnect();
      if (theme) theme.disconnect();
      if (frame) cancelAnimationFrame(frame);
      if (Object.prototype.hasOwnProperty.call(ta, 'value')) delete ta.value;
      ta.classList.remove('pep-ch-on', 'pep-ch-ime');
      if (hosted) host.classList.remove('pep-ch-host');
      if (pre.parentNode) pre.parentNode.removeChild(pre);
      delete ta.pepCodeHighlight;
    }
    var handle = { element: ta, overlay: pre, language: l, refresh: function () { last = null; update(); }, detach: detach };
    try {
      pre.className = 'pep-ch';
      pre.setAttribute('aria-hidden', 'true');
      if (getComputedStyle(host).position === 'static') { host.classList.add('pep-ch-host'); hosted = true; }
      host.insertBefore(pre, ta.nextSibling);
      Object.defineProperty(ta, 'value', {
        configurable: true, enumerable: true,
        get: function () { return VALUE.get.call(this); },
        set: function (v) { VALUE.set.call(this, v); soon(); }
      });
      on(ta, 'input', update);
      on(ta, 'scroll', scroll);
      ['keydown', 'keyup', 'paste', 'cut', 'drop', 'focus', 'blur', 'click', 'mouseup', 'select', 'selectionchange', 'pointerdown'].forEach(function (t) { on(ta, t, later); });
      on(document, 'selectionchange', later);
      on(ta, 'compositionstart', function () { ime(true); });
      on(ta, 'compositionend', function () { ime(false); });
      on(window, 'resize', later);
      /* The overlay copies the textarea's computed colour, so a scheme or theme switch must re-run layout at once. */
      ['(prefers-color-scheme: dark)', '(forced-colors: active)', '(prefers-contrast: more)'].forEach(function (q) {
        if (typeof matchMedia === 'function') on(matchMedia(q), 'change', later);
      });
      if (typeof MutationObserver === 'function') { theme = new MutationObserver(later); theme.observe(document.documentElement, { attributes: true }); if (document.body) theme.observe(document.body, { attributes: true }); }
      if (typeof ResizeObserver === 'function') { ro = new ResizeObserver(function () { update(); }); ro.observe(ta); ro.observe(host); }
      if (typeof MutationObserver === 'function') { mo = new MutationObserver(function () { if (!ta.isConnected) detach(); }); mo.observe(host, { childList: true }); }
      ta.pepCodeHighlight = handle;
      render(); layout();
      ta.classList.add('pep-ch-on');
      return handle;
    } catch (err) {
      detach();
      return null;
    }
  }
  function scan(scope) {
    [].forEach.call((scope || document).querySelectorAll('textarea[' + ATTR + ']'), function (ta) { attach(ta); });
  }
  api.attach = attach;
  api.scan = scan;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { scan(document); });
  else scan(document);
})(typeof globalThis !== 'undefined' ? globalThis : this);
