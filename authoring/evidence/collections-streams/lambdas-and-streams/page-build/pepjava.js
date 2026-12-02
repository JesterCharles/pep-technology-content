const PepJava = (() => {
  'use strict';
  const charOf = String.fromCharCode;
  const JDK_STATICS = {
    Collections: 'addAll binarySearch disjoint emptyList emptyMap emptySet fill frequency max min nCopies reverse reverseOrder rotate shuffle singleton singletonList singletonMap sort swap synchronizedList synchronizedMap unmodifiableCollection unmodifiableList unmodifiableMap unmodifiableSet unmodifiableSequencedCollection',
    Objects: 'checkIndex compare equals hash hashCode isNull nonNull requireNonNull requireNonNullElse requireNonNullElseGet toIdentityString toString',
    Arrays: 'asList binarySearch copyOf copyOfRange equals fill hashCode sort stream toString deepToString',
    Math: 'abs addExact ceil floor floorDiv floorMod hypot log max min multiplyExact pow random round signum sqrt subtractExact toIntExact',
    Integer: 'compare max min parseInt sum toBinaryString toHexString toString valueOf signum bitCount',
    String: 'format join valueOf copyValueOf',
    Boolean: 'compare logicalAnd logicalOr logicalXor parseBoolean toString valueOf',
    Character: 'getNumericValue isDigit isLetter isLetterOrDigit isLowerCase isUpperCase isWhitespace toLowerCase toString toUpperCase valueOf',
    Double: 'compare isFinite isNaN max min parseDouble sum toString valueOf',
    Long: 'compare max min parseLong sum toString valueOf',
    List: 'copyOf of', Set: 'copyOf of', Map: 'copyOf entry of ofEntries',
    Comparator: 'comparing comparingDouble comparingInt comparingLong naturalOrder nullsFirst nullsLast reverseOrder',
    Collectors: 'averagingDouble averagingInt averagingLong collectingAndThen counting filtering flatMapping groupingBy groupingByConcurrent joining mapping maxBy minBy partitioningBy reducing summarizingDouble summarizingInt summarizingLong summingDouble summingInt summingLong teeing toCollection toConcurrentMap toList toMap toSet toUnmodifiableList toUnmodifiableMap toUnmodifiableSet',
    Stream: 'builder concat empty generate iterate of ofNullable', IntStream: 'concat empty generate iterate of range rangeClosed',
  };
  let CURRENT_IMPORTS = [];
  /* A capitalised name that a java./javax. import brings in: explicitly, or by a wildcard other than java.util. */
  const jdkImported = (name) => CURRENT_IMPORTS.some((imp) => !imp.isStatic && /^javax?$/.test(imp.parts[0]) && (imp.star ? imp.parts.join('.') !== 'java.util' && imp.parts.join('.') !== 'java.util.function' && imp.parts.join('.') !== 'java.util.stream' : imp.parts.at(-1) === name));
  const JDK_CLASSES = new Set(['Stack', 'Vector', 'PriorityQueue', 'Hashtable', 'EnumMap', 'EnumSet', 'WeakHashMap', 'IdentityHashMap', 'ConcurrentHashMap', 'ConcurrentLinkedQueue', 'CopyOnWriteArrayList', 'LinkedBlockingQueue', 'ArrayBlockingQueue', 'BitSet', 'Scanner', 'Random', 'StringJoiner', 'Object', 'Thread', 'AtomicInteger', 'BigDecimal', 'BigInteger', 'LocalDate', 'Properties']);
  // A bounded, offline interpreter for the Java subset these practice editors teach, shared by the
  // collections-streams pages. It reads a whole source file holding one top-level class (its static methods,
  // records and main), or, on older pages, members of class Practice plus statements that run as the body of main.
  // It is not javac: real Java outside the subset is reported as "not supported in this practice editor" instead of
  // being guessed, and only mistakes javac certainly rejects are reported as errors.
  class Problem extends Error {
    constructor(message, line, kind = 'error') { super(message); this.line = line; this.kind = kind; }
  }
  const EXACT = new Set(['IllegalStateException', 'NoSuchElementException', 'ConcurrentModificationException', 'NumberFormatException', 'ArithmeticException', 'UnsupportedOperationException', 'IllegalArgumentException', 'RuntimeException']);
  class JavaThrow extends Error {
    // exact: the JDK's class and message text are stable for this case; otherwise the UI words the failure without imitating JVM output.
    constructor(cls, message, line, exact = EXACT.has(cls)) { super(message); this.cls = cls; this.jmsg = message; this.line = line; this.exact = exact; }
  }
  class Stop extends Error {}
  class ReturnSignal { constructor(value) { this.value = value; } }
  class BreakSignal {}
  class ContinueSignal {}
  const limit = (message, line) => new Problem(`${message} is not supported in this practice editor`, line, 'limit');

  // ---------- lexer ----------
  const OPS = ['->', '::', '++', '--', '&&', '||', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=',
    '+', '-', '*', '/', '%', '=', '<', '>', '!', '?', ':', ';', ',', '.', '(', ')', '{', '}', '[', ']', '@', '&', '|', '^', '~'];
  const ESC = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', s: ' ', 0: '\0', '"': '"', "'": "'", '\\': '\\' };
  function lex(src) {
    const toks = [];
    let i = 0;
    let line = 1;
    const n = src.length;
    const readEscape = (at, l) => {
      const c = src[at + 1];
      if (c === 'u') {
        const hex = src.slice(at + 2, at + 6);
        if (!/^[0-9a-fA-F]{4}$/.test(hex)) throw new Problem('illegal unicode escape', l);
        return [charOf(parseInt(hex, 16)), 6];
      }
      if (!(c in ESC)) throw new Problem('illegal escape character in literal', l);
      return [ESC[c], 2];
    };
    while (i < n) {
      const c = src[i];
      if (c === '\n') { line++; i++; continue; }
      if (c === ' ' || c === '\t' || c === '\r' || c === '\f') { i++; continue; }
      if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
      if (c === '/' && src[i + 1] === '*') {
        const startLine = line;
        i += 2;
        while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++; }
        if (i >= n) throw new Problem('unclosed comment', startLine);
        i += 2;
        continue;
      }
      const start = i;
      const l = line;
      if (/[A-Za-z_$]/.test(c)) {
        while (i < n && /[A-Za-z0-9_$]/.test(src[i])) i++;
        toks.push({ t: 'id', v: src.slice(start, i), line: l });
        continue;
      }
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
        if (c === '0' && /[xXbB]/.test(src[i + 1] || '')) throw limit('a hexadecimal or binary literal', l);
        while (i < n && /[0-9_]/.test(src[i])) i++;
        let isDouble = false;
        if (src[i] === '.' && /[0-9]/.test(src[i + 1] || '')) { isDouble = true; i++; while (i < n && /[0-9_]/.test(src[i])) i++; }
        if (/[eE]/.test(src[i] || '')) {
          isDouble = true; i++;
          if (/[+-]/.test(src[i] || '')) i++;
          while (/[0-9]/.test(src[i] || '')) i++;
        }
        const text = src.slice(start, i).replace(/_/g, '');
        let kind = isDouble ? 'double' : 'int';
        if (/[lL]/.test(src[i] || '')) { kind = 'long'; i++; } else if (/[dDfF]/.test(src[i] || '')) { kind = 'double'; i++; }
        if (/[A-Za-z_]/.test(src[i] || '')) throw new Problem('malformed number literal', l);
        const value = Number(text);
        if (kind === 'int' && value > 2147483647) throw new Problem('integer number too large', l);
        toks.push({ t: 'num', v: value, kind, line: l });
        continue;
      }
      if (c === '"') {
        if (src.startsWith('"""', i)) throw limit('a text block', l);
        i++;
        let s = '';
        while (i < n && src[i] !== '"') {
          if (src[i] === '\n') throw new Problem('unclosed string literal', l);
          if (src[i] === '\\') { const [ch, used] = readEscape(i, l); s += ch; i += used; } else s += src[i++];
        }
        if (i >= n) throw new Problem('unclosed string literal', l);
        i++;
        toks.push({ t: 'str', v: s, line: l });
        continue;
      }
      if (c === "'") {
        i++;
        let ch;
        if (src[i] === '\\') { const [value, used] = readEscape(i, l); ch = value; i += used; } else ch = src[i++];
        if (src[i] !== "'" || ch === undefined || ch === '\n') throw new Problem('unclosed character literal', l);
        i++;
        toks.push({ t: 'chr', v: ch, line: l });
        continue;
      }
      const op = OPS.find((candidate) => src.startsWith(candidate, i));
      if (!op) throw new Problem(`illegal character: '${c}'`, l);
      toks.push({ t: 'op', v: op, line: l });
      i += op.length;
    }
    toks.push({ t: 'eof', v: '', line });
    return toks;
  }

  // ---------- parser ----------
  const PRIMS = new Set(['int', 'long', 'double', 'boolean', 'char', 'byte', 'short', 'float', 'void']);
  const RESERVED = new Set([...PRIMS, 'if', 'else', 'for', 'while', 'do', 'return', 'break', 'continue', 'new', 'true', 'false', 'null',
    'final', 'static', 'public', 'private', 'protected', 'class', 'interface', 'enum', 'import', 'package', 'throw', 'try', 'catch',
    'finally', 'switch', 'case', 'default', 'this', 'super', 'instanceof', 'assert', 'synchronized', 'abstract', 'extends',
    'implements', 'throws', 'goto', 'const', 'native', 'transient', 'volatile', 'strictfp']);
  const UNSUPPORTED_STATEMENTS = { try: 'try/catch', switch: 'switch', synchronized: 'synchronized', class: 'a local class', interface: 'a local interface', enum: 'a local enum', assert: 'assert', yield: 'yield' };

  class Parser {
    constructor(tokens) { this.toks = tokens; this.i = 0; }
    get tok() { return this.toks[this.i]; }
    peek(k = 1) { return this.toks[Math.min(this.i + k, this.toks.length - 1)]; }
    isOp(v, k = 0) { const t = this.peek(k); return t.t === 'op' && t.v === v; }
    isId(v, k = 0) { const t = this.peek(k); return t.t === 'id' && (v === undefined || t.v === v); }
    next() { const t = this.tok; if (t.t !== 'eof') this.i++; return t; }
    fail(message, t = this.tok) { return new Problem(message, t.line); }
    expectOp(v) {
      if (!this.isOp(v)) throw this.fail(`'${v}' expected`, this.tok.t === 'eof' || [';', ')', ']'].includes(v) ? this.toks[Math.max(0, this.i - 1)] : this.tok);
      return this.next();
    }
    ident() {
      const t = this.tok;
      if (t.t !== 'id' || RESERVED.has(t.v)) throw this.fail('<identifier> expected');
      this.next();
      return t.v;
    }
    attempt(fn) {
      const save = this.i;
      try { return fn(); } catch (error) { if (error instanceof Problem) { this.i = save; return null; } throw error; }
    }

    program() {
      const members = [];
      const statements = [];
      const imports = [];
      while (this.isId('import')) imports.push(this.importDecl());
      {
        const save = this.i;
        const mods = this.modifiers();
        if (this.isId('class')) return this.classFile(imports, mods);
        this.i = save;
      }
      while (this.tok.t !== 'eof') {
        if (this.isId('package')) throw limit('a package declaration', this.tok.line);
        if (this.isId('import')) { imports.push(this.importDecl()); continue; }
        if (this.isOp('@')) throw limit('an annotation here', this.tok.line);
        const save = this.i;
        const mods = this.modifiers();
        if (this.isId('record')) { members.push(this.recordDecl(mods)); continue; }
        if (this.isId('class') || this.isId('interface') || this.isId('enum')) throw limit(`a ${this.tok.v} declaration`, this.tok.line);
        const method = this.attempt(() => this.methodHead(mods));
        if (method) { members.push(this.methodBody(method)); continue; }
        this.i = save;
        statements.push(this.statement());
      }
      return { imports, members, statements };
    }
    classFile(imports, classMods) {
      const line = this.next().line;
      const name = this.ident();
      if (this.isOp('<')) throw limit('a generic top-level class', line);
      if (this.isId('extends') || this.isId('implements')) throw limit(`a top-level class that uses ${this.tok.v}`, line);
      this.expectOp('{');
      const members = [];
      let main = null;
      while (!this.isOp('}')) {
        if (this.tok.t === 'eof') throw new Problem("reached end of file while parsing: '}' expected", this.toks[this.i - 1]?.line ?? line);
        if (this.isOp(';')) { this.next(); continue; }
        if (this.isOp('@')) throw limit('an annotation here', this.tok.line);
        const mods = this.modifiers();
        if (this.isId('record')) { members.push(this.recordDecl(mods)); continue; }
        if (this.isId('class') || this.isId('interface') || this.isId('enum')) throw limit(`a nested ${this.tok.v} declaration`, this.tok.line);
        const at = this.tok.line;
        const method = this.attempt(() => this.methodHead(mods));
        if (!method) throw limit('a field declaration', at);
        this.methodBody(method);
        if (method.name === 'main') {
          if (main) throw new Problem(`method main(String[]) is already defined in class ${name}`, method.line);
          main = method;
          continue;
        }
        if (!mods.includes('static')) method.notStatic = true;
        members.push(method);
      }
      this.next();
      if (this.tok.t !== 'eof') throw new Problem('class, interface, enum, or record expected', this.tok.line);
      const own = (node) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) { node.forEach(own); return; }
        if (node.name === name && node.k !== 'Method' && node.k !== 'Record') node.name = 'Practice';
        for (const [key, value] of Object.entries(node)) if (key !== 'line' && value && typeof value === 'object') own(value);
      };
      own(members);
      if (main) own(main.body);
      return { imports, members, statements: main ? main.body.body : [], classFile: { name, line, mods: classMods, main } };
    }
    importDecl() {
      const line = this.next().line;
      let isStatic = false;
      if (this.isId('static')) { this.next(); isStatic = true; }
      const parts = [this.ident()];
      let star = false;
      while (this.isOp('.')) {
        this.next();
        if (this.isOp('*')) { this.next(); star = true; break; }
        parts.push(this.ident());
      }
      this.expectOp(';');
      return { isStatic, parts, star, line };
    }
    modifiers() {
      const mods = [];
      while (this.tok.t === 'id' && ['public', 'private', 'protected', 'static', 'final', 'abstract'].includes(this.tok.v)) mods.push(this.next().v);
      return mods;
    }
    recordDecl(mods) {
      const line = this.next().line;
      const name = this.ident();
      if (this.isOp('<')) throw limit('a generic record', line);
      this.expectOp('(');
      const fields = [];
      if (!this.isOp(')')) {
        do { const type = this.type(); fields.push({ type, name: this.ident() }); } while (this.isOp(',') && this.next());
      }
      this.expectOp(')');
      if (this.isId('implements')) throw limit('a record that implements an interface', line);
      this.expectOp('{');
      if (!this.isOp('}')) throw limit('a record body with members', line);
      this.expectOp('}');
      return { k: 'Record', name, fields, mods, line };
    }
    methodHead(mods) {
      const line = this.tok.line;
      if (this.isOp('<')) throw limit('a generic method', line);
      const ret = this.type(true);
      const name = this.ident();
      if (!this.isOp('(')) throw this.fail("'(' expected");
      this.next();
      const params = [];
      if (!this.isOp(')')) {
        do {
          const pm = this.modifiers();
          const type = this.type();
          if (name === 'main' && this.isOp('.') && this.isOp('.', 1) && this.isOp('.', 2)) { this.next(); this.next(); this.next(); type.dims += 1; }
          if (this.isOp('.')) throw limit('a varargs parameter', line);
          params.push({ type, name: this.ident(), final: pm.includes('final') });
          if (name === 'main') while (this.isOp('[') && this.isOp(']', 1)) { this.next(); this.next(); type.dims += 1; }
        } while (this.isOp(',') && this.next());
      }
      this.expectOp(')');
      if (this.isId('throws')) { this.next(); do { this.type(); } while (this.isOp(',') && this.next()); }
      return { k: 'Method', name, ret, params, mods, line };
    }
    methodBody(method) {
      if (!this.isOp('{')) throw this.fail("'{' expected");
      method.body = this.block();
      return method;
    }
    type(allowVoid = false) {
      const t = this.tok;
      if (t.t !== 'id') throw this.fail('<identifier> expected');
      if (t.v === 'void' && !allowVoid) throw this.fail("'void' type not allowed here");
      if (RESERVED.has(t.v) && !PRIMS.has(t.v)) throw this.fail('<identifier> expected');
      this.next();
      let name = t.v;
      const prim = PRIMS.has(name);
      if (!prim) while (this.isOp('.') && this.isId(undefined, 1)) { this.next(); name += `.${this.next().v}`; }
      let args = null;
      if (!prim && this.isOp('<')) {
        this.next();
        args = [];
        if (!this.isOp('>')) {
          do {
            if (this.isOp('?')) {
              this.next();
              if (this.isId('extends') || this.isId('super')) { this.next(); args.push(this.type()); } else args.push({ name: '?', args: null, dims: 0 });
            } else args.push(this.type());
          } while (this.isOp(',') && this.next());
        }
        this.expectOp('>');
      }
      let dims = 0;
      while (this.isOp('[') && this.isOp(']', 1)) { this.next(); this.next(); dims++; }
      if (/^javax?./.test(name)) throw limit('a fully qualified name such as ' + name, t.line);
      return { name, args, dims, prim: prim && dims === 0, line: t.line };
    }
    block() {
      const line = this.expectOp('{').line;
      const body = [];
      while (!this.isOp('}')) {
        if (this.tok.t === 'eof') throw new Problem("reached end of file while parsing: '}' expected", this.toks[this.i - 1]?.line ?? line);
        body.push(this.statement());
      }
      this.next();
      return { k: 'Block', body, line };
    }
    localDeclStart() {
      const t = this.tok;
      if (t.t !== 'id') return false;
      if (t.v === 'final') return true;
      if (t.v === 'var' && this.isId(undefined, 1) && !RESERVED.has(this.peek(1).v)) return true;
      if (PRIMS.has(t.v)) return true;
      if (RESERVED.has(t.v)) return false;
      return Boolean(this.attempt(() => {
        const save = this.i;
        this.type();
        const ok = this.tok.t === 'id' && !RESERVED.has(this.tok.v) && (this.isOp('=', 1) || this.isOp(';', 1) || this.isOp(',', 1) || this.isOp(':', 1));
        this.i = save;
        if (!ok) throw new Problem('not a declaration', t.line);
        return true;
      }));
    }
    localDecl(requireSemicolon = true) {
      const line = this.tok.line;
      const mods = this.modifiers();
      let type;
      if (this.isId('var')) { this.next(); type = { name: 'var', args: null, dims: 0, line }; } else type = this.type();
      const decls = [];
      do {
        const nameLine = this.tok.line;
        const name = this.ident();
        if (this.isOp('[')) throw limit('C-style array brackets after a name', nameLine);
        let init = null;
        if (this.isOp('=')) {
          this.next();
          init = this.isOp('{') ? this.arrayLiteral() : this.expression();
        }
        decls.push({ name, init, line: nameLine });
      } while (this.isOp(',') && this.next());
      if (requireSemicolon) this.expectOp(';');
      return { k: 'Local', type, decls, final: mods.includes('final'), line };
    }
    statement() {
      if ((this.isId('java') || this.isId('javax')) && this.isOp('.', 1)) throw limit('a fully qualified name starting with ' + this.tok.v, this.tok.line);
      const t = this.tok;
      if (this.isOp('{')) return this.block();
      if (this.isOp(';')) { this.next(); return { k: 'Empty', line: t.line }; }
      if (this.isOp('@')) throw limit('an annotation here', t.line);
      if (t.t === 'id') {
        if (UNSUPPORTED_STATEMENTS[t.v]) throw limit(UNSUPPORTED_STATEMENTS[t.v], t.line);
        if (t.v === 'record' && this.isId(undefined, 1)) throw limit('a local record', t.line);
        if (['public', 'private', 'protected', 'static'].includes(t.v)) throw this.fail('illegal start of expression');
        if (t.v === 'if') {
          this.next(); this.expectOp('(');
          const cond = this.expression();
          this.expectOp(')');
          const then = this.statement();
          let otherwise = null;
          if (this.isId('else')) { this.next(); otherwise = this.statement(); }
          return { k: 'If', cond, then, otherwise, line: t.line };
        }
        if (t.v === 'while') {
          this.next(); this.expectOp('(');
          const cond = this.expression();
          this.expectOp(')');
          return { k: 'While', cond, body: this.statement(), line: t.line };
        }
        if (t.v === 'do') {
          this.next();
          const body = this.statement();
          if (!this.isId('while')) throw this.fail("'while' expected");
          this.next(); this.expectOp('(');
          const cond = this.expression();
          this.expectOp(')'); this.expectOp(';');
          return { k: 'DoWhile', cond, body, line: t.line };
        }
        if (t.v === 'for') return this.forStatement();
        if (t.v === 'return') {
          this.next();
          const value = this.isOp(';') ? null : this.expression();
          this.expectOp(';');
          return { k: 'Return', value, line: t.line };
        }
        if (t.v === 'break' || t.v === 'continue') {
          this.next();
          if (this.tok.t === 'id') throw limit('a labeled break or continue', t.line);
          this.expectOp(';');
          return { k: t.v === 'break' ? 'Break' : 'Continue', line: t.line };
        }
        if (t.v === 'throw') {
          this.next();
          const value = this.expression();
          this.expectOp(';');
          return { k: 'Throw', value, line: t.line };
        }
        if (t.v === 'else') throw this.fail("'else' without 'if'");
        if (this.localDeclStart()) return this.localDecl();
      }
      const expr = this.expression();
      if (!['Assign', 'Call', 'New'].includes(expr.k) && !(expr.k === 'Unary' && (expr.op === '++' || expr.op === '--'))) {
        throw new Problem('not a statement', expr.line);
      }
      this.expectOp(';');
      return { k: 'Expr', expr, line: t.line };
    }
    forStatement() {
      const line = this.next().line;
      this.expectOp('(');
      const each = this.attempt(() => {
        const mods = this.modifiers();
        let type;
        if (this.isId('var')) { this.next(); type = { name: 'var', args: null, dims: 0, line }; } else type = this.type();
        const name = this.ident();
        if (!this.isOp(':')) throw new Problem('not for-each', line);
        this.next();
        return { type, name, final: mods.includes('final') };
      });
      if (each) {
        const iterable = this.expression();
        this.expectOp(')');
        return { k: 'ForEach', ...each, iterable, body: this.statement(), line };
      }
      let init = null;
      if (!this.isOp(';')) {
        if (this.localDeclStart()) init = this.localDecl(false);
        else {
          const exprs = [this.expression()];
          while (this.isOp(',')) { this.next(); exprs.push(this.expression()); }
          init = { k: 'ExprList', exprs, line };
        }
      }
      this.expectOp(';');
      const cond = this.isOp(';') ? null : this.expression();
      this.expectOp(';');
      const update = [];
      if (!this.isOp(')')) { do { update.push(this.expression()); } while (this.isOp(',') && this.next()); }
      this.expectOp(')');
      return { k: 'For', init, cond, update, body: this.statement(), line };
    }
    arrayLiteral() {
      const line = this.expectOp('{').line;
      const elems = [];
      if (!this.isOp('}')) {
        do { if (this.isOp('}')) break; elems.push(this.isOp('{') ? this.arrayLiteral() : this.expression()); } while (this.isOp(',') && this.next());
      }
      this.expectOp('}');
      return { k: 'ArrayLit', elems, line };
    }

    expression() { return this.assignment(); }
    lambdaAhead() {
      if (this.tok.t === 'id' && !RESERVED.has(this.tok.v) && this.isOp('->', 1)) return true;
      if (!this.isOp('(')) return false;
      let depth = 0;
      for (let k = this.i; k < this.toks.length; k++) {
        const t = this.toks[k];
        if (t.t === 'op' && t.v === '(') depth++;
        else if (t.t === 'op' && t.v === ')') { depth--; if (depth === 0) { const after = this.toks[k + 1]; return after?.t === 'op' && after.v === '->'; } }
        else if (t.t === 'eof') return false;
      }
      return false;
    }
    lambda() {
      const line = this.tok.line;
      const params = [];
      if (this.tok.t === 'id') params.push({ name: this.ident(), type: null });
      else {
        this.expectOp('(');
        if (!this.isOp(')')) {
          do {
            const mods = this.modifiers();
            if (this.tok.t === 'id' && (this.isOp(',', 1) || this.isOp(')', 1))) params.push({ name: this.ident(), type: null, final: mods.includes('final') });
            else {
              let type;
              if (this.isId('var')) { this.next(); type = { name: 'var', args: null, dims: 0 }; } else type = this.type();
              params.push({ name: this.ident(), type, final: mods.includes('final') });
            }
          } while (this.isOp(',') && this.next());
        }
        this.expectOp(')');
      }
      this.expectOp('->');
      const body = this.isOp('{') ? this.block() : this.expression();
      return { k: 'Lambda', params, body, line };
    }
    assignment() {
      if (this.lambdaAhead()) return this.lambda();
      const left = this.conditional();
      const t = this.tok;
      if (t.t === 'op' && ['=', '+=', '-=', '*=', '/=', '%='].includes(t.v)) {
        if (!['Name', 'Index', 'Field'].includes(left.k)) throw new Problem('unexpected type: required variable, found value', t.line);
        this.next();
        const value = this.isOp('{') && t.v === '=' ? this.arrayLiteral() : this.assignment();
        return { k: 'Assign', op: t.v, target: left, value, line: t.line };
      }
      return left;
    }
    conditional() {
      const cond = this.binary(0);
      if (this.isOp('?')) {
        const line = this.next().line;
        const a = this.lambdaAhead() ? this.lambda() : this.conditional();
        this.expectOp(':');
        const b = this.lambdaAhead() ? this.lambda() : this.conditional();
        return { k: 'Cond', cond, a, b, line };
      }
      return cond;
    }
    binary(level) {
      const LEVELS = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>=', 'instanceof'], ['+', '-'], ['*', '/', '%']];
      if (level >= LEVELS.length) return this.unary();
      let left = this.binary(level + 1);
      for (;;) {
        const t = this.tok;
        const op = t.t === 'op' || (t.t === 'id' && t.v === 'instanceof') ? t.v : null;
        if (!op || !LEVELS[level].includes(op)) return left;
        if (op === 'instanceof') throw limit('instanceof', t.line);
        if (['|', '^', '&'].includes(op)) throw limit(`the bitwise operator ${op}`, t.line);
        this.next();
        left = { k: 'Bin', op, l: left, r: this.binary(level + 1), line: t.line };
      }
    }
    unary() {
      const t = this.tok;
      if (t.t === 'op' && ['!', '-', '+', '++', '--'].includes(t.v)) {
        this.next();
        const e = this.unary();
        if ((t.v === '++' || t.v === '--') && !['Name', 'Index'].includes(e.k)) throw new Problem('unexpected type: required variable, found value', t.line);
        return { k: 'Unary', op: t.v, e, prefix: true, line: t.line };
      }
      if (t.t === 'op' && t.v === '~') throw limit('the bitwise operator ~', t.line);
      if (this.isOp('(') && this.isId(undefined, 1) && PRIMS.has(this.peek(1).v) && this.isOp(')', 2)) {
        this.next();
        const type = this.next().v;
        this.next();
        return { k: 'Cast', type, e: this.unary(), line: t.line };
      }
      if (this.isOp('(') && this.isId(undefined, 1) && /^[A-Z]/.test(this.peek(1).v) && this.isOp('<', 2)) {
        const save = this.i; this.next();
        const ok = this.attempt(() => { this.type(); return this.isOp(')'); });
        if (ok) throw limit('a cast to a generic type', t.line);
        this.i = save;
      }
      if (this.isOp('(') && this.isId(undefined, 1) && /^[A-Z]/.test(this.peek(1).v) && this.isOp(')', 2)) {
        const after = this.peek(3);
        if (after.t === 'id' || after.t === 'str' || after.t === 'num' || (after.t === 'op' && after.v === '(')) {
          this.next();
          const type = this.next().v;
          this.next();
          return { k: 'Cast', type, e: this.unary(), line: t.line };
        }
      }
      return this.postfix(this.primary());
    }
    args() {
      this.expectOp('(');
      const out = [];
      if (!this.isOp(')')) { do { out.push(this.expression()); } while (this.isOp(',') && this.next()); }
      this.expectOp(')');
      return out;
    }
    postfix(e) {
      for (;;) {
        const t = this.tok;
        if (this.isOp('.')) {
          this.next();
          if (this.isOp('<')) throw limit('explicit generic method arguments', t.line);
          if (this.isId('new')) throw limit('an inner class creation', t.line);
          const nameTok = this.tok;
          const name = this.ident();
          if (this.isOp('(')) e = { k: 'Call', obj: e, name, args: this.args(), line: nameTok.line };
          else e = { k: 'Field', obj: e, name, line: nameTok.line };
          continue;
        }
        if (this.isOp('::')) {
          this.next();
          let name;
          if (this.isId('new')) { this.next(); name = 'new'; } else name = this.ident();
          e = { k: 'MRef', qual: e, name, line: t.line };
          continue;
        }
        if (this.isOp('[')) {
          this.next();
          const idx = this.expression();
          this.expectOp(']');
          e = { k: 'Index', arr: e, idx, line: t.line };
          continue;
        }
        if (t.t === 'op' && (t.v === '++' || t.v === '--')) {
          if (!['Name', 'Index'].includes(e.k)) throw new Problem('unexpected type: required variable, found value', t.line);
          this.next();
          e = { k: 'Unary', op: t.v, e, prefix: false, line: t.line };
          continue;
        }
        return e;
      }
    }
    primary() {
      const t = this.tok;
      if (t.t === 'num') { this.next(); return { k: 'Lit', v: t.v, kind: t.kind, line: t.line }; }
      if (t.t === 'str') { this.next(); return { k: 'Lit', v: t.v, kind: 'String', line: t.line }; }
      if (t.t === 'chr') { this.next(); return { k: 'Lit', v: t.v, kind: 'char', line: t.line }; }
      if (this.isOp('(')) {
        this.next();
        const e = this.expression();
        this.expectOp(')');
        return { k: 'Paren', e, line: t.line };
      }
      if (t.t === 'id') {
        if (t.v === 'true' || t.v === 'false') { this.next(); return { k: 'Lit', v: t.v === 'true', kind: 'boolean', line: t.line }; }
        if (t.v === 'null') { this.next(); return { k: 'Lit', v: null, kind: 'null', line: t.line }; }
        if (t.v === 'this' || t.v === 'super') throw limit(`'${t.v}'`, t.line);
        if (t.v === 'switch') throw limit('a switch expression', t.line);
        if (t.v === 'new') return this.creator();
        if (PRIMS.has(t.v) && t.v !== 'void') {
          if (this.isOp('[', 1)) throw limit('an array constructor reference', t.line);
          throw this.fail('illegal start of expression');
        }
        if (RESERVED.has(t.v)) throw this.fail('illegal start of expression');
        this.next();
        if (this.isOp('<') && this.genericBeforeRef()) throw limit('a generic type before ::', t.line);
        if (this.isOp('(')) return { k: 'Call', obj: null, name: t.v, args: this.args(), line: t.line };
        return { k: 'Name', name: t.v, line: t.line };
      }
      if (t.t === 'eof') throw new Problem('reached end of file while parsing', this.toks[Math.max(0, this.i - 1)].line);
      throw this.fail('illegal start of expression');
    }
    genericBeforeRef() {
      return Boolean(this.attempt(() => {
        const save = this.i;
        this.i--;
        this.type();
        const ok = this.isOp('::');
        this.i = save;
        if (!ok) throw new Problem('no', 0);
        return true;
      }));
    }
    creator() {
      const line = this.next().line;
      const type = this.type();
      if (type.dims > 0 || this.isOp('[')) {
        const dims = [];
        if (type.dims > 0 && this.isOp('{')) return { k: 'NewArray', type: { ...type, dims: 0 }, dims: [], depth: type.dims, init: this.arrayLiteral(), line };
        while (this.isOp('[')) {
          this.next();
          if (this.isOp(']')) { this.next(); dims.push(null); continue; }
          dims.push(this.expression());
          this.expectOp(']');
        }
        let init = null;
        if (this.isOp('{')) init = this.arrayLiteral();
        return { k: 'NewArray', type, dims, depth: dims.length + type.dims, init, line };
      }
      const args = this.args();
      if (this.isOp('{')) throw limit('an anonymous class', line);
      return { k: 'New', type, args, line };
    }
  }

  // ---------- values ----------
  class JDouble { constructor(v) { this.v = v; } }
  class JChar { constructor(c) { this.c = c; } }
  let identitySeq = 1;
  const identity = new WeakMap();
  const identityOf = (o) => { if (!identity.has(o)) identity.set(o, identitySeq++); return identity.get(o); };
  class JList { constructor(items = [], kind = 'ArrayList', immutable = false) { this.a = items; this.kind = kind; this.immutable = immutable; this.mod = 0; } }
  class JArray { constructor(items, elem) { this.a = items; this.elem = elem; } }
  class JDeque { constructor() { this.a = []; this.mod = 0; } }
  class JIter { constructor(src) { this.src = src; this.cursor = 0; this.last = -1; this.expected = src.mod; this.snap = src instanceof JList ? null : src.items().slice(); } }
  class JBuilder { constructor(s = '') { this.s = s; } }
  class JOptional { constructor(present, v, kind = 'Optional') { this.present = present; this.v = v; this.kind = kind; } }
  class JRecord { constructor(type, values) { this.type = type; this.values = values; } }
  class JTypeRef { constructor(name) { this.name = name; } }
  class JPrint {}
  class JFn {
    constructor(call, iface = null, arity = null, describe = 'lambda') { this.call = call; this.iface = iface; this.arity = arity; this.describe = describe; }
    as(iface) { const copy = new JFn(this.call, iface, this.arity, this.describe); return copy; }
  }
  class JCollector { constructor(supply, accumulate, finish) { this.supply = supply; this.accumulate = accumulate; this.finish = finish; } }
  class JEntry { constructor(k, v) { this.k = k; this.v = v; } }
  class JResultSet { constructor(columns, rows) { this.columns = columns; this.rows = rows; this.at = -1; } }
  const PRINT = new JPrint();
  const isNum = (v) => typeof v === 'number' || v instanceof JDouble || v instanceof JChar;
  const num = (v) => (v instanceof JDouble ? v.v : v instanceof JChar ? v.c.charCodeAt(0) : v);
  const isInt = (v) => typeof v === 'number';

  // Java hashCode emulation so HashMap/HashSet iteration order matches the JDK for common keys.
  function strHash(s) { let h = 0; for (let k = 0; k < s.length; k++) h = (Math.imul(31, h) + s.charCodeAt(k)) | 0; return h; }
  function longHash(v) {
    if (Number.isInteger(v) && v >= -2147483648 && v <= 2147483647) return v | 0;
    const b = BigInt.asIntN(64, BigInt(Math.trunc(v)));
    return Number(BigInt.asIntN(32, b ^ (BigInt.asUintN(64, b) >> 32n)));
  }
  function doubleHash(v) {
    const view = new DataView(new ArrayBuffer(8));
    view.setFloat64(0, v === 0 ? 0 : v);
    const hi = view.getInt32(0);
    const lo = view.getInt32(4);
    return (hi ^ lo) | 0;
  }
  function jHash(v) {
    if (v === null || v === undefined) return 0;
    if (typeof v === 'string') return strHash(v);
    if (typeof v === 'number') return longHash(v);
    if (typeof v === 'boolean') return v ? 1231 : 1237;
    if (v instanceof JDouble) return doubleHash(v.v);
    if (v instanceof JChar) return v.c.charCodeAt(0);
    if (v instanceof JRecord) { let h = 0; for (const value of v.values) h = (Math.imul(31, h) + jHash(value)) | 0; return h; }
    if (v instanceof JList) { let h = 1; for (const value of v.a) h = (Math.imul(31, h) + jHash(value)) | 0; return h; }
    if (v instanceof JOptional) return v.present ? jHash(v.v) : 0;
    if (v instanceof JSet) { let h = 0; for (const value of v.items()) h = (h + jHash(value)) | 0; return h; }
    if (v instanceof JMap) { let h = 0; for (const e of v.entries()) h = (h + (jHash(e.k) ^ jHash(e.v))) | 0; return h; }
    return null;
  }
  function jKey(v) {
    if (v === null || v === undefined) return 'null';
    if (typeof v === 'string') return `s:${v}`;
    if (typeof v === 'number') return `n:${v}`;
    if (typeof v === 'boolean') return `b:${v}`;
    if (v instanceof JDouble) return `d:${v.v}`;
    if (v instanceof JChar) return `c:${v.c}`;
    if (v instanceof JRecord) return `r:${v.type.name}(${v.values.map(jKey).join(',')})`;
    if (v instanceof JList) return `l:[${v.a.map(jKey).join(',')}]`;
    if (v instanceof JOptional) return v.present ? `o:${jKey(v.v)}` : 'o:empty';
    if (v instanceof JSet) return `S:{${[...v.items()].map(jKey).sort().join(',')}}`;
    if (v instanceof JMap) return `M:{${v.entries().map((e) => `${jKey(e.k)}=${jKey(e.v)}`).sort().join(',')}}`;
    return `id:${identityOf(v)}`;
  }
  const tableSizeFor = (c) => { let n = 1; while (n < c) n *= 2; return Math.max(1, n); };
  class JMap {
    // HashMap order follows the JDK: a power-of-two table, spread hash, tail insertion for put and
    // head insertion for computeIfAbsent/merge, and order-preserving splits on resize.
    constructor(kind = 'HashMap', comparator = null, capacity = 16) {
      this.kind = kind; this.comparator = comparator; this.cap = capacity; this.table = null; this.byKey = new Map(); this.seq = 0; this.mod = 0; this.unpredictable = false;
    }
    get size() { return this.byKey.size; }
    find(k) { return this.byKey.get(jKey(k)); }
    get(k) { const e = this.find(k); return e ? e.v : null; }
    has(k) { return this.byKey.has(jKey(k)); }
    index(h) { return (h ^ (h >>> 16)) & (this.cap - 1); }
    resize() {
      const old = this.table;
      if (old) this.cap *= 2;
      this.table = Array.from({ length: this.cap }, () => []);
      if (old) for (const bucket of old) for (const e of bucket) this.table[this.index(e.h)].push(e);
    }
    put(k, v, mode = 'put') {
      const key = jKey(k);
      const existing = this.byKey.get(key);
      if (existing) { const old = existing.v; existing.v = v; return old; }
      if (this.kind === 'TreeMap' && k === null) throw new JavaThrow('NullPointerException', null);
      let h = jHash(k);
      if (h === null) { this.unpredictable = true; h = 0; }
      const e = { k, v, h, seq: this.seq++ };
      if (mode === 'compute') { if (!this.table || this.byKey.size > this.cap * 0.75) this.resize(); } else if (!this.table) this.resize();
      this.byKey.set(key, e);
      const bucket = this.table[this.index(h)];
      if (mode === 'compute') bucket.unshift(e); else bucket.push(e);
      this.mod++;
      if (mode !== 'compute' && this.byKey.size > this.cap * 0.75) this.resize();
      return null;
    }
    remove(k) {
      const key = jKey(k);
      const e = this.byKey.get(key);
      if (!e) return null;
      this.byKey.delete(key);
      const bucket = this.table[this.index(e.h)];
      bucket.splice(bucket.indexOf(e), 1);
      this.mod++;
      return e.v;
    }
    clear() { this.byKey.clear(); if (this.table) this.table.forEach((bucket) => { bucket.length = 0; }); this.mod++; }
    entries() {
      let list;
      if (this.kind === 'HashMap' && !this.unpredictable) list = this.table ? this.table.flat() : [];
      else {
        list = [...this.byKey.values()];
        if (this.kind === 'TreeMap') list.sort((a, b) => (this.comparator ? this.comparator(a.k, b.k) : compareNatural(a.k, b.k)));
        else if (this.kind === 'Partition') list.sort((a, b) => Number(a.k) - Number(b.k));
        else list.sort((a, b) => a.seq - b.seq);
      }
      return list.map((e) => new JEntry(e.k, e.v));
    }
    get orderNote() {
      if (this.kind === 'Unspecified') return 'Map.of and Set.of iteration order is unspecified in Java; this editor shows insertion order.';
      if (this.kind === 'HashMap' && this.unpredictable) return 'HashMap order for these key types depends on identity hash codes in Java; this editor shows insertion order.';
      return null;
    }
  }
  class JSet {
    constructor(kind = 'HashSet', comparator = null, capacity = 16) { this.m = new JMap(kind === 'HashSet' ? 'HashMap' : kind === 'TreeSet' ? 'TreeMap' : kind === 'Unspecified' ? 'Unspecified' : 'LinkedHashMap', comparator, capacity); this.kind = kind; this.immutable = false; }
    get size() { return this.m.size; }
    add(v) { if (this.m.has(v)) return false; this.m.put(v, true); return true; }
    has(v) { return this.m.has(v); }
    remove(v) { return this.m.remove(v) !== null; }
    items() { return this.m.entries().map((e) => e.k); }
    get mod() { return this.m.mod; }
  }

  function jEquals(a, b) {
    if (a === b) return true;
    if (a === null || b === null || a === undefined || b === undefined) return false;
    if (isNum(a) && isNum(b)) return num(a) === num(b);
    if (typeof a === 'string' || typeof b === 'string' || typeof a === 'boolean' || typeof b === 'boolean') return a === b;
    if (a instanceof JRecord && b instanceof JRecord) return a.type === b.type && a.values.every((value, k) => jEquals(value, b.values[k]));
    const listLike = (x) => x instanceof JList || x instanceof JDeque;
    if (listLike(a) && listLike(b)) return a instanceof JList && b instanceof JList && a.a.length === b.a.length && a.a.every((value, k) => jEquals(value, b.a[k]));
    if (a instanceof JSet && b instanceof JSet) return a.size === b.size && a.items().every((value) => b.has(value));
    if (a instanceof JMap && b instanceof JMap) return a.size === b.size && a.entries().every((e) => b.has(e.k) && jEquals(e.v, b.get(e.k)));
    if (a instanceof JOptional && b instanceof JOptional) return a.present === b.present && (!a.present || jEquals(a.v, b.v));
    if (a instanceof JEntry && b instanceof JEntry) return jEquals(a.k, b.k) && jEquals(a.v, b.v);
    return false;
  }
  function fmtDouble(d) {
    if (Number.isNaN(d)) return 'NaN';
    if (!Number.isFinite(d)) return d > 0 ? 'Infinity' : '-Infinity';
    if (Number.isInteger(d) && Math.abs(d) < 1e7) return `${d}.0`;
    const abs = Math.abs(d);
    if (abs >= 1e-3 && abs < 1e7) return String(d);
    const [mantissa, exponent] = d.toExponential().split('e');
    return `${mantissa.includes('.') ? mantissa : `${mantissa}.0`}E${Number(exponent)}`;
  }
  function jStr(v) {
    if (v === null || v === undefined) return 'null';
    if (typeof v === 'string') return v;
    if (typeof v === 'number' || typeof v === 'boolean') return String(v);
    if (v instanceof JDouble) return fmtDouble(v.v);
    if (v instanceof JChar) return v.c;
    if (v instanceof JList) return `[${v.a.map(jStr).join(', ')}]`;
    if (v instanceof JDeque) return `[${v.a.slice().reverse().map(jStr).join(', ')}]`;
    if (v instanceof JSet) return `[${v.items().map(jStr).join(', ')}]`;
    if (v instanceof JMap) return `{${v.entries().map((e) => `${jStr(e.k)}=${jStr(e.v)}`).join(', ')}}`;
    if (v instanceof JEntry) return `${jStr(v.k)}=${jStr(v.v)}`;
    if (v instanceof JOptional) return v.present ? `${v.kind}[${jStr(v.v)}]` : `${v.kind}.empty`;
    if (v instanceof JRecord) return `${v.type.name}[${v.type.fields.map((f, k) => `${f.name}=${jStr(v.values[k])}`).join(', ')}]`;
    if (v instanceof JBuilder) return v.s;
    if (v instanceof JArray) return `${v.elem === 'int' ? '[I' : '[L'}@${identityOf(v).toString(16)} (Java prints a type code and identity hash for arrays)`;
    if (v instanceof JFn) return `Practice$$Lambda@${identityOf(v).toString(16)} (Java prints an implementation-specific lambda name)`;
    if (v instanceof JStream) return `java.util.stream.ReferencePipeline@${identityOf(v).toString(16)} (a stream object, not its elements)`;
    if (v instanceof JResultSet) return 'ResultSet (practice stand-in)';
    return String(v);
  }
  function orderNotes(v, notes = new Set()) {
    if (v instanceof JMap) { if (v.orderNote) notes.add(v.orderNote); v.entries().forEach((e) => { orderNotes(e.k, notes); orderNotes(e.v, notes); }); }
    else if (v instanceof JSet) { if (v.m.orderNote) notes.add(v.m.orderNote); v.items().forEach((x) => orderNotes(x, notes)); }
    else if (v instanceof JList) v.a.forEach((x) => orderNotes(x, notes));
    return notes;
  }
  function typeName(v) {
    if (v === null || v === undefined) return 'null';
    if (typeof v === 'string') return 'String';
    if (typeof v === 'number') return 'int';
    if (typeof v === 'boolean') return 'boolean';
    if (v instanceof JDouble) return 'double';
    if (v instanceof JChar) return 'char';
    if (v instanceof JList) return v.kind === 'ArrayList' || v.kind === 'LinkedList' ? v.kind : 'List';
    if (v instanceof JSet) return v.kind === 'Unspecified' ? 'Set' : v.kind;
    if (v instanceof JMap) return v.kind === 'Unspecified' || v.kind === 'Partition' ? 'Map' : v.kind;
    if (v instanceof JOptional) return v.kind;
    if (v instanceof JRecord) return v.type.name;
    if (v instanceof JFn) return v.iface || 'lambda';
    if (v instanceof JStream) return v.prim ? 'IntStream' : 'Stream';
    if (v instanceof JDeque) return 'ArrayDeque';
    if (v instanceof JIter) return 'Iterator';
    if (v instanceof JBuilder) return 'StringBuilder';
    if (v instanceof JArray) return `${v.elem}[]`;
    if (v instanceof JEntry) return 'Map.Entry';
    if (v instanceof JResultSet) return 'ResultSet';
    if (v instanceof JTypeRef) return v.name;
    return 'Object';
  }
  function compareNatural(a, b) {
    if (a === null || b === null) throw new JavaThrow('NullPointerException', null);
    if (isNum(a) && isNum(b)) return num(a) < num(b) ? -1 : num(a) > num(b) ? 1 : 0;
    if (typeof a === 'string' && typeof b === 'string') {
      const n = Math.min(a.length, b.length);
      for (let k = 0; k < n; k++) if (a.charCodeAt(k) !== b.charCodeAt(k)) return a.charCodeAt(k) - b.charCodeAt(k);
      return a.length - b.length;
    }
    if (typeof a === 'boolean' && typeof b === 'boolean') return a === b ? 0 : a ? 1 : -1;
    const culprit = typeof a === 'string' || isNum(a) || typeof a === 'boolean' ? b : a;
    throw new JavaThrow('ClassCastException', `class ${typeName(culprit)} cannot be cast to class java.lang.Comparable`);
  }

  // ---------- streams ----------
  const REUSED = 'stream has already been operated upon or closed';
  class JStream {
    constructor(source, prim = false) { this.source = source; this.prim = prim; this.used = false; }
    take() { if (this.used) throw new JavaThrow('IllegalStateException', REUSED); this.used = true; return this.source; }
  }
  const streamOf = (items, prim = false) => new JStream(function* gen() { for (let k = 0; k < items.length; k++) yield items[k]; }, prim);

  // ---------- interpreter ----------
  const FI = {
    Predicate: 'test', BiPredicate: 'test', IntPredicate: 'test', Function: 'apply', BiFunction: 'apply', UnaryOperator: 'apply', BinaryOperator: 'apply',
    IntFunction: 'apply', IntUnaryOperator: 'applyAsInt', IntBinaryOperator: 'applyAsInt', Consumer: 'accept', BiConsumer: 'accept',
    IntConsumer: 'accept', Supplier: 'get', IntSupplier: 'getAsInt', BooleanSupplier: 'getAsBoolean', ToIntFunction: 'applyAsInt',
    ToLongFunction: 'applyAsLong', ToDoubleFunction: 'applyAsDouble', Comparator: 'compare', Runnable: 'run', Callable: 'call',
  };
  const FI_ARITY = { BiPredicate: 2, BiFunction: 2, BinaryOperator: 2, IntBinaryOperator: 2, BiConsumer: 2, Comparator: 2, Supplier: 0, IntSupplier: 0, BooleanSupplier: 0, Runnable: 0, Callable: 0 };
  const arityOf = (iface) => FI_ARITY[iface] ?? 1;
  const QUALIFIED = {
    IllegalStateException: 'java.lang', IllegalArgumentException: 'java.lang', NullPointerException: 'java.lang', NumberFormatException: 'java.lang',
    IndexOutOfBoundsException: 'java.lang', ArrayIndexOutOfBoundsException: 'java.lang', StringIndexOutOfBoundsException: 'java.lang',
    ArithmeticException: 'java.lang', UnsupportedOperationException: 'java.lang', ClassCastException: 'java.lang', RuntimeException: 'java.lang',
    NoSuchElementException: 'java.util', ConcurrentModificationException: 'java.util', SQLException: 'java.sql',
  };
  const KNOWN_TYPES = new Set(['String', 'Integer', 'Long', 'Double', 'Boolean', 'Character', 'Math', 'Objects', 'System', 'List', 'ArrayList', 'LinkedList',
    'Set', 'HashSet', 'LinkedHashSet', 'TreeSet', 'Map', 'HashMap', 'LinkedHashMap', 'TreeMap', 'Optional', 'OptionalInt', 'OptionalDouble', 'Stream', 'IntStream',
    'Collectors', 'Comparator', 'Collections', 'Arrays', 'ArrayDeque', 'Deque', 'Queue', 'StringBuilder', 'Object', 'Iterable', 'Collection', 'ResultSet',
    'Map.Entry', 'Entry', 'Iterator', ...Object.keys(FI), ...Object.keys(QUALIFIED), 'Practice', 'Number']);
  const EXCEPTIONS = new Set(Object.keys(QUALIFIED));
  const STREAM_RESULT = new Set(['filter', 'map', 'mapToInt', 'mapToObj', 'sorted', 'distinct', 'limit', 'skip', 'peek', 'flatMap', 'boxed']);

  /* Patch 20: method references against a declared functional-interface type (JLS 15.13.1), in javac's words. */
  const MR_PRIMS = new Set(['int', 'long', 'double', 'boolean', 'char', 'short', 'byte', 'float']);
  const MR_BOX = { int: 'Integer', long: 'Long', double: 'Double', boolean: 'Boolean', char: 'Character', short: 'Short', byte: 'Byte', float: 'Float' };
  const MR_UNBOX = Object.fromEntries(Object.entries(MR_BOX).map(([p, w]) => [w, p]));
  const MR_WIDEN = { byte: 'short int long float double', short: 'int long float double', char: 'int long float double', int: 'long float double', long: 'float double', float: 'double', double: '', boolean: '' };
  const MR_NUM_SUPERS = new Set(['Object', 'Number', 'Comparable', 'Serializable', 'Constable', 'ConstantDesc']);
  const MR_SUPERS = {
    String: new Set(['Object', 'CharSequence', 'Comparable', 'Serializable', 'Constable', 'ConstantDesc']),
    Integer: MR_NUM_SUPERS, Long: MR_NUM_SUPERS, Double: MR_NUM_SUPERS, Float: MR_NUM_SUPERS,
    Short: new Set(['Object', 'Number', 'Comparable', 'Serializable', 'Constable']), Byte: new Set(['Object', 'Number', 'Comparable', 'Serializable', 'Constable']),
    Boolean: new Set(['Object', 'Comparable', 'Serializable', 'Constable']), Character: new Set(['Object', 'Comparable', 'Serializable', 'Constable']),
    Math: new Set(['Object']), Objects: new Set(['Object']),
  };
  const MR_RECORD_SUPERS = new Set(['Object', 'Record']);
  /* Every overload of each listed name (JDK 25), "s|i name(params)result"; "..." marks varargs and "?" a generic type, which leave the name undecided. */
  const MR_TABLE = (() => {
    const wrap = (W, p) => `s toString(${p})String|i toString()String|s hashCode(${p})int|i hashCode()int|s valueOf(${p})${W}|s valueOf(String)${W}|s compare(${p},${p})int|i compareTo(${W})int|i equals(Object)boolean`;
    const num = (W, p, parse) => `${wrap(W, p)}|s ${parse}(String)${p}|s sum(${p},${p})${p}|s max(${p},${p})${p}|s min(${p},${p})${p}|i intValue()int|i longValue()long|i doubleValue()double`;
    const isX = (n) => `s ${n}(char)boolean|s ${n}(int)boolean`;
    const spec = {
      Integer: num('Integer', 'int', 'parseInt') + '|s toString(int,int)String|s valueOf(String,int)Integer|s parseInt(String,int)int|s parseInt(CharSequence,int,int,int)int|s signum(int)int|s toBinaryString(int)String|s toHexString(int)String|s toOctalString(int)String|s bitCount(int)int',
      Long: num('Long', 'long', 'parseLong') + '|s toString(long,int)String|s valueOf(String,int)Long|s parseLong(String,int)long|s parseLong(CharSequence,int,int,int)long|s signum(long)int',
      Double: num('Double', 'double', 'parseDouble') + '|s isNaN(double)boolean|i isNaN()boolean|s isInfinite(double)boolean|i isInfinite()boolean|s isFinite(double)boolean',
      Boolean: wrap('Boolean', 'boolean') + '|s parseBoolean(String)boolean|s logicalAnd(boolean,boolean)boolean|s logicalOr(boolean,boolean)boolean|s logicalXor(boolean,boolean)boolean|i booleanValue()boolean',
      Character: wrap('Character', 'char').replace('s valueOf(String)Character|', '') + '|s toString(int)String|' + ['isDigit', 'isLetter', 'isLetterOrDigit', 'isUpperCase', 'isLowerCase', 'isWhitespace'].map(isX).join('|') + '|s toUpperCase(char)char|s toUpperCase(int)int|s toLowerCase(char)char|s toLowerCase(int)int|s getNumericValue(char)int|s getNumericValue(int)int|i charValue()char',
      String: 's valueOf(Object)String|s valueOf(char[])String|s valueOf(char[],int,int)String|s valueOf(boolean)String|s valueOf(char)String|s valueOf(int)String|s valueOf(long)String|s valueOf(float)String|s valueOf(double)String|s join(CharSequence,CharSequence...)String|s join(CharSequence,Iterable)String|s format(String,Object...)String|i length()int|i isEmpty()boolean|i isBlank()boolean|i charAt(int)char|i substring(int)String|i substring(int,int)String|i indexOf(int)int|i indexOf(int,int)int|i indexOf(int,int,int)int|i indexOf(String)int|i indexOf(String,int)int|i indexOf(String,int,int)int|i lastIndexOf(int)int|i lastIndexOf(int,int)int|i lastIndexOf(String)int|i lastIndexOf(String,int)int|i contains(CharSequence)boolean|i startsWith(String)boolean|i startsWith(String,int)boolean|i endsWith(String)boolean|i equals(Object)boolean|i equalsIgnoreCase(String)boolean|i compareTo(String)int|i compareToIgnoreCase(String)int|i toUpperCase()String|i toUpperCase(Locale)String|i toLowerCase()String|i toLowerCase(Locale)String|i trim()String|i strip()String|i stripLeading()String|i stripTrailing()String|i repeat(int)String|i concat(String)String|i replace(char,char)String|i replace(CharSequence,CharSequence)String|i hashCode()int|i toString()String|i matches(String)boolean|i split(String)String[]|i split(String,int)String[]|i toCharArray()char[]',
      Math: ['abs', 'negateExact'].map((n) => `s ${n}(int)int|s ${n}(long)long` + (n === 'abs' ? '|s abs(float)float|s abs(double)double' : '')).join('|') + '|' + ['max', 'min'].map((n) => `s ${n}(int,int)int|s ${n}(long,long)long|s ${n}(float,float)float|s ${n}(double,double)double`).join('|') + '|' + ['addExact', 'subtractExact'].map((n) => `s ${n}(int,int)int|s ${n}(long,long)long`).join('|') + '|s multiplyExact(int,int)int|s multiplyExact(long,int)long|s multiplyExact(long,long)long|' + ['floorMod', 'floorDiv'].map((n) => `s ${n}(int,int)int|s ${n}(long,int)${n === 'floorMod' ? 'int' : 'long'}|s ${n}(long,long)long`).join('|') + '|s sqrt(double)double|s cbrt(double)double|s pow(double,double)double|s hypot(double,double)double|s log(double)double|s ceil(double)double|s floor(double)double|s round(double)long|s round(float)int|s signum(double)double|s signum(float)float|s toIntExact(long)int|s random()double',
      Objects: 's equals(Object,Object)boolean|s isNull(Object)boolean|s nonNull(Object)boolean|s toString(Object)String|s toString(Object,String)String|s hashCode(Object)int|s hash(Object...)int|s requireNonNull(?)?|s requireNonNull(?,String)?',
      PrintStream: ['println', 'print'].map((n) => ['boolean', 'char', 'int', 'long', 'float', 'double', 'char[]', 'String', 'Object'].map((p) => `i ${n}(${p})void`).join('|')).join('|') + '|i println()void|i printf(String,Object...)PrintStream',
    };
    const table = {};
    for (const [cls, text] of Object.entries(spec)) {
      table[cls] = text.split('|').map((row) => {
        const m = /^([si]) (\w+)\(([^)]*)\)(.+)$/.exec(row);
        const params = m[3] ? m[3].split(',') : [];
        return { st: m[1] === 's', name: m[2], params, ret: m[4], unknown: /\.\.\.|\?/.test(m[3] + m[4]) };
      });
    }
    return table;
  })();
  const MR_AMBIG = { Integer: 'toString hashCode', Long: 'toString hashCode', Double: 'toString hashCode isNaN isInfinite', Boolean: 'toString hashCode', Character: 'toString hashCode' };
  const MR_INV = 'incompatible types: invalid method reference: ';
  let MR_RECS = new Map();
  const mrTypeStr = (t) => {
    if (!t || t.name === '?' || t.name === 'var') return null;
    const inner = t.args && t.args.length ? '<' + t.args.map((x) => mrTypeStr(x) ?? '?').join(',') + '>' : '';
    return t.name + inner + '[]'.repeat(t.dims || 0);
  };
  const mrSub = (a, b) => {
    if (a === b) return true;
    if (MR_PRIMS.has(a) || MR_PRIMS.has(b)) return false;
    if (b === 'Object') return true;
    const sup = MR_SUPERS[a] || (MR_RECS.has(a) ? MR_RECORD_SUPERS : null);
    if (sup) return sup.has(b.split('<')[0]) ? (b.includes('<') ? null : true) : false;
    if (MR_SUPERS[b] || MR_RECS.has(b)) return false;
    return null;
  };
  const mrConv = (a, f, loose) => {
    const pa = MR_PRIMS.has(a), pf = MR_PRIMS.has(f);
    if (pa && pf) return a === f || MR_WIDEN[a].split(' ').includes(f);
    if (!pa && !pf) return mrSub(a, f);
    if (!loose) return false;
    if (pa) return mrSub(MR_BOX[a], f);
    const u = MR_UNBOX[a];
    return u ? u === f || MR_WIDEN[u].split(' ').includes(f) : false;
  };
  const mrMethods = (cls, name) => {
    if (MR_RECS.has(cls)) {
      const field = MR_RECS.get(cls).find((x) => x.name === name);
      if (field) return [{ st: false, name, params: [], ret: mrTypeStr(field.type) ?? '?', unknown: false }];
      if (name === 'toString') return [{ st: false, name, params: [], ret: 'String', unknown: false }];
      if (name === 'hashCode') return [{ st: false, name, params: [], ret: 'int', unknown: false }];
      if (name === 'equals') return [{ st: false, name, params: ['Object'], ret: 'boolean', unknown: false }];
      return null;
    }
    const found = (MR_TABLE[cls] || []).filter((m) => m.name === name);
    return found.length ? found : null;
  };
  /* Overload resolution in javac's phases: strict, then loose (boxing); { unknown } when this patch cannot tell. */
  const mrResolve = (cands, args) => {
    if (cands.some((m) => m.unknown)) return { unknown: true };
    for (const loose of [false, true]) {
      const app = [];
      for (const m of cands) {
        if (m.params.length !== args.length) continue;
        let ok = true;
        for (let k = 0; k < args.length && ok; k++) { const c = mrConv(args[k], m.params[k], loose); if (c === null) return { unknown: true }; ok = c; }
        if (ok) app.push(m);
      }
      if (app.length) {
        const best = app.filter((m1) => app.every((m2) => m1 === m2 || m1.params.every((p, k) => mrConv(p, m2.params[k], false) === true)));
        return best.length === 1 ? { app, best: best[0] } : { unknown: true };
      }
    }
    return { app: [], best: null };
  };
  const mrFunctionType = (t) => {
    if (t.dims) return null;
    const a = (t.args || []).map(mrTypeStr);
    if (a.some((x) => x === null)) return null;
    const n = a.length;
    const fts = {
      Predicate: [1, () => [[a[0]], 'boolean']], BiPredicate: [2, () => [[a[0], a[1]], 'boolean']], IntPredicate: [0, () => [['int'], 'boolean']],
      Function: [2, () => [[a[0]], a[1]]], BiFunction: [3, () => [[a[0], a[1]], a[2]]], UnaryOperator: [1, () => [[a[0]], a[0]]], BinaryOperator: [1, () => [[a[0], a[0]], a[0]]],
      IntFunction: [1, () => [['int'], a[0]]], IntUnaryOperator: [0, () => [['int'], 'int']], IntBinaryOperator: [0, () => [['int', 'int'], 'int']],
      Consumer: [1, () => [[a[0]], 'void']], BiConsumer: [2, () => [[a[0], a[1]], 'void']], IntConsumer: [0, () => [['int'], 'void']],
      Supplier: [1, () => [[], a[0]]], IntSupplier: [0, () => [[], 'int']], BooleanSupplier: [0, () => [[], 'boolean']],
      ToIntFunction: [1, () => [[a[0]], 'int']], ToLongFunction: [1, () => [[a[0]], 'long']], ToDoubleFunction: [1, () => [[a[0]], 'double']],
      Comparator: [1, () => [[a[0], a[0]], 'int']], Runnable: [0, () => [[], 'void']], Callable: [1, () => [[], a[0]]],
    };
    const ft = fts[t.name];
    if (!ft || ft[0] !== n) return null;
    const [p, r] = ft[1]();
    return { p, r };
  };
  const mrQualType = (q, lookup) => {
    if (q.k === 'Paren') return mrQualType(q.e, lookup);
    if (q.k === 'Lit' && q.kind === 'String') return 'String';
    if (q.k === 'Name') { const sym = lookup(q.name); return sym && sym.type ? mrTypeStr(sym.type) : null; }
    if (q.k === 'Field' && q.obj.k === 'Name' && q.obj.name === 'System' && q.name === 'out' && !lookup('System')) return 'PrintStream';
    return null;
  };
  /* true: javac accepts it; null: not decided here; throws javac's error when javac rejects it. */
  function mrCheck(e, target, lookup) {
    if (e.k !== 'MRef' || e.name === 'new' || !target) return null;
    const ft = mrFunctionType(target);
    if (!ft) return null;
    const unbound = e.qual.k === 'Name' && !lookup(e.qual.name);
    const cls = unbound ? e.qual.name : mrQualType(e.qual, lookup);
    if (!cls) return null;
    const cands = mrMethods(cls, e.name);
    if (!cands) return null;
    const line = e.qual.line ?? e.line;
    const where = (MR_RECS.has(cls) ? 'record ' : 'class ') + cls;
    const sig = (m) => `${m.name}(${m.params.join(',')})`;
    const list = (xs) => (xs.length ? xs.join(',') : 'no arguments');
    const none = (args) => {
      const fit = cands.filter((m) => m.params.length === args.length);
      if (fit.length === 1) {
        const k = fit[0].params.findIndex((f, i) => mrConv(args[i], f, true) === false);
        if (k < 0) return null;
        return new Problem(`${MR_INV}incompatible types: ${args[k]} cannot be converted to ${fit[0].params[k]}`, line);
      }
      if (cands.length === 1) return new Problem(`${MR_INV}method ${e.name} in ${where} cannot be applied to given types; required: ${list(cands[0].params)}; found: ${list(args)}; reason: actual and formal argument lists differ in length`, line);
      return new Problem(`${MR_INV}no suitable method found for ${e.name}(${list(args)})`, line);
    };
    const fail = (problem) => { if (!problem) return null; throw problem; };
    let decl;
    if (!unbound) {
      const r = mrResolve(cands, ft.p);
      if (r.unknown) return null;
      if (!r.best) return fail(none(ft.p));
      if (r.best.st) throw new Problem(`${MR_INV}unexpected static method ${sig(r.best)} found in bound lookup`, line);
      decl = r.best;
    } else {
      const r1 = mrResolve(cands, ft.p);
      if (r1.unknown) return null;
      let r2 = { app: [], best: null };
      if (ft.p.length) {
        const sub = mrSub(ft.p[0], cls);
        if (sub === null) return null;
        if (sub) { r2 = mrResolve(cands, ft.p.slice(1)); if (r2.unknown) return null; }
      }
      const s1 = Boolean(r1.best && r1.best.st), ns2 = r2.app.some((m) => !m.st);
      if (s1 && !ns2) decl = r1.best;
      else if (!r1.app.some((m) => m.st) && r2.best && !r2.best.st) decl = r2.best;
      else if (s1 && ns2) {
        if (!r2.best || r2.best.st) return null;
        throw new Problem(`${MR_INV}reference to ${e.name} is ambiguous; both method ${sig(r1.best)} in ${cls} and method ${sig(r2.best)} in ${cls} match`, line);
      } else if (r1.best && !r1.best.st && !r2.app.length) throw new Problem(`${MR_INV}unexpected instance method ${sig(r1.best)} found in unbound lookup`, line);
      else if (!r1.app.length && !r2.app.length) return fail(none(ft.p));
      else return null;
    }
    if (ft.r === 'void') return true;
    if (decl.ret === 'void') throw new Problem(`incompatible types: bad return type in method reference: void cannot be converted to ${ft.r}`, line);
    const ok = mrConv(decl.ret, ft.r, true);
    if (ok === null) return null;
    if (!ok) throw new Problem(`incompatible types: bad return type in method reference: ${decl.ret} cannot be converted to ${ft.r}`, line);
    return true;
  }
  /* (d) groupingBy/partitioningBy with a counting or summing collector assigned to a Map of another value type. */
  const MR_DOWN = { counting: 'Long', summingInt: 'Integer', summingLong: 'Long', summingDouble: 'Double', averagingInt: 'Double', averagingLong: 'Double', averagingDouble: 'Double' };
  const mrCollector = (c, name, staticImports) => c && c.k === 'Call' && c.name === name && (c.obj ? c.obj.k === 'Name' && c.obj.name === 'Collectors' : staticImports.get(name) === 'Collectors');
  function mrCollectCheck(init, type, staticImports, lookup) {
    if (!init || init.k !== 'Call' || init.name !== 'collect' || !init.obj || init.args.length !== 1) return;
    if (type.name !== 'Map' || type.dims || !type.args || type.args.length !== 2) return;
    const declared = type.args[1];
    if ((declared.args && declared.args.length) || declared.dims || !['Integer', 'Long', 'Double'].includes(declared.name)) return;
    if (lookup('Collectors')) return;
    const g = init.args[0];
    if (!(g.k === 'Call' && g.args.length === 2 && (mrCollector(g, 'groupingBy', staticImports) || mrCollector(g, 'partitioningBy', staticImports)))) return;
    const got = Object.keys(MR_DOWN).find((n) => mrCollector(g.args[1], n, staticImports));
    if (got && MR_DOWN[got] !== declared.name) throw new Problem(`incompatible types: inference variable D has incompatible equality constraints ${declared.name},${MR_DOWN[got]}`, init.line);
  }

  function analyze(program, context) {
    // Scope analysis: names, duplicate locals, lambda captures and the effectively-final rule.
    const problems = [];
    MR_RECS = new Map(program.members.filter((m) => m.k === 'Record').map((m) => [m.name, m.fields]));
    const types = new Set([...KNOWN_TYPES, ...program.members.filter((m) => m.k === 'Record').map((m) => m.name)]);
    const methods = new Map(program.members.filter((m) => m.k === 'Method').map((m) => [m.name, m]));
    const staticImports = context.staticImports;
    const captures = [];
    const report = (message, line, kind = 'error') => problems.push(new Problem(message, line, kind));
    const fail = (message, line) => { throw new Problem(message, line); };
    let methodLabel = 'main(String[])';
    const scopeLookup = (scope, name) => { for (let s = scope; s; s = s.parent) { if (s.vars.has(name)) return s.vars.get(name); if (s.boundary) return null; } return null; };
    const declare = (scope, name, line, info) => {
      if (scopeLookup(scope, name)) fail(`variable ${name} is already defined in method ${methodLabel}`, line);
      const sym = { name, line, assigns: 0, hasInit: info.hasInit, depth: scope.depth, final: info.final, loopDepth: scope.loopDepth, type: info.type };
      scope.vars.set(name, sym);
      return sym;
    };
    const child = (scope, extra = {}) => ({ vars: new Map(), parent: scope, depth: scope.depth, loopDepth: scope.loopDepth, ...extra });
    const expr = (e, scope) => {
      if (!e) return;
      switch (e.k) {
        case 'Lit': return;
        case 'Paren': return expr(e.e, scope);
        case 'Name': {
          const sym = scopeLookup(scope, e.name);
          if (sym) { if (sym.depth < scope.depth) captures.push({ sym, line: e.line }); return; }
          if (types.has(e.name)) return;
          if (e.name === 'java' || e.name === 'javax') throw limit('a fully qualified name starting with ' + e.name, e.line);
          fail(`cannot find symbol: variable ${e.name}`, e.line);
          return;
        }
        case 'Field': return expr(e.obj, scope);
        case 'Call':
          if (e.obj) expr(e.obj, scope);
          else if (!methods.has(e.name) && !staticImports.has(e.name)) fail(`cannot find symbol: method ${e.name}`, e.line);
          else if (methods.has(e.name) && !methods.get(e.name).mods.includes('static') && scope.inMain) fail(`non-static method ${e.name}(${methods.get(e.name).params.map((p) => p.type.name).join(',')}) cannot be referenced from a static context`, e.line);
          if (e.obj && e.name === 'mapToObj' && e.args.length === 1 && e.args[0].k === 'MRef') {
            try { if (mrCheck(e.args[0], { name: 'IntFunction', args: [{ name: 'Object', args: null, dims: 0 }], dims: 0 }, (n) => scopeLookup(scope, n))) e.args[0].mrDecided = true; } catch (error) { if (!(error instanceof Problem)) throw error; }
          }
          e.args.forEach((a) => expr(a, scope));
          return;
        case 'New':
          if (!types.has(e.type.name) && (JDK_CLASSES.has(e.type.name) || jdkImported(e.type.name))) throw limit(`the class ${e.type.name}`, e.line);
          if (!types.has(e.type.name)) fail(`cannot find symbol: class ${e.type.name}`, e.line);
          e.args.forEach((a) => expr(a, scope));
          return;
        case 'NewArray': e.dims.forEach((d) => expr(d, scope)); if (e.init) expr(e.init, scope); return;
        case 'ArrayLit': e.elems.forEach((x) => expr(x, scope)); return;
        case 'Index': expr(e.arr, scope); expr(e.idx, scope); return;
        case 'Unary':
          expr(e.e, scope);
          if ((e.op === '++' || e.op === '--') && e.e.k === 'Name') mutate(e.e, scope);
          return;
        case 'Bin': expr(e.l, scope); expr(e.r, scope); return;
        case 'Cond': expr(e.cond, scope); expr(e.a, scope); expr(e.b, scope); return;
        case 'Cast': expr(e.e, scope); return;
        case 'Assign':
          if (e.op === '=' && e.target.k === 'Name' && e.value.k === 'MRef') { const sym = scopeLookup(scope, e.target.name); if (sym && sym.type && mrCheck(e.value, sym.type, (n) => scopeLookup(scope, n))) e.value.mrDecided = true; }
          if (e.target.k === 'Name') {
            if (e.op !== '=') expr(e.target, scope);
            else if (!scopeLookup(scope, e.target.name)) fail(`cannot find symbol: variable ${e.target.name}`, e.target.line);
            mutate(e.target, scope);
          } else if (e.target.k === 'Field') fail('cannot assign a value to this field in the practice subset', e.line);
          else expr(e.target, scope);
          expr(e.value, scope);
          return;
        case 'Lambda': {
          const inner = child(scope, { depth: scope.depth + 1, loopDepth: 0 });
          e.params.forEach((p) => declare(inner, p.name, e.line, { hasInit: true, final: p.final }));
          if (e.body.k === 'Block') block(e.body, inner, true); else expr(e.body, inner);
          return;
        }
        case 'MRef':
          if (e.qual.k === 'Name' && !scopeLookup(scope, e.qual.name)) {
            if (!types.has(e.qual.name)) fail(`cannot find symbol: ${e.qual.name}`, e.line);
            if (e.qual.name === 'Practice' && !methods.has(e.name)) fail(`invalid method reference: cannot find symbol ${e.name}`, e.line);
            if (!e.mrDecided && (MR_AMBIG[e.qual.name] || '').split(' ').includes(e.name)) throw new Problem(`${e.qual.name}::${e.name} here is not supported in this practice editor: ${e.qual.name} has both a static ${e.name}(${MR_UNBOX[e.qual.name]}) and an instance ${e.name}(), so whether Java accepts it depends on a target type this editor cannot see here; write the lambda instead, such as x -> ${e.qual.name}.${e.name}(x)`, e.qual.line ?? e.line, 'limit');
            if ((JDK_STATICS[e.qual.name] || '').split(' ').includes(e.name) && !STATIC_NAMES[e.qual.name]?.has(e.name)) throw limit(`${e.qual.name}.${e.name}`, e.qual.line ?? e.line);
            return;
          }
          expr(e.qual, scope);
          return;
        default: fail('illegal start of expression', e.line);
      }
    };
    const mutate = (nameExpr, scope) => {
      const sym = scopeLookup(scope, nameExpr.name);
      if (!sym) return;
      if (sym.depth < scope.depth) fail('local variables referenced from a lambda expression must be final or effectively final', nameExpr.line);
      if (sym.final) fail(`cannot assign a value to final variable ${sym.name}`, nameExpr.line);
      sym.assigns += scope.loopDepth > sym.loopDepth ? 2 : 1;
    };
    const stmt = (s, scope) => {
      switch (s.k) {
        case 'Block': return block(s, child(scope));
        case 'Empty': return;
        case 'Local':
          for (const d of s.decls) {
            if (s.type.name === 'var' && !d.init) fail("cannot infer type for local variable " + d.name + " (cannot use 'var' on variable without initializer)", d.line);
            if (s.type.name === 'var' && d.init && (d.init.k === 'Lambda' || d.init.k === 'MRef')) fail(`cannot infer type for local variable ${d.name} (${d.init.k === 'Lambda' ? 'lambda expression' : 'method reference'} needs an explicit target-type)`, d.line);
            if (d.init && d.init.k === 'MRef' && mrCheck(d.init, s.type, (n) => scopeLookup(scope, n))) d.init.mrDecided = true;
            if (d.init) mrCollectCheck(d.init, s.type, staticImports, (n) => scopeLookup(scope, n));
            if (d.init) expr(d.init, scope);
            declare(scope, d.name, d.line, { hasInit: Boolean(d.init), final: s.final, type: s.type.name === 'var' ? null : s.type });
          }
          return;
        case 'Expr': return expr(s.expr, scope);
        case 'If': expr(s.cond, scope); stmt(s.then, child(scope)); if (s.otherwise) stmt(s.otherwise, child(scope)); return;
        case 'While': case 'DoWhile': {
          expr(s.cond, scope);
          stmt(s.body, child(scope, { loopDepth: scope.loopDepth + 1 }));
          return;
        }
        case 'For': {
          const loopScope = child(scope, { loopDepth: scope.loopDepth + 1 });
          if (s.init?.k === 'Local') s.init.decls.forEach((d) => { if (d.init) expr(d.init, scope); declare(loopScope, d.name, d.line, { hasInit: Boolean(d.init), final: s.init.final }); });
          if (s.init?.k === 'ExprList') s.init.exprs.forEach((x) => expr(x, scope));
          if (s.cond) expr(s.cond, loopScope);
          s.update.forEach((x) => expr(x, loopScope));
          stmt(s.body, child(loopScope));
          return;
        }
        case 'ForEach': {
          expr(s.iterable, scope);
          const inner = child(scope, { loopDepth: scope.loopDepth + 1 });
          declare(inner, s.name, s.line, { hasInit: true, final: s.final });
          inner.vars.get(s.name).loopDepth = inner.loopDepth;
          stmt(s.body, child(inner));
          return;
        }
        case 'Return': if (s.value) expr(s.value, scope); return;
        case 'Throw': expr(s.value, scope); return;
        case 'Break': case 'Continue': if (!scope.loopDepth) fail(`${s.k.toLowerCase()} outside switch or loop`, s.line); return;
        default: fail('illegal start of statement', s.line);
      }
    };
    const block = (b, scope) => { b.body.forEach((s) => stmt(s, scope)); };
    for (const member of program.members) {
      if (member.k !== 'Method') continue;
      methodLabel = `${member.name}(${member.params.map((p) => p.type.name + '[]'.repeat(p.type.dims)).join(',')})`;
      const scope = { vars: new Map(), parent: null, depth: 0, loopDepth: 0, boundary: true };
      member.params.forEach((p) => declare(scope, p.name, member.line, { hasInit: true, final: p.final, type: p.type }));
      try { block(member.body, scope); } catch (error) { if (error instanceof Problem) report(error.message, error.line, error.kind); else throw error; }
    }
    methodLabel = 'main(String[])';
    const main = { vars: new Map(), parent: null, depth: 0, loopDepth: 0, boundary: true, inMain: true };
    for (const name of context.givenNames) declare(main, name, 0, { hasInit: true, final: false });
    try { program.statements.forEach((s) => stmt(s, main)); } catch (error) { if (error instanceof Problem) report(error.message, error.line, error.kind); else throw error; }
    for (const { sym, line } of captures) {
      const effectivelyFinal = sym.hasInit ? sym.assigns === 0 : sym.assigns <= 1;
      if (!effectivelyFinal) report('local variables referenced from a lambda expression must be final or effectively final', line);
    }
    return { problems, mainScope: main };
  }

  function mrefForm(e, program, context) {
    if (e.k !== 'MRef') return null;
    if (e.name === 'new') return 'constructor';
    if (e.qual.k === 'Name' && !context.givenNames.has(e.qual.name) && !context.localNames.has(e.qual.name)) {
      const cls = e.qual.name;
      if (cls === 'Practice') return 'static';
      return STATIC_NAMES[cls]?.has(e.name) ? 'static' : 'unbound';
    }
    return 'bound';
  }

  const STATIC_NAMES = {
    Integer: new Set(['parseInt', 'valueOf', 'compare', 'sum', 'max', 'min', 'toString', 'signum']),
    Long: new Set(['parseLong', 'valueOf', 'compare', 'sum', 'max', 'min', 'toString']),
    Double: new Set(['parseDouble', 'valueOf', 'compare', 'sum', 'max', 'min', 'toString']),
    String: new Set(['valueOf', 'join']),
    Math: new Set(['max', 'min', 'abs', 'sqrt', 'pow', 'floorMod']),
    Character: new Set(['isDigit', 'isLetter', 'isUpperCase', 'isLowerCase', 'isWhitespace', 'toUpperCase', 'toLowerCase', 'isLetterOrDigit']),
    Objects: new Set(['equals', 'isNull', 'nonNull', 'requireNonNull', 'toString', 'hash']),
    Boolean: new Set(['parseBoolean', 'logicalAnd', 'logicalOr']),
    List: new Set(['of', 'copyOf']), Set: new Set(['of', 'copyOf']), Map: new Set(['of', 'entry', 'copyOf']),
    Optional: new Set(['of', 'ofNullable', 'empty']), Stream: new Set(['of', 'empty']), IntStream: new Set(['range', 'rangeClosed', 'of']),
    Collections: new Set(['sort', 'reverse', 'max', 'min', 'unmodifiableList', 'emptyList', 'frequency']),
    Arrays: new Set(['asList', 'toString', 'sort', 'stream']),
    Comparator: new Set(['comparing', 'comparingInt', 'comparingLong', 'comparingDouble', 'naturalOrder', 'reverseOrder']),
    Function: new Set(['identity']), UnaryOperator: new Set(['identity']), Predicate: new Set(['not', 'isEqual']),
    Collectors: new Set(['toList', 'toSet', 'toMap', 'groupingBy', 'counting', 'mapping', 'filtering', 'joining', 'summingInt', 'summingLong',
      'averagingInt', 'averagingDouble', 'partitioningBy', 'toUnmodifiableList', 'minBy', 'maxBy', 'reducing']),
  };

  function run(source, options = {}) {
    // options: { prelude, natives, checks, maxSteps }
    const result = { problems: [], output: [], threw: null, checks: [], stopped: false, env: null, program: null, boxedEq: [] };
    let program;
    let preludeProgram = { imports: [], members: [], statements: [] };
    try {
      program = new Parser(lex(source)).program();
      if (options.prelude) preludeProgram = new Parser(lex(options.prelude)).program();
    } catch (error) {
      if (error instanceof Problem) { result.problems.push(error); return result; }
      throw error;
    }
    result.program = program;
    const imports = [...preludeProgram.imports, ...program.imports];
    const staticImports = new Map();
    for (const imp of imports) {
      if (!imp.isStatic) continue;
      const owner = imp.star ? imp.parts.at(-1) : imp.parts.at(-2);
      if (imp.star) { for (const name of STATIC_NAMES[owner] ?? []) staticImports.set(name, owner); }
      else staticImports.set(imp.parts.at(-1), owner);
    }
    const natives = options.natives || {};
    const givenNames = new Set(Object.keys(natives));
    const merged = { imports, members: [...preludeProgram.members, ...program.members], statements: [...preludeProgram.statements, ...program.statements] };
    const seen = new Map();
    if (program.classFile) {
      const cf = program.classFile;
      result.classFile = { name: cf.name, hasMain: Boolean(cf.main) };
      const m = cf.main;
      if (m && !(m.ret.name === 'void' && (m.params.length === 0 || (m.params.length === 1 && m.params[0].type.name === 'String' && m.params[0].type.dims === 1)))) {
        result.problems.push(new Problem('write main as public static void main(String[] args) in this practice editor', m.line, 'limit'));
      }
      for (const member of program.members) {
        if (member.k === 'Method' && member.notStatic) result.problems.push(new Problem(`write ${member.name} as a static method in this practice editor: main is static, so it can call only static methods of ${cf.name}`, member.line, 'limit'));
      }
    }
    for (const member of program.members) {
      if (!program.classFile && member.k === 'Method' && member.name === 'main') result.problems.push(new Problem('declaring main is not supported in this practice editor: write statements directly, because they already run as the body of main', member.line, 'limit'));
    }
    for (const member of merged.members) {
      if (seen.has(member.name) && member.k === seen.get(member.name)) result.problems.push(new Problem(`${member.k === 'Record' ? 'record' : 'method'} ${member.name} is already defined in class ${program.classFile ? program.classFile.name : 'Practice'}`, member.line));
      seen.set(member.name, member.k);
    }
    CURRENT_IMPORTS = imports;
    const analysis = analyze(merged, { staticImports, givenNames });
    result.problems.push(...analysis.problems);
    if (result.problems.length) return result;
    const records = new Map(merged.members.filter((m) => m.k === 'Record').map((m) => [m.name, m]));
    const methods = new Map(merged.members.filter((m) => m.k === 'Method').map((m) => [m.name, m]));
    let steps = 0;
    const maxSteps = options.maxSteps ?? 200000;
    let outLine = '';
    let outCount = 0;
    const out = result.output;
    const write = (text) => {
      outCount += text.length;
      if (outCount > 20000) throw new Stop('Stopped: the program printed more than 20,000 characters.');
      const parts = (outLine + text).split('\n');
      outLine = parts.pop();
      out.push(...parts);
    };
    const tick = (line) => { if (++steps > maxSteps) throw new Stop(`Stopped after ${maxSteps.toLocaleString('en-US')} steps near line ${line}: check for a loop that never ends.`); };
    let currentLine = 0;
    const thrown = (cls, message) => new JavaThrow(cls, message, currentLine);
    const npe = (what) => thrown('NullPointerException', what ? `Cannot invoke "${what}" because value is null` : null);

    class Env {
      constructor(parent) { this.parent = parent; this.vars = new Map(); }
      lookup(name) { for (let e = this; e; e = e.parent) if (e.vars.has(name)) return e.vars.get(name); return null; }
      declare(name, value, declared) { this.vars.set(name, { v: value, t: declared }); }
      markBoxed(name) { const x = this.vars.get(name); if (x) x.boxed = true; }
    }
    const WRAPPERS = new Set(['Integer', 'Long', 'Short', 'Byte', 'Character', 'Double', 'Float', 'Boolean']);
    const ELEMENT_READS = new Set(['get', 'getFirst', 'getLast', 'getOrDefault', 'next', 'peek', 'peekFirst', 'peekLast', 'poll', 'pollFirst', 'pollLast', 'pop', 'element', 'getKey', 'getValue', 'orElse', 'orElseThrow', 'first', 'last', 'floor', 'ceiling', 'higher', 'lower', 'firstKey', 'lastKey', 'removeFirst', 'removeLast']);
    const boxedExpr = (n, env) => {
      if (!n) return false;
      if (n.k === 'Paren') return boxedExpr(n.e, env);
      if (n.k === 'Cast') return WRAPPERS.has(typeof n.type === 'string' ? n.type : n.type && n.type.name);
      if (n.k === 'Name') { const x = env.lookup(n.name); return !!x && ((x.t && WRAPPERS.has(x.t.name) && !x.t.dims) || x.boxed === true); }
      if (n.k === 'Call') { if (n.obj && n.obj.k === 'Name' && WRAPPERS.has(n.obj.name) && n.name === 'valueOf') return true; return !!n.obj && ELEMENT_READS.has(n.name); }
      return false;
    };
    const callFn = (fn, args, line) => {
      if (!(fn instanceof JFn)) throw new Problem(`${typeName(fn)} is not a functional interface`, line);
      tick(line);
      const lineBefore = currentLine;
      const value = fn.call(args, line);
      currentLine = lineBefore;
      return value;
    };
    const want = (fn, iface, line) => {
      if (!(fn instanceof JFn)) {
        if (fn === null) throw thrown('NullPointerException', null);
        throw new Problem(`incompatible types: ${typeName(fn)} cannot be converted to ${iface}`, line);
      }
      return fn;
    };
    const asBool = (v, line, what = 'condition') => {
      if (typeof v !== 'boolean') throw new Problem(`incompatible types: ${typeName(v)} cannot be converted to boolean (${what})`, line);
      return v;
    };
    const intArg = (v, line) => { if (!isInt(v) && !(v instanceof JChar)) throw new Problem(`incompatible types: ${typeName(v)} cannot be converted to int`, line); return num(v); };
    const target = (fn, iface) => (fn instanceof JFn && !fn.iface ? fn.as(iface) : fn);
    const fiResult = (iface, value, line) => {
      if ((iface === 'Predicate' || iface === 'BiPredicate' || iface === 'IntPredicate') && typeof value !== 'boolean') throw new Problem(`incompatible types: bad return type in ${iface}: ${typeName(value)} cannot be converted to boolean`, line);
      if ((iface === 'ToIntFunction' || iface === 'IntUnaryOperator' || iface === 'IntBinaryOperator') && !isInt(value) && !(value instanceof JChar)) throw new Problem(`incompatible types: bad return type in ${iface}: ${typeName(value)} cannot be converted to int`, line);
      if (iface === 'Comparator' && !isInt(value)) throw new Problem(`incompatible types: bad return type in Comparator: ${typeName(value)} cannot be converted to int`, line);
      return value;
    };
    const invoke = (fn, iface, args, line) => fiResult(iface, callFn(want(fn, iface, line), args, line), line);
    const comparatorFn = (fn, line) => (fn === null ? compareNatural : (a, b) => Math.sign(num(invoke(fn, 'Comparator', [a, b], line))));
    const nativeFn = (impl, iface, arity, describe = 'native') => new JFn((args) => impl(...args), iface, arity, describe);

    const makeComparator = (cmp) => nativeFn((a, b) => cmp(a, b), 'Comparator', 2);
    const keyComparator = (keyFn, line, downstream = null) => makeComparator((a, b) => {
      const ka = callFn(keyFn, [a], line);
      const kb = callFn(keyFn, [b], line);
      return downstream ? downstream(ka, kb) : compareNatural(ka, kb);
    });

    // ---- collections helpers ----
    const iterate = function* iterate(v, line) {
      if (v instanceof JList) {
        const expected = v.mod;
        for (let cursor = 0; cursor !== v.a.length; cursor++) {
          if (v.mod !== expected) throw thrown('ConcurrentModificationException', null);
          if (cursor > v.a.length) throw thrown('ConcurrentModificationException', null);
          yield v.a[cursor];
        }
        return;
      }
      if (v instanceof JArray) { for (const x of v.a) yield x; return; }
      if (v instanceof JSet) { const expected = v.mod; for (const x of v.items()) { if (v.mod !== expected) throw thrown('ConcurrentModificationException', null); yield x; } return; }
      if (v instanceof JDeque) { const expected = v.mod; for (let k = v.a.length - 1; k >= 0; k--) { if (v.mod !== expected) throw thrown('ConcurrentModificationException', null); yield v.a[k]; } return; }
      if (v instanceof JMapView) { yield* v.items(); return; }
      if (v === null) throw thrown('NullPointerException', null);
      throw new Problem(`for-each not applicable to expression type ${typeName(v)}`, line);
    };
    class JMapView { constructor(items) { this.list = items; } items() { return this.list; } }
    const toArray = (v, line) => [...iterate(v instanceof JMapView ? v : v, line)];
    const mutableList = (list, line) => { if (list.immutable) throw list.immutable === 'view' ? limit('changing a keySet() or values() view', currentLine) : thrown('UnsupportedOperationException', null); list.mod++; };
    const newList = (items = []) => new JList(items);
    const hashSetFrom = (items) => { const set = new JSet('HashSet', null, tableSizeFor(Math.ceil(Math.max(items.length, 12) / 0.75))); items.forEach((x) => set.add(x)); return set; };

    // ---- collectors ----
    const collectors = {
      toList: () => new JCollector(() => newList(), (acc, x) => acc.a.push(x), (acc) => acc),
      toUnmodifiableList: () => new JCollector(() => newList(), (acc, x) => { if (x === null) throw thrown('NullPointerException', null); acc.a.push(x); }, (acc) => { acc.immutable = true; return acc; }),
      toSet: () => new JCollector(() => new JSet(), (acc, x) => acc.add(x), (acc) => acc),
      counting: () => new JCollector(() => ({ n: 0 }), (acc) => { acc.n++; }, (acc) => acc.n),
      joining: (sep = '', prefix = '', suffix = '') => new JCollector(() => [], (acc, x) => acc.push(jStr(x)), (acc) => prefix + acc.join(sep) + suffix),
      summingInt: (fn) => new JCollector(() => ({ n: 0 }), (acc, x) => { acc.n += num(invoke(fn, 'ToIntFunction', [x], currentLine)); }, (acc) => acc.n),
      summingLong: (fn) => collectors.summingInt(fn),
      averagingInt: (fn) => new JCollector(() => ({ n: 0, c: 0 }), (acc, x) => { acc.n += num(callFn(fn, [x], currentLine)); acc.c++; }, (acc) => new JDouble(acc.c ? acc.n / acc.c : 0)),
      averagingDouble: (fn) => collectors.averagingInt(fn),
      mapping: (fn, down) => {
        const d = checkCollector(down);
        return new JCollector(d.supply, (acc, x) => d.accumulate(acc, callFn(fn, [x], currentLine)), d.finish);
      },
      filtering: (pred, down) => {
        const d = checkCollector(down);
        return new JCollector(d.supply, (acc, x) => { if (invoke(pred, 'Predicate', [x], currentLine)) d.accumulate(acc, x); }, d.finish);
      },
      minBy: (cmp) => reduceCollector(cmp, -1),
      maxBy: (cmp) => reduceCollector(cmp, 1),
      groupingBy: (classifier, a, b) => {
        let factory = () => new JMap();
        let down = collectors.toList();
        if (b !== undefined) { factory = () => { const m = callFn(want(a, 'Supplier', currentLine), [], currentLine); if (!(m instanceof JMap)) throw new Problem('groupingBy map factory must create a Map', currentLine); return m; }; down = checkCollector(b); } else if (a !== undefined) down = checkCollector(a);
        want(classifier, 'Function', currentLine);
        return new JCollector(() => factory(), (acc, x) => {
          const key = callFn(classifier, [x], currentLine);
          if (key === null) throw thrown('NullPointerException', 'element cannot be mapped to a null key');
          let state = acc.find(key);
          if (!state) { acc.put(key, down.supply(), 'compute'); state = acc.find(key); }
          down.accumulate(state.v, x);
        }, (acc) => { for (const entry of acc.byKey.values()) entry.v = down.finish(entry.v); return acc; });
      },
      partitioningBy: (pred, down = collectors.toList()) => {
        const d = checkCollector(down);
        return new JCollector(() => { const m = new JMap('Partition'); m.put(false, d.supply()); m.put(true, d.supply()); return m; },
          (acc, x) => d.accumulate(acc.find(asBool(invoke(pred, 'Predicate', [x], currentLine), currentLine)).v, x),
          (acc) => { for (const entry of acc.byKey.values()) entry.v = d.finish(entry.v); return acc; });
      },
      toMap: (keyFn, valueFn, merge, factory) => new JCollector(() => (factory ? callFn(factory, [], currentLine) : new JMap()), (acc, x) => {
        const key = callFn(keyFn, [x], currentLine);
        const value = callFn(valueFn, [x], currentLine);
        if (value === null) throw thrown('NullPointerException', null);
        if (acc.has(key)) {
          if (!merge) throw thrown('IllegalStateException', `Duplicate key ${jStr(key)} (attempted merging values ${jStr(acc.get(key))} and ${jStr(value)})`);
          const merged = callFn(merge, [acc.get(key), value], currentLine);
          if (merged === null) acc.remove(key); else acc.put(key, merged);
        } else acc.put(key, value, merge ? 'compute' : 'put');
      }, (acc) => acc),
      reducing: (identityValue, op, extra) => { if (extra !== undefined) throw limit('Collectors.reducing with three arguments', currentLine); return new JCollector(() => ({ v: identityValue }), (acc, x) => { acc.v = callFn(op, [acc.v, x], currentLine); }, (acc) => acc.v); },
    };
    function reduceCollector(cmp, sign) {
      const compare = comparatorFn(cmp, currentLine);
      return new JCollector(() => ({ has: false, v: null }), (acc, x) => { if (!acc.has || sign * compare(x, acc.v) > 0) { acc.v = x; acc.has = true; } }, (acc) => new JOptional(acc.has, acc.v));
    }
    function checkCollector(c) { if (!(c instanceof JCollector)) throw new Problem(`incompatible types: ${typeName(c)} cannot be converted to Collector`, currentLine); return c; }

    // ---- static members ----
    const parseIntStrict = (s, radixLabel = 'int') => {
      if (s === null) throw thrown('NumberFormatException', 'Cannot parse null string: null');
      if (typeof s !== 'string') throw new Problem(`incompatible types: ${typeName(s)} cannot be converted to String`, currentLine);
      if (!/^[+-]?\d+$/.test(s)) throw thrown('NumberFormatException', `For input string: "${s}"`);
      const value = Number(s);
      if (radixLabel === 'int' && (value > 2147483647 || value < -2147483648)) throw thrown('NumberFormatException', `For input string: "${s}"`);
      return value;
    };
    const listOf = (args) => { for (const x of args) if (x === null) throw thrown('NullPointerException', null); return new JList(args.slice(), 'List', true); };
    const optionalOf = (v) => { if (v === null) throw thrown('NullPointerException', null); return new JOptional(true, v); };
    const STATIC = {
      Integer: {
        parseInt: (s) => parseIntStrict(s), valueOf: (s) => (typeof s === 'string' ? parseIntStrict(s) : num(s)), compare: (a, b) => Math.sign(num(a) - num(b)),
        sum: (a, b) => (num(a) + num(b)) | 0, max: (a, b) => Math.max(num(a), num(b)), min: (a, b) => Math.min(num(a), num(b)), toString: (a) => jStr(a), signum: (a) => Math.sign(num(a)),
        MAX_VALUE: 2147483647, MIN_VALUE: -2147483648,
      },
      Long: { toString: (a) => jStr(num(a)), parseLong: (s) => parseIntStrict(s, 'long'), valueOf: (s) => (typeof s === 'string' ? parseIntStrict(s, 'long') : num(s)), compare: (a, b) => Math.sign(num(a) - num(b)), sum: (a, b) => num(a) + num(b), max: (a, b) => Math.max(num(a), num(b)), min: (a, b) => Math.min(num(a), num(b)) },
      Double: { toString: (a) => jStr(new JDouble(num(a))), parseDouble: (s) => { const v = Number(s); if (typeof s !== 'string' || !s.trim() || Number.isNaN(v)) throw thrown('NumberFormatException', `For input string: "${s}"`); return new JDouble(v); }, valueOf: (s) => new JDouble(Number(num(s))), compare: (a, b) => Math.sign(num(a) - num(b)), sum: (a, b) => new JDouble(num(a) + num(b)), max: (a, b) => new JDouble(Math.max(num(a), num(b))), min: (a, b) => new JDouble(Math.min(num(a), num(b))) },
      Boolean: { parseBoolean: (s) => typeof s === 'string' && s.toLowerCase() === 'true', logicalAnd: (a, b) => a && b, logicalOr: (a, b) => a || b },
      String: {
        valueOf: (v) => jStr(v),
        join: (sep, ...rest) => (rest.length === 1 && !(typeof rest[0] === 'string') ? toArray(rest[0], currentLine) : rest).map(jStr).join(jStr(sep)),
      },
      Math: {
        max: (a, b) => (a instanceof JDouble || b instanceof JDouble ? new JDouble(Math.max(num(a), num(b))) : Math.max(num(a), num(b))),
        min: (a, b) => (a instanceof JDouble || b instanceof JDouble ? new JDouble(Math.min(num(a), num(b))) : Math.min(num(a), num(b))),
        abs: (a) => (a instanceof JDouble ? new JDouble(Math.abs(a.v)) : Math.abs(num(a))), sqrt: (a) => new JDouble(Math.sqrt(num(a))), pow: (a, b) => new JDouble(num(a) ** num(b)),
        floorMod: (a, b) => { if (num(b) === 0) throw thrown('ArithmeticException', '/ by zero'); return ((num(a) % num(b)) + num(b)) % num(b); },
      },
      Character: {
        isDigit: (c) => /[0-9]/.test(charOf(num(c))), isLetter: (c) => /\p{L}/u.test(charOf(num(c))), isLetterOrDigit: (c) => /[\p{L}0-9]/u.test(charOf(num(c))),
        isUpperCase: (c) => /\p{Lu}/u.test(charOf(num(c))), isLowerCase: (c) => /\p{Ll}/u.test(charOf(num(c))), isWhitespace: (c) => /\s/.test(charOf(num(c))),
        toUpperCase: (c) => new JChar(charOf(num(c)).toUpperCase()), toLowerCase: (c) => new JChar(charOf(num(c)).toLowerCase()),
      },
      Objects: {
        equals: (a, b) => (a === null ? b === null : callMethod(a, 'equals', [b], currentLine)), isNull: (a) => a === null, nonNull: (a) => a !== null,
        requireNonNull: (a, message) => { if (a === null) throw thrown('NullPointerException', message ?? null); return a; }, toString: (a, fallback) => (a === null && fallback !== undefined ? fallback : jStr(a)),
        hash: (...values) => { let h = 1; for (const v of values) h = (Math.imul(31, h) + (jHash(v) ?? 0)) | 0; return h; },
      },
      List: { of: (...args) => listOf(args), copyOf: (c) => listOf(toArray(c, currentLine)) },
      Set: {
        of: (...args) => { const set = new JSet('Unspecified'); for (const x of args) { if (x === null) throw thrown('NullPointerException', null); if (!set.add(x)) throw thrown('IllegalArgumentException', `duplicate element: ${jStr(x)}`); } set.immutable = true; return set; },
        copyOf: (c) => { const set = new JSet('Unspecified'); toArray(c, currentLine).forEach((x) => set.add(x)); set.immutable = true; return set; },
      },
      Map: {
        of: (...args) => { const map = new JMap('Unspecified'); for (let k = 0; k < args.length; k += 2) { if (args[k] === null || args[k + 1] === null) throw thrown('NullPointerException', null); if (map.has(args[k])) throw thrown('IllegalArgumentException', `duplicate key: ${jStr(args[k])}`); map.put(args[k], args[k + 1]); } map.immutable = true; return map; },
        entry: (k, v) => new JEntry(k, v),
        copyOf: (m) => { const map = new JMap('Unspecified'); m.entries().forEach((e) => map.put(e.k, e.v)); map.immutable = true; return map; },
      },
      Optional: { of: optionalOf, ofNullable: (v) => new JOptional(v !== null, v), empty: () => new JOptional(false, null) },
      Stream: { of: (...args) => streamOf(args), empty: () => streamOf([]) },
      IntStream: {
        range: (a, b) => streamOf(Array.from({ length: Math.max(0, num(b) - num(a)) }, (_, k) => num(a) + k), true),
        rangeClosed: (a, b) => streamOf(Array.from({ length: Math.max(0, num(b) - num(a) + 1) }, (_, k) => num(a) + k), true),
        of: (...args) => streamOf(args.map(num), true),
      },
      Collections: {
        sort: (list, cmp = null) => { mutableList(list, currentLine); list.a.sort(comparatorFn(cmp, currentLine)); },
        reverse: (list) => { mutableList(list, currentLine); list.a.reverse(); },
        max: (c, cmp = null) => { const items = toArray(c, currentLine); if (!items.length) throw thrown('NoSuchElementException', null); const f = comparatorFn(cmp, currentLine); return items.reduce((m, x) => (f(x, m) > 0 ? x : m)); },
        min: (c, cmp = null) => { const items = toArray(c, currentLine); if (!items.length) throw thrown('NoSuchElementException', null); const f = comparatorFn(cmp, currentLine); return items.reduce((m, x) => (f(x, m) < 0 ? x : m)); },
        unmodifiableList: (list) => new JList(list.a, 'List', true), emptyList: () => new JList([], 'List', true),
        frequency: (c, x) => toArray(c, currentLine).filter((y) => jEquals(x, y)).length,
      },
      Arrays: {
        asList: (...args) => new JList(args.length === 1 && args[0] instanceof JArray ? args[0].a : args, 'List', false),
        toString: (arr) => (arr === null ? 'null' : `[${arr.a.map(jStr).join(', ')}]`),
        sort: (arr) => { arr.a.sort(compareNatural); },
        stream: (arr) => streamOf(arr.a.slice(), arr.elem === 'int'),
      },
      Comparator: {
        comparing: (keyFn, cmp) => keyComparator(want(keyFn, 'Function', currentLine), currentLine, cmp ? comparatorFn(cmp, currentLine) : null),
        comparingInt: (keyFn) => keyComparator(want(keyFn, 'ToIntFunction', currentLine), currentLine),
        comparingLong: (keyFn) => keyComparator(want(keyFn, 'ToLongFunction', currentLine), currentLine),
        comparingDouble: (keyFn) => keyComparator(want(keyFn, 'ToDoubleFunction', currentLine), currentLine),
        naturalOrder: () => makeComparator(compareNatural), reverseOrder: () => makeComparator((a, b) => compareNatural(b, a)),
      },
      Function: { identity: () => nativeFn((x) => x, 'Function', 1) },
      UnaryOperator: { identity: () => nativeFn((x) => x, 'UnaryOperator', 1) },
      Predicate: {
        not: (p) => { want(p, 'Predicate', currentLine); return nativeFn((x) => !invoke(p, 'Predicate', [x], currentLine), 'Predicate', 1); },
        isEqual: (target) => nativeFn((x) => jEquals(target, x), 'Predicate', 1),
      },
      Collectors: collectors,
      Practice: {},
    };

    // ---- method dispatch ----
    const JDK_METHODS = {
      coll: 'add addAll addFirst addLast clear contains containsAll equals forEach get getFirst getLast hashCode indexOf isEmpty iterator lastIndexOf listIterator parallelStream remove removeAll removeFirst removeIf removeLast replaceAll retainAll reversed set size sort spliterator stream subList toArray toString ceiling descendingIterator descendingSet first floor headSet higher last lower pollFirst pollLast subSet tailSet comparator element offer offerFirst offerLast peek peekFirst peekLast poll pop push descendingIterator',
      optional: 'empty equals filter flatMap get hashCode ifPresent ifPresentOrElse isEmpty isPresent map or orElse orElseGet orElseThrow stream toString',
      stream: 'allMatch anyMatch asDoubleStream asLongStream average boxed collect count distinct dropWhile filter findAny findFirst flatMap flatMapToInt forEach forEachOrdered iterator limit map mapMulti mapToDouble mapToInt mapToLong mapToObj max min noneMatch parallel peek reduce sequential skip sorted sum summaryStatistics takeWhile toArray toList unordered',
      map: 'clear compute computeIfAbsent computeIfPresent containsKey containsValue entrySet equals forEach get getOrDefault hashCode isEmpty keySet merge put putAll putIfAbsent remove replace replaceAll size values ceilingKey firstKey lastKey floorKey higherKey lowerKey headMap tailMap subMap firstEntry lastEntry pollFirstEntry pollLastEntry descendingMap navigableKeySet sequencedKeySet putFirst putLast reversed',
    };
    const noMethod = (v, name, args) => {
      const group = v instanceof JMap ? 'map' : (v instanceof JList || v instanceof JSet || v instanceof JDeque) ? 'coll' : v instanceof JStream ? 'stream' : v instanceof JOptional ? 'optional' : null;
      if (group && JDK_METHODS[group].split(' ').includes(name)) return limit(`${typeName(v)}.${name}`, currentLine);
      return new Problem(`cannot find symbol: method ${name}(${args.map(typeName).join(',')}) in ${typeName(v)}`, currentLine);
    };
    const listIndex = (list, k) => { if (!isInt(k)) throw new Problem(`incompatible types: ${typeName(k)} cannot be converted to int`, currentLine); if (k < 0 || k >= list.a.length) throw thrown('IndexOutOfBoundsException', `Index ${k} out of bounds for length ${list.a.length}`); return k; };
    const stringMethods = (s, name, args) => {
      const strArg = (k) => { if (typeof args[k] !== 'string') { if (args[k] === null) throw thrown('NullPointerException', null); throw new Problem(`incompatible types: ${typeName(args[k])} cannot be converted to String`, currentLine); } return args[k]; };
      switch (name) {
        case 'length': return s.length;
        case 'isEmpty': return s.length === 0;
        case 'isBlank': return s.trim().length === 0;
        case 'charAt': { const k = num(args[0]); if (k < 0 || k >= s.length) throw thrown('StringIndexOutOfBoundsException', `Index ${k} out of bounds for length ${s.length}`); return new JChar(s[k]); }
        case 'substring': {
          const b = num(args[0]);
          const e = args.length > 1 ? num(args[1]) : s.length;
          if (b < 0 || e > s.length || b > e) throw thrown('StringIndexOutOfBoundsException', `begin ${b}, end ${e}, length ${s.length}`);
          return s.slice(b, e);
        }
        case 'indexOf': return s.indexOf(args[0] instanceof JChar ? args[0].c : strArg(0));
        case 'lastIndexOf': return s.lastIndexOf(args[0] instanceof JChar ? args[0].c : strArg(0));
        case 'contains': return s.includes(strArg(0));
        case 'startsWith': return s.startsWith(strArg(0));
        case 'endsWith': return s.endsWith(strArg(0));
        case 'equals': return typeof args[0] === 'string' && s === args[0];
        case 'equalsIgnoreCase': return typeof args[0] === 'string' && s.toLowerCase() === args[0].toLowerCase();
        case 'compareTo': return compareNatural(s, strArg(0));
        case 'compareToIgnoreCase': return compareNatural(s.toLowerCase(), strArg(0).toLowerCase());
        case 'toUpperCase': return s.toUpperCase();
        case 'toLowerCase': return s.toLowerCase();
        case 'trim': return s.replace(/^[\u0000- ]+|[\u0000- ]+$/g, '');
        case 'strip': return s.trim();
        case 'stripLeading': return s.trimStart();
        case 'stripTrailing': return s.trimEnd();
        case 'repeat': return s.repeat(num(args[0]));
        case 'concat': return s + strArg(0);
        case 'replace': return s.split(args[0] instanceof JChar ? args[0].c : strArg(0)).join(args[1] instanceof JChar ? args[1].c : strArg(1));
        case 'hashCode': return strHash(s);
        case 'toString': return s;
        case 'chars': return streamOf([...s].map((c) => c.charCodeAt(0)), true);
        case 'toCharArray': return new JArray([...s].map((c) => new JChar(c)), 'char');
        case 'split': {
          const pattern = strArg(0);
          if (/[\\[\](){}.*+?^$|]/.test(pattern.replace(/^\\s\+$|^\\s\*$/, ''))) throw limit('a regular-expression split pattern', currentLine);
          const parts = /^\\s[+*]$/.test(pattern) ? s.split(/\s+/) : s.split(pattern);
          while (parts.length > 1 && parts.at(-1) === '') parts.pop();
          return new JArray(parts, 'String');
        }
        default: throw noMethod(s, name, args);
      }
    };
    const fnMethods = (fn, name, args) => {
      const iface = fn.iface;
      if (!iface) throw new Problem(`a lambda needs a functional-interface target type before calling ${name}`, currentLine);
      if (FI[iface] === name) {
        const expected = arityOf(iface);
        if (args.length !== expected) throw new Problem(`method ${name} in interface ${iface} cannot be applied to given types (expected ${expected} argument${expected === 1 ? '' : 's'})`, currentLine);
        return invoke(fn, iface, args, currentLine);
      }
      if (iface === 'Predicate' || iface === 'BiPredicate') {
        if (name === 'and' || name === 'or') {
          const other = want(args[0], iface, currentLine);
          return nativeFn((...xs) => (name === 'and' ? invoke(fn, iface, xs, currentLine) && invoke(other, iface, xs, currentLine) : invoke(fn, iface, xs, currentLine) || invoke(other, iface, xs, currentLine)), iface, arityOf(iface));
        }
        if (name === 'negate') return nativeFn((...xs) => !invoke(fn, iface, xs, currentLine), iface, arityOf(iface));
      }
      if ((iface === 'Function' || iface === 'UnaryOperator' || iface === 'BiFunction') && name === 'andThen') {
        const after = want(args[0], 'Function', currentLine);
        return nativeFn((...xs) => callFn(after, [callFn(fn, xs, currentLine)], currentLine), iface === 'BiFunction' ? 'BiFunction' : 'Function', arityOf(iface));
      }
      if ((iface === 'Function' || iface === 'UnaryOperator') && name === 'compose') {
        const before = want(args[0], 'Function', currentLine);
        return nativeFn((x) => callFn(fn, [callFn(before, [x], currentLine)], currentLine), 'Function', 1);
      }
      if ((iface === 'Consumer' || iface === 'BiConsumer') && name === 'andThen') {
        const after = want(args[0], iface, currentLine);
        return nativeFn((...xs) => { callFn(fn, xs, currentLine); callFn(after, xs, currentLine); return undefined; }, iface, arityOf(iface));
      }
      if (iface === 'Comparator') {
        const cmp = comparatorFn(fn, currentLine);
        if (name === 'reversed') return makeComparator((a, b) => cmp(b, a));
        if (name === 'thenComparing' || name === 'thenComparingInt') {
          const nextFn = want(args[0], 'Comparator', currentLine);
          let second;
          if (args.length === 2) {
            const keyCmp = comparatorFn(args[1], currentLine);
            second = (a, b) => keyCmp(callFn(nextFn, [a], currentLine), callFn(nextFn, [b], currentLine));
          } else if (nextFn.iface === 'Comparator' || nextFn.arity === 2) second = comparatorFn(nextFn, currentLine);
          else second = (a, b) => compareNatural(callFn(nextFn, [a], currentLine), callFn(nextFn, [b], currentLine));
          return makeComparator((a, b) => cmp(a, b) || second(a, b));
        }
      }
      throw new Problem(`cannot find symbol: method ${name} in interface ${iface}`, currentLine);
    };
    const optionalMethods = (o, name, args) => {
      const empty = (kind = o.kind) => new JOptional(false, null, kind);
      switch (name) {
        case 'isPresent': return o.present;
        case 'isEmpty': return !o.present;
        case 'get': case 'getAsInt': case 'getAsDouble': case 'orElseThrow':
          if (name === 'orElseThrow' && args.length === 1) { if (o.present) return o.v; const ex = callFn(args[0], [], currentLine); throw ex instanceof JavaThrow ? ex : thrown('RuntimeException', jStr(ex)); }
          if (!o.present) throw thrown('NoSuchElementException', 'No value present');
          return o.v;
        case 'orElse': return o.present ? o.v : args[0];
        case 'orElseGet': return o.present ? o.v : callFn(want(args[0], 'Supplier', currentLine), [], currentLine);
        case 'map': { if (!o.present) return empty('Optional'); const v = callFn(want(args[0], 'Function', currentLine), [o.v], currentLine); return new JOptional(v !== null && v !== undefined, v ?? null); }
        case 'flatMap': return o.present ? callFn(args[0], [o.v], currentLine) : empty();
        case 'filter': return o.present && invoke(args[0], 'Predicate', [o.v], currentLine) ? o : empty();
        case 'ifPresent': if (o.present) callFn(want(args[0], 'Consumer', currentLine), [o.v], currentLine); return undefined;
        case 'ifPresentOrElse': if (o.present) callFn(args[0], [o.v], currentLine); else callFn(args[1], [], currentLine); return undefined;
        case 'equals': return jEquals(o, args[0]);
        case 'toString': return jStr(o);
        default: throw noMethod(o, name, args);
      }
    };
    const terminal = (stream, line) => stream.take()();
    const streamMethods = (st, name, args) => {
      const line = currentLine;
      const pipe = (genFn, prim = st.prim) => { const src = st.take(); return new JStream(() => genFn(src()), prim); };
      switch (name) {
        case 'filter': { const p = want(args[0], 'Predicate', line); return pipe(function* f(it) { for (const x of it) if (asBool(invoke(p, 'Predicate', [x], line), line, 'filter')) yield x; }); }
        case 'map': { const f = want(args[0], 'Function', line); return pipe(function* m(it) { for (const x of it) yield callFn(f, [x], line); }); }
        case 'mapToInt': { const f = want(args[0], 'ToIntFunction', line); return pipe(function* m(it) { for (const x of it) yield num(invoke(f, 'ToIntFunction', [x], line)); }, true); }
        case 'mapToObj': case 'boxed': { const f = args[0] ? want(args[0], 'IntFunction', line) : null; return pipe(function* m(it) { for (const x of it) yield f ? callFn(f, [x], line) : x; }, false); }
        case 'flatMap': { const f = want(args[0], 'Function', line); return pipe(function* m(it) { for (const x of it) { const inner = callFn(f, [x], line); if (!(inner instanceof JStream)) throw new Problem('flatMap must return a Stream', line); yield* terminal(inner, line); } }); }
        case 'peek': { const f = want(args[0], 'Consumer', line); return pipe(function* p(it) { for (const x of it) { callFn(f, [x], line); yield x; } }); }
        case 'sorted': { const cmp = comparatorFn(args[0] ?? null, line); return pipe(function* s(it) { const all = [...it]; all.sort(cmp); yield* all; }); }
        case 'distinct': return pipe(function* d(it) { const seenKeys = new Set(); for (const x of it) { const k = jKey(x); if (!seenKeys.has(k)) { seenKeys.add(k); yield x; } } });
        case 'limit': { const n = num(args[0]); if (n < 0) throw thrown('IllegalArgumentException', String(n)); return pipe(function* l(it) { if (n === 0) return; let c = 0; for (const x of it) { yield x; if (++c >= n) return; } }); }
        case 'skip': { const n = num(args[0]); return pipe(function* s(it) { let c = 0; for (const x of it) if (c++ >= n) yield x; }); }
        case 'toList': return new JList([...terminal(st, line)], 'List', true);
        case 'collect': { const c = checkCollector(args[0]); const acc = c.supply(); for (const x of terminal(st, line)) c.accumulate(acc, x); return c.finish(acc); }
        case 'count': { let n = 0; for (const x of terminal(st, line)) { void x; n++; } return n; }
        case 'forEach': case 'forEachOrdered': { const f = want(args[0], 'Consumer', line); for (const x of terminal(st, line)) callFn(f, [x], line); return undefined; }
        case 'anyMatch': { const p = want(args[0], 'Predicate', line); for (const x of terminal(st, line)) if (invoke(p, 'Predicate', [x], line)) return true; return false; }
        case 'allMatch': { const p = want(args[0], 'Predicate', line); for (const x of terminal(st, line)) if (!invoke(p, 'Predicate', [x], line)) return false; return true; }
        case 'noneMatch': { const p = want(args[0], 'Predicate', line); for (const x of terminal(st, line)) if (invoke(p, 'Predicate', [x], line)) return false; return true; }
        case 'findFirst': case 'findAny': { for (const x of terminal(st, line)) { if (x === null) throw thrown('NullPointerException', null); return new JOptional(true, x, st.prim ? 'OptionalInt' : 'Optional'); } return new JOptional(false, null, st.prim ? 'OptionalInt' : 'Optional'); }
        case 'max': case 'min': {
          const sign = name === 'max' ? 1 : -1;
          const cmp = st.prim ? compareNatural : comparatorFn(want(args[0], 'Comparator', line), line);
          let best; let has = false;
          for (const x of terminal(st, line)) { if (!has || sign * cmp(x, best) > 0) { best = x; has = true; } }
          return new JOptional(has, has ? best : null, st.prim ? 'OptionalInt' : 'Optional');
        }
        case 'sum': { if (!st.prim) throw noMethod(st, name, args); let n = 0; for (const x of terminal(st, line)) n += num(x); return n; }
        case 'average': { if (!st.prim) throw noMethod(st, name, args); let n = 0; let c = 0; for (const x of terminal(st, line)) { n += num(x); c++; } return new JOptional(c > 0, c ? new JDouble(n / c) : null, 'OptionalDouble'); }
        case 'reduce': {
          if (args.length === 2) { let acc = args[0]; for (const x of terminal(st, line)) acc = callFn(args[1], [acc, x], line); return acc; }
          let acc; let has = false;
          for (const x of terminal(st, line)) { acc = has ? callFn(args[0], [acc, x], line) : x; has = true; }
          return new JOptional(has, has ? acc : null);
        }
        case 'iterator': throw limit('Stream.iterator', line);
        default: throw noMethod(st, name, args);
      }
    };
    const listMethods = (list, name, args) => {
      switch (name) {
        case 'add': mutableList(list); if (args.length === 2) { const k = num(args[0]); if (k < 0 || k > list.a.length) throw thrown('IndexOutOfBoundsException', `Index: ${k}, Size: ${list.a.length}`); list.a.splice(k, 0, args[1]); return undefined; } list.a.push(args[0]); return true;
        case 'addAll': { mutableList(list); const items = toArray(args[0], currentLine); list.a.push(...items); return items.length > 0; }
        case 'get': return list.a[listIndex(list, args[0])];
        case 'set': { if (list.immutable) throw list.immutable === 'view' ? limit('changing a keySet() or values() view', currentLine) : thrown('UnsupportedOperationException', null); const k = listIndex(list, args[0]); const old = list.a[k]; list.a[k] = args[1]; return old; }
        case 'size': return list.a.length;
        case 'isEmpty': return list.a.length === 0;
        case 'contains': return list.a.some((x) => jEquals(x, args[0]));
        case 'indexOf': return list.a.findIndex((x) => jEquals(x, args[0]));
        case 'remove': {
          mutableList(list);
          if (isInt(args[0])) { const k = listIndex(list, args[0]); return list.a.splice(k, 1)[0]; }
          const k = list.a.findIndex((x) => jEquals(x, args[0]));
          if (k >= 0) list.a.splice(k, 1); else list.mod--;
          return k >= 0;
        }
        case 'removeIf': { const p = want(args[0], 'Predicate', currentLine); const before = list.a.length; const kept = list.a.filter((x) => !invoke(p, 'Predicate', [x], currentLine)); if (kept.length !== before) { mutableList(list); list.a = kept; } return kept.length !== before; }
        case 'clear': mutableList(list); list.a = []; return undefined;
        case 'stream': return new JStream(function* s() { for (let k = 0; k < list.a.length; k++) yield list.a[k]; });
        case 'forEach': { const f = want(args[0], 'Consumer', currentLine); for (const x of iterate(list, currentLine)) callFn(f, [x], currentLine); return undefined; }
        case 'sort': { if (list.immutable) throw list.immutable === 'view' ? limit('changing a keySet() or values() view', currentLine) : thrown('UnsupportedOperationException', null); list.a.sort(comparatorFn(args[0] ?? null, currentLine)); list.mod++; return undefined; }
        case 'equals': return jEquals(list, args[0]);
        case 'hashCode': return jHash(list);
        case 'toString': return jStr(list);
        case 'getFirst': if (!list.a.length) throw thrown('NoSuchElementException', null); return list.a[0];
        case 'getLast': if (!list.a.length) throw thrown('NoSuchElementException', null); return list.a.at(-1);
        case 'reversed': return new JList(list.a.slice().reverse(), list.kind, list.immutable);
        case 'iterator': return new JIter(list);
        case 'containsAll': return toArray(args[0], currentLine).every((x) => list.a.some((y) => jEquals(x, y)));
        case 'removeAll': case 'retainAll': {
          if (list.immutable) throw list.immutable === 'view' ? limit('changing a keySet() or values() view', currentLine) : thrown('UnsupportedOperationException', null);
          const other = toArray(args[0], currentLine), keep = name === 'retainAll';
          const kept = list.a.filter((x) => other.some((y) => jEquals(x, y)) === keep);
          const changed = kept.length !== list.a.length; if (changed) { list.a = kept; list.mod++; } return changed;
        }
        default: throw noMethod(list, name, args);
      }
    };
    const setMethods = (set, name, args) => {
      const mutate = () => { if (set.immutable) throw set.immutable === 'view' ? limit('changing a keySet() or values() view', currentLine) : thrown('UnsupportedOperationException', null); };
      switch (name) {
        case 'add': mutate(); if (set.kind === 'TreeSet' && args[0] === null) throw thrown('NullPointerException', null); return set.add(args[0]);
        case 'addAll': { mutate(); let changed = false; for (const x of toArray(args[0], currentLine)) changed = set.add(x) || changed; return changed; }
        case 'contains': return set.has(args[0]);
        case 'remove': mutate(); return set.remove(args[0]);
        case 'size': return set.size;
        case 'isEmpty': return set.size === 0;
        case 'clear': mutate(); set.m.clear(); return undefined;
        case 'stream': return new JStream(function* s() { yield* set.items(); });
        case 'iterator': return new JIter(set);
        case 'containsAll': return toArray(args[0], currentLine).every((x) => set.has(x));
        case 'removeAll': case 'retainAll': {
          mutate();
          const other = toArray(args[0], currentLine), keep = name === 'retainAll'; let changed = false;
          for (const x of set.items().slice()) { if (other.some((y) => jEquals(x, y)) !== keep) { set.remove(x); changed = true; } }
          return changed;
        }
        case 'forEach': { const f = want(args[0], 'Consumer', currentLine); for (const x of iterate(set, currentLine)) callFn(f, [x], currentLine); return undefined; }
        case 'equals': return jEquals(set, args[0]);
        case 'hashCode': return jHash(set);
        case 'toString': return jStr(set);
        default: throw noMethod(set, name, args);
      }
    };
    const mapMethods = (map, name, args) => {
      const mutate = () => { if (map.immutable) throw map.immutable === 'view' ? limit('changing a keySet() or values() view', currentLine) : thrown('UnsupportedOperationException', null); };
      switch (name) {
        case 'put': mutate(); return map.put(args[0], args[1]);
        case 'get': return map.get(args[0]);
        case 'getOrDefault': return map.has(args[0]) ? map.get(args[0]) : args[1];
        case 'containsKey': return map.has(args[0]);
        case 'containsValue': return map.entries().some((e) => jEquals(e.v, args[0]));
        case 'remove': mutate(); return map.remove(args[0]);
        case 'size': return map.size;
        case 'isEmpty': return map.size === 0;
        case 'clear': mutate(); map.clear(); return undefined;
        case 'putIfAbsent': mutate(); if (map.has(args[0]) && map.get(args[0]) !== null) return map.get(args[0]); map.put(args[0], args[1]); return null;
        case 'merge': {
          mutate();
          if (!map.has(args[0]) || map.get(args[0]) === null) { map.put(args[0], args[1], 'compute'); return args[1]; }
          if (args[1] === null) throw thrown('NullPointerException', null);
          const old = map.has(args[0]) ? map.get(args[0]) : null;
          const merged = old === null ? args[1] : callFn(want(args[2], 'BiFunction', currentLine), [old, args[1]], currentLine);
          if (merged === null) map.remove(args[0]); else map.put(args[0], merged);
          return merged;
        }
        case 'compute': case 'computeIfPresent': {
          mutate();
          const old = map.has(args[0]) ? map.get(args[0]) : null;
          if (name === 'computeIfPresent' && old === null) return null;
          const v = callFn(want(args[1], 'BiFunction', currentLine), [args[0], old], currentLine);
          if (v === null) { if (map.has(args[0])) map.remove(args[0]); } else map.put(args[0], v);
          return v;
        }
        case 'computeIfAbsent': {
          mutate();
          if (map.has(args[0]) && map.get(args[0]) !== null) return map.get(args[0]);
          const v = callFn(want(args[1], 'Function', currentLine), [args[0]], currentLine);
          if (v !== null) map.put(args[0], v, 'compute');
          return v;
        }
        case 'keySet': { const set = new JSet('LinkedHashSet'); map.entries().forEach((e) => set.add(e.k)); set.immutable = 'view'; return set; }
        case 'values': return new JList(map.entries().map((e) => e.v), 'List', 'view');
        case 'entrySet': return new JMapView(map.entries());
        case 'forEach': { const f = want(args[0], 'BiConsumer', currentLine); for (const e of map.entries()) callFn(f, [e.k, e.v], currentLine); return undefined; }
        case 'equals': return jEquals(map, args[0]);
        case 'hashCode': return jHash(map);
        case 'toString': return jStr(map);
        default: throw noMethod(map, name, args);
      }
    };
    const dequeMethods = (dq, name, args) => {
      const front = () => dq.a.length - 1;
      switch (name) {
        case 'push': case 'addFirst': case 'offerFirst': if (args[0] === null) throw thrown('NullPointerException', null); dq.a.push(args[0]); dq.mod++; return name === 'offerFirst' ? true : undefined;
        case 'add': case 'addLast': case 'offer': case 'offerLast': if (args[0] === null) throw thrown('NullPointerException', null); dq.a.unshift(args[0]); dq.mod++; return name.startsWith('offer') || name === 'add' ? true : undefined;
        case 'pop': case 'removeFirst': case 'remove': if (!dq.a.length) throw thrown('NoSuchElementException', null); dq.mod++; return dq.a.pop();
        case 'poll': case 'pollFirst': if (!dq.a.length) return null; dq.mod++; return dq.a.pop();
        case 'pollLast': if (!dq.a.length) return null; dq.mod++; return dq.a.shift();
        case 'removeLast': if (!dq.a.length) throw thrown('NoSuchElementException', null); dq.mod++; return dq.a.shift();
        case 'peek': case 'peekFirst': return dq.a.length ? dq.a[front()] : null;
        case 'peekLast': return dq.a.length ? dq.a[0] : null;
        case 'element': case 'getFirst': if (!dq.a.length) throw thrown('NoSuchElementException', null); return dq.a[front()];
        case 'size': return dq.a.length;
        case 'isEmpty': return dq.a.length === 0;
        case 'contains': return dq.a.some((x) => jEquals(x, args[0]));
        case 'clear': dq.a = []; dq.mod++; return undefined;
        case 'stream': return new JStream(function* s() { for (let k = dq.a.length - 1; k >= 0; k--) yield dq.a[k]; });
        case 'toString': return jStr(new JList(dq.a.slice().reverse()));
        default: throw noMethod(dq, name, args);
      }
    };
    const resultSetMethods = (rs, name, args) => {
      const row = () => {
        if (rs.at < 0 || rs.at >= rs.rows.length) throw thrown('SQLException', 'ResultSet is not positioned on a row; call next() and check that it returned true');
        const column = typeof args[0] === 'string' ? rs.columns.findIndex((c) => c.toLowerCase() === args[0].toLowerCase()) : num(args[0]) - 1;
        if (column < 0 || column >= rs.columns.length) throw thrown('SQLException', `The column name ${jStr(args[0])} was not found in this ResultSet.`);
        return rs.rows[rs.at][column];
      };
      switch (name) {
        case 'next': rs.at = Math.min(rs.at + 1, rs.rows.length); return rs.at < rs.rows.length;
        case 'getString': { const v = row(); return v === null ? null : jStr(v); }
        case 'getInt': case 'getLong': { const v = row(); if (v === null) return 0; if (typeof v !== 'number') throw thrown('SQLException', `Bad value for type int : ${jStr(v)}`); return v; }
        case 'getBoolean': { const v = row(); return v === true; }
        case 'getDouble': { const v = row(); return new JDouble(v === null ? 0 : num(v)); }
        case 'close': return undefined;
        default: throw new Problem(`ResultSet.${name} is not part of this practice ResultSet stand-in (supported: next, getString, getInt, getLong, getDouble, getBoolean)`, currentLine, 'limit');
      }
    };
    function callMethod(target, name, args, line) {
      currentLine = line;
      tick(line);
      if (target === null || target === undefined) throw thrown('NullPointerException', `Cannot invoke "${name}()" because the receiver is null`);
      if (target === PRINT) {
        if (name === 'println') { write(`${args.length ? jStr(args[0]) : ''}\n`); return undefined; }
        if (name === 'print') { write(jStr(args[0])); return undefined; }
        if (name === 'printf' || name === 'format') throw limit('System.out.printf', line);
        throw noMethod(target, name, args);
      }
      if (target instanceof JTypeRef) {
        const table = STATIC[target.name];
        if (target.name === 'Practice' && methods.has(name)) return callDeclared(methods.get(name), args, line);
        if (!table) throw new Problem(`${target.name}.${name} is not available in this practice editor`, line, 'limit');
        const fn = table[name];
        if (typeof fn !== 'function' && (JDK_STATICS[target.name] || '').split(' ').includes(name)) throw limit(`${target.name}.${name}`, line);
        if (typeof fn !== 'function') throw new Problem(`cannot find symbol: method ${name} in class ${target.name}`, line);
        return fn(...args);
      }
      if (typeof target === 'string') return stringMethods(target, name, args);
      if (typeof target === 'number' || typeof target === 'boolean' || target instanceof JDouble || target instanceof JChar) {
        if (name === 'equals') return jEquals(target, args[0]) && typeName(target) === typeName(args[0]);
        if (name === 'toString') return jStr(target);
        if (name === 'hashCode') return jHash(target);
        if (name === 'compareTo') return compareNatural(target, args[0]);
        if (name === 'intValue') return Math.trunc(num(target));
        if (name === 'doubleValue') return new JDouble(num(target));
        throw new Problem(`${typeName(target)} cannot be dereferenced`, line);
      }
      if (target instanceof JFn) return fnMethods(target, name, args);
      if (target instanceof JOptional) return optionalMethods(target, name, args);
      if (target instanceof JStream) return streamMethods(target, name, args);
      if (target instanceof JList) return listMethods(target, name, args);
      if (target instanceof JSet) return setMethods(target, name, args);
      if (target instanceof JMap) return mapMethods(target, name, args);
      if (target instanceof JDeque) return dequeMethods(target, name, args);
      if (target instanceof JIter) {
        const it = target, src = it.src, size = () => (it.snap ? it.snap.length : src.a.length);
        const check = () => { if (src.mod !== it.expected) throw thrown('ConcurrentModificationException', null); };
        switch (name) {
          case 'hasNext': return it.cursor !== size();
          case 'next': { check(); if (it.cursor >= size()) throw thrown('NoSuchElementException', null); it.last = it.cursor; it.cursor++; return it.snap ? it.snap[it.last] : src.a[it.last]; }
          case 'remove': {
            if (it.last < 0) throw thrown('IllegalStateException', null);
            check();
            if (src.immutable) throw src.immutable === 'view' ? limit('changing a keySet() or values() view', currentLine) : thrown('UnsupportedOperationException', null);
            if (it.snap) { src.remove(it.snap[it.last]); it.snap.splice(it.last, 1); } else { src.a.splice(it.last, 1); src.mod++; }
            it.cursor = it.last; it.last = -1; it.expected = src.mod;
            return undefined;
          }
          default: throw noMethod(target, name, args);
        }
      }
      if (target instanceof JResultSet) return resultSetMethods(target, name, args);
      if (target instanceof JMapView) {
        if (name === 'stream') return new JStream(function* s() { yield* target.items(); });
        if (name === 'size') return target.items().length;
        throw noMethod(target, name, args);
      }
      if (target instanceof JEntry) {
        if (name === 'getKey') return target.k;
        if (name === 'getValue') return target.v;
        if (name === 'toString') return jStr(target);
        if (name === 'equals') return jEquals(target, args[0]);
        throw noMethod(target, name, args);
      }
      if (target instanceof JRecord) {
        const k = target.type.fields.findIndex((f) => f.name === name);
        if (k >= 0 && args.length === 0) return target.values[k];
        if (name === 'equals') return jEquals(target, args[0]);
        if (name === 'hashCode') return jHash(target);
        if (name === 'toString') return jStr(target);
        throw noMethod(target, name, args);
      }
      if (target instanceof JBuilder) {
        if (name === 'append') { target.s += jStr(args[0]); return target; }
        if (name === 'toString') return target.s;
        if (name === 'length') return target.s.length;
        if (name === 'reverse') { target.s = [...target.s].reverse().join(''); return target; }
        if (name === 'charAt') return stringMethods(target.s, 'charAt', args);
        throw noMethod(target, name, args);
      }
      if (target instanceof JArray) throw new Problem(`cannot find symbol: method ${name} on an array`, line);
      throw noMethod(target, name, args);
    }
    function callDeclared(method, args, line) {
      if (args.length !== method.params.length) throw new Problem(`method ${method.name} cannot be applied to given types (expected ${method.params.length} argument${method.params.length === 1 ? '' : 's'}, found ${args.length})`, line);
      tick(line);
      const env = new Env(globalStatic);
      method.params.forEach((p, k) => env.declare(p.name, coerce(args[k], p.type, line), p.type));
      try {
        execBlock(method.body, env);
      } catch (signal) {
        if (signal instanceof ReturnSignal) return coerce(signal.value, method.ret, line);
        throw signal;
      }
      if (method.ret.name !== 'void') throw new Problem(`missing return statement in ${method.name}`, method.line);
      return undefined;
    }
    function construct(type, args, line) {
      const name = type.name;
      if (records.has(name)) {
        const rec = records.get(name);
        if (args.length !== rec.fields.length) throw new Problem(`constructor ${name} in record ${name} cannot be applied to given types (expected ${rec.fields.length} argument${rec.fields.length === 1 ? '' : 's'}, found ${args.length})`, line);
        return new JRecord(rec, rec.fields.map((f, k) => coerce(args[k], f.type, line)));
      }
      if (name === 'String') {
        if (!args.length) return '';
        if (args.length === 1 && typeof args[0] === 'string') return args[0];
        if (args.length === 1 && args[0] instanceof JBuilder) return args[0].s;
        if (args.length === 1 && args[0] instanceof JArray && args[0].elem === 'char') return args[0].a.map((c) => (c instanceof JChar ? c.c : '')).join('');
        throw limit('this String constructor', line);
      }
      const capacityArg = args.length === 1 && isInt(args[0]);
      const items = args.length === 1 && !capacityArg && !(args[0] instanceof JMap) && !(args[0] instanceof JFn) ? toArray(args[0], line) : [];
      switch (name) {
        case 'ArrayList': case 'LinkedList': return new JList(items, name);
        case 'HashSet': { if (capacityArg) return new JSet('HashSet', null, tableSizeFor(Math.max(args[0], 1))); return args.length ? hashSetFrom(items) : new JSet(); }
        case 'LinkedHashSet': { const set = new JSet('LinkedHashSet'); items.forEach((x) => set.add(x)); return set; }
        case 'TreeSet': { const cmp = args[0] instanceof JFn ? comparatorFn(args[0], line) : null; const set = new JSet('TreeSet', cmp); if (!cmp) items.forEach((x) => set.add(x)); return set; }
        case 'HashMap': case 'LinkedHashMap': case 'TreeMap': {
          const kind = name;
          const cmp = name === 'TreeMap' && args[0] instanceof JFn ? comparatorFn(args[0], line) : null;
          const map = new JMap(kind, cmp, capacityArg ? tableSizeFor(Math.max(args[0], 1)) : 16);
          if (args[0] instanceof JMap) { map.cap = tableSizeFor(Math.max(Math.floor(args[0].size / 0.75) + 1, 16)); args[0].entries().forEach((e) => map.put(e.k, e.v)); }
          return map;
        }
        case 'ArrayDeque': { const dq = new JDeque(); items.forEach((x) => dq.a.unshift(x)); return dq; }
        case 'StringBuilder': return new JBuilder(args.length && !capacityArg ? jStr(args[0]) : '');
        default:
          if (EXCEPTIONS.has(name)) return new JavaThrow(name, args.length ? jStr(args[0]) : null, line, true);
          throw limit(`new ${name}(...)`, line);
      }
    }
    function coerce(value, type, line) {
      if (!type || type.name === 'var') return value;
      if (value === undefined) throw new Problem("'void' type not allowed here", line);
      if (type.prim) {
        if (value === null) throw thrown('NullPointerException', null);
        switch (type.name) {
          case 'int': case 'long': case 'short': case 'byte':
            if (value instanceof JDouble) throw new Problem('incompatible types: possible lossy conversion from double to int', line);
            if (typeof value !== 'number' && !(value instanceof JChar)) throw new Problem(`incompatible types: ${typeName(value)} cannot be converted to ${type.name}`, line);
            return num(value);
          case 'double': case 'float':
            if (!isNum(value)) throw new Problem(`incompatible types: ${typeName(value)} cannot be converted to ${type.name}`, line);
            return new JDouble(num(value));
          case 'boolean': if (typeof value !== 'boolean') throw new Problem(`incompatible types: ${typeName(value)} cannot be converted to boolean`, line); return value;
          case 'char': if (value instanceof JChar) return value; if (typeof value === 'number') return new JChar(charOf(value)); throw new Problem(`incompatible types: ${typeName(value)} cannot be converted to char`, line);
          default: return value;
        }
      }
      if (FI[type.name]) {
        if (value instanceof JFn) {
          if (value.iface && value.iface !== type.name && !(value.iface === 'Function' && type.name === 'UnaryOperator')) {
            throw new Problem(`incompatible types: ${value.iface} cannot be converted to ${type.name}`, line);
          }
          if (value.arity !== null && value.arity !== arityOf(type.name)) throw new Problem(`incompatible types: incompatible parameter types in ${value.describe === 'lambda' ? 'lambda expression' : 'method reference'} for ${type.name}`, line);
          return value.iface === type.name ? value : value.as(type.name);
        }
        if (value !== null) throw new Problem(`incompatible types: ${typeName(value)} cannot be converted to ${type.name}`, line);
        return value;
      }
      if (value instanceof JFn && !['Object'].includes(type.name)) throw new Problem(`incompatible types: ${type.name} is not a functional interface`, line);
      if (type.name === 'String' && value !== null && typeof value !== 'string') throw new Problem(`incompatible types: ${typeName(value)} cannot be converted to String`, line);
      if ((type.name === 'Integer' || type.name === 'Long') && value instanceof JDouble) throw new Problem(`incompatible types: double cannot be converted to ${type.name}`, line);
      if (type.name === 'Double' && typeof value === 'number') throw new Problem(`incompatible types: int cannot be converted to Double`, line);
      if (type.name === 'Double' && value instanceof JChar) throw new Problem('incompatible types: char cannot be converted to Double', line);
      if (type.name === 'Boolean' && value !== null && typeof value !== 'boolean') throw new Problem(`incompatible types: ${typeName(value)} cannot be converted to Boolean`, line);
      const collectionMismatch = (want, ok) => { if (value !== null && !ok) throw new Problem(`incompatible types: ${typeName(value)} cannot be converted to ${want}`, line); };
      if (['List', 'ArrayList', 'LinkedList'].includes(type.name)) collectionMismatch(type.name, value instanceof JList);
      if (['Set', 'HashSet', 'TreeSet', 'LinkedHashSet'].includes(type.name)) collectionMismatch(type.name, value instanceof JSet);
      if (['Map', 'HashMap', 'TreeMap', 'LinkedHashMap'].includes(type.name)) collectionMismatch(type.name, value instanceof JMap);
      if (type.name === 'Optional') collectionMismatch(type.name, value instanceof JOptional && value.kind === 'Optional');
      if (type.name === 'Stream') collectionMismatch(type.name, value instanceof JStream && !value.prim);
      if (type.name === 'Map' && value instanceof JMap && type.args?.[1] && value.entries().some((e) => e.v !== null)) {
        const sample = value.entries().find((e) => e.v !== null).v;
        const declared = type.args[1].name;
        if (declared === 'Long' && !(typeof sample === 'number')) throw new Problem(`incompatible types: inference variable has incompatible bounds (map values are ${typeName(sample)}, declared Long)`, line);
        if (declared === 'List' && !(sample instanceof JList)) throw new Problem(`incompatible types: map values are ${typeName(sample)}, declared List`, line);
        if (declared === 'Set' && !(sample instanceof JSet)) throw new Problem(`incompatible types: map values are ${typeName(sample)}, declared Set`, line);
        if (declared === 'String' && typeof sample !== 'string') throw new Problem(`incompatible types: map values are ${typeName(sample)}, declared String`, line);
      }
      if (type.name === 'List' && value instanceof JList && type.args?.[0] && value.a.some((x) => x !== null)) {
        const sample = value.a.find((x) => x !== null);
        const declared = type.args[0].name;
        if (declared === 'String' && typeof sample !== 'string') throw new Problem(`incompatible types: list elements are ${typeName(sample)}, declared String`, line);
        if (declared === 'Integer' && typeof sample !== 'number') throw new Problem(`incompatible types: list elements are ${typeName(sample)}, declared Integer`, line);
        if (records.has(declared) && !(sample instanceof JRecord && sample.type.name === declared)) throw new Problem(`incompatible types: list elements are ${typeName(sample)}, declared ${declared}`, line);
      }
      if (records.has(type.name) && value !== null && !(value instanceof JRecord && value.type.name === type.name)) throw new Problem(`incompatible types: ${typeName(value)} cannot be converted to ${type.name}`, line);
      return value;
    }

    // ---- evaluation ----
    const globalStatic = new Env(null);
    const lambdaValue = (e, env) => {
      const fn = new JFn((args, line) => {
        if (args.length !== e.params.length) throw new Problem(`incompatible types: incompatible parameter types in lambda expression (expected ${e.params.length} argument${e.params.length === 1 ? '' : 's'}, found ${args.length})`, line ?? e.line);
        const local = new Env(env);
        e.params.forEach((p, k) => local.declare(p.name, p.type ? coerce(args[k], p.type, e.line) : args[k], p.type));
        if (e.body.k !== 'Block') return evaluate(e.body, local);
        try { execBlock(e.body, local); } catch (signal) { if (signal instanceof ReturnSignal) return signal.value; throw signal; }
        return undefined;
      }, null, e.params.length, 'lambda');
      return fn;
    };
    const methodRefValue = (e, env) => {
      const line = e.line;
      if (e.qual.k === 'Name' && !env.lookup(e.qual.name)) {
        const cls = e.qual.name;
        if (e.name === 'new') {
          if (records.has(cls)) return new JFn((args) => construct({ name: cls }, args, line), null, records.get(cls).fields.length, 'reference');
          return new JFn((args) => construct({ name: cls }, args, line), null, null, 'reference');
        }
        if (cls === 'Practice' || (methods.has(e.name) && cls === 'Practice')) return new JFn((args) => callDeclared(methods.get(e.name), args, line), null, methods.get(e.name).params.length, 'reference');
        if (STATIC_NAMES[cls]?.has(e.name)) {
          const fn = STATIC[cls][e.name];
          return new JFn((args) => fn(...args), null, null, 'reference');
        }
        if (cls === 'System') throw new Problem('cannot find symbol: System.' + e.name, line);
        return new JFn((args) => {
          if (!args.length) throw new Problem(`invalid method reference: ${cls}::${e.name} needs a receiver argument`, line);
          const [receiver, ...rest] = args;
          if (records.has(cls) && !(receiver instanceof JRecord && receiver.type.name === cls)) throw new Problem(`invalid method reference: ${typeName(receiver)} is not a ${cls}`, line);
          if (cls === 'String' && typeof receiver !== 'string') throw new Problem(`invalid method reference: ${typeName(receiver)} is not a String`, line);
          return callMethod(receiver, e.name, rest, line);
        }, null, null, 'reference');
      }
      const receiver = evaluate(e.qual, env);
      if (receiver === null) throw thrown('NullPointerException', null);
      return new JFn((args) => callMethod(receiver, e.name, args, line), null, null, 'reference');
    };
    const assignTo = (targetExpr, value, env) => {
      if (targetExpr.k === 'Name') {
        const cell = env.lookup(targetExpr.name);
        if (!cell) throw new Problem(`cannot find symbol: variable ${targetExpr.name}`, targetExpr.line);
        cell.v = coerce(value, cell.t, targetExpr.line);
        return cell.v;
      }
      if (targetExpr.k === 'Index') {
        const arr = evaluate(targetExpr.arr, env);
        const k = num(evaluate(targetExpr.idx, env));
        if (!(arr instanceof JArray)) throw new Problem('array required, but ' + typeName(arr) + ' found', targetExpr.line);
        if (k < 0 || k >= arr.a.length) throw thrown('ArrayIndexOutOfBoundsException', `Index ${k} out of bounds for length ${arr.a.length}`);
        arr.a[k] = value;
        return value;
      }
      throw new Problem('unsupported assignment target', targetExpr.line);
    };
    const arith = (op, a, b, line) => {
      if (op === '+' && (typeof a === 'string' || typeof b === 'string')) return jStr(a) + jStr(b);
      if (a === null || b === null) throw thrown('NullPointerException', null);
      if (!isNum(a) || !isNum(b)) throw new Problem(`bad operand types for binary operator '${op}': ${typeName(a)} and ${typeName(b)}`, line);
      const dbl = a instanceof JDouble || b instanceof JDouble;
      const x = num(a);
      const y = num(b);
      let r;
      switch (op) {
        case '+': r = x + y; break;
        case '-': r = x - y; break;
        case '*': r = x * y; break;
        case '/': if (!dbl && y === 0) throw thrown('ArithmeticException', '/ by zero'); r = dbl ? x / y : Math.trunc(x / y); break;
        case '%': if (!dbl && y === 0) throw thrown('ArithmeticException', '/ by zero'); r = x % y; break;
        default: throw new Problem(`unsupported operator ${op}`, line);
      }
      if (dbl) return new JDouble(r);
      if (Number.isSafeInteger(x) && Math.abs(x) <= 2147483647 && Math.abs(y) <= 2147483647 && Math.abs(r) > 2147483647 && op !== '/') return r | 0;
      return r;
    };
    function evaluate(e, env) {
      currentLine = e.line || currentLine;
      switch (e.k) {
        case 'Lit':
          if (e.kind === 'double') return new JDouble(e.v);
          if (e.kind === 'char') return new JChar(e.v);
          return e.v;
        case 'Paren': return evaluate(e.e, env);
        case 'Name': {
          const cell = env.lookup(e.name);
          if (cell) { if (cell.v === undefined) throw new Problem(`variable ${e.name} might not have been initialized`, e.line); return cell.v; }
          return new JTypeRef(e.name);
        }
        case 'Field': {
          const obj = evaluate(e.obj, env);
          if (obj instanceof JTypeRef) {
            if (obj.name === 'System' && e.name === 'out') return PRINT;
            if (obj.name === 'System' && e.name === 'err') throw limit('System.err', e.line);
            const table = STATIC[obj.name];
            if (table && e.name in table && typeof table[e.name] !== 'function') return table[e.name];
            if (obj.name === 'Map' && e.name === 'Entry') return new JTypeRef('Map.Entry');
            throw new Problem(`cannot find symbol: variable ${e.name} in ${obj.name}`, e.line);
          }
          if (obj instanceof JArray && e.name === 'length') return obj.a.length;
          if (obj === null) throw thrown('NullPointerException', null);
          if (obj instanceof JRecord) throw new Problem(`${e.name} has private access in ${obj.type.name}; call ${e.name}() instead`, e.line);
          throw new Problem(`cannot find symbol: variable ${e.name}`, e.line);
        }
        case 'Call': {
          if (!e.obj) {
            const args = e.args.map((a) => evaluate(a, env));
            if (methods.has(e.name)) return callDeclared(methods.get(e.name), args, e.line);
            const owner = staticImports.get(e.name);
            if (owner) { currentLine = e.line; return STATIC[owner][e.name](...args); }
            throw new Problem(`cannot find symbol: method ${e.name}`, e.line);
          }
          const obj = evaluate(e.obj, env);
          const args = e.args.map((a) => evaluate(a, env));
          // Target-type lambdas passed to known functional parameters for clearer errors later.
          return callMethod(obj, e.name, args, e.line);
        }
        case 'New': {
          const args = e.args.map((a) => evaluate(a, env));
          currentLine = e.line;
          return construct(e.type, args, e.line);
        }
        case 'NewArray': {
          const elem = e.type.name;
          const fill = () => (['int', 'long', 'short', 'byte'].includes(elem) ? 0 : elem === 'double' ? new JDouble(0) : elem === 'boolean' ? false : elem === 'char' ? new JChar('\0') : null);
          if (e.init) return new JArray(e.init.elems.map((x) => (x.k === 'ArrayLit' ? new JArray(x.elems.map((y) => evaluate(y, env)), elem) : evaluate(x, env))), elem);
          if (e.dims.length > 1) throw limit('a multi-dimensional array', e.line);
          const size = num(evaluate(e.dims[0], env));
          if (size < 0) throw thrown('NegativeArraySizeException', String(size));
          return new JArray(Array.from({ length: size }, fill), elem);
        }
        case 'ArrayLit': return new JArray(e.elems.map((x) => evaluate(x, env)), 'Object');
        case 'Index': {
          const arr = evaluate(e.arr, env);
          const k = num(evaluate(e.idx, env));
          if (!(arr instanceof JArray)) throw new Problem(`array required, but ${typeName(arr)} found`, e.line);
          if (k < 0 || k >= arr.a.length) throw thrown('ArrayIndexOutOfBoundsException', `Index ${k} out of bounds for length ${arr.a.length}`);
          return arr.a[k];
        }
        case 'Unary': {
          if (e.op === '++' || e.op === '--') {
            const before = evaluate(e.e, env);
            if (!isNum(before)) throw new Problem(`bad operand type ${typeName(before)} for unary operator '${e.op}'`, e.line);
            const after = before instanceof JDouble ? new JDouble(before.v + (e.op === '++' ? 1 : -1)) : num(before) + (e.op === '++' ? 1 : -1);
            assignTo(e.e, before instanceof JChar ? new JChar(charOf(after)) : after, env);
            return e.prefix ? after : before;
          }
          const v = evaluate(e.e, env);
          if (e.op === '!') return !asBool(v, e.line, "operand of '!'");
          if (!isNum(v)) throw new Problem(`bad operand type ${typeName(v)} for unary operator '${e.op}'`, e.line);
          if (e.op === '-') return v instanceof JDouble ? new JDouble(-v.v) : -num(v);
          return v instanceof JDouble ? v : num(v);
        }
        case 'Bin': {
          if (e.op === '&&') return asBool(evaluate(e.l, env), e.line, "operand of '&&'") && asBool(evaluate(e.r, env), e.line, "operand of '&&'");
          if (e.op === '||') return asBool(evaluate(e.l, env), e.line, "operand of '||'") || asBool(evaluate(e.r, env), e.line, "operand of '||'");
          const a = evaluate(e.l, env);
          const b = evaluate(e.r, env);
          currentLine = e.line;
          if (e.op === '==' || e.op === '!=') {
            let same;
            if (isNum(a) && isNum(b) && boxedExpr(e.l, env) && boxedExpr(e.r, env)) {
              result.boxedEq.push(e.line);
              if (num(a) !== num(b)) same = false;
              else if (isInt(a) && isInt(b) && num(a) >= -128 && num(a) <= 127) same = true;
              else throw new Problem(`${e.op} on two wrapper objects compares references; outside -128 to 127 the result depends on object identity, which this practice editor does not model; compare values with equals()`, e.line, 'limit');
            } else if (isNum(a) && isNum(b)) same = num(a) === num(b);
            else if (typeof a === 'string' && typeof b === 'string') {
              throw new Problem('== compares String references in Java, and this practice editor cannot model String identity; compare text with equals()', e.line, 'limit');
            } else if (typeof a === 'string' || typeof b === 'string') same = a === b;
            else same = a === b;
            return e.op === '==' ? same : !same;
          }
          if (['<', '>', '<=', '>='].includes(e.op)) {
            if (!isNum(a) || !isNum(b)) throw new Problem(`bad operand types for binary operator '${e.op}': ${typeName(a)} and ${typeName(b)}`, e.line);
            const x = num(a);
            const y = num(b);
            return e.op === '<' ? x < y : e.op === '>' ? x > y : e.op === '<=' ? x <= y : x >= y;
          }
          return arith(e.op, a, b, e.line);
        }
        case 'Cond': return asBool(evaluate(e.cond, env), e.line) ? evaluate(e.a, env) : evaluate(e.b, env);
        case 'Cast': {
          const v = evaluate(e.e, env);
          if (e.type === 'int' || e.type === 'long') { if (!isNum(v)) throw new Problem(`incompatible types: ${typeName(v)} cannot be converted to ${e.type}`, e.line); return Math.trunc(num(v)); }
          if (e.type === 'double' || e.type === 'float') { if (!isNum(v)) throw new Problem(`incompatible types: ${typeName(v)} cannot be converted to ${e.type}`, e.line); return new JDouble(num(v)); }
          if (e.type === 'char') return new JChar(charOf(num(v)));
          return v;
        }
        case 'Assign': {
          if (e.op === '=') return assignTo(e.target, evaluate(e.value, env), env);
          const current = evaluate(e.target, env);
          const value = arith(e.op[0], current, evaluate(e.value, env), e.line);
          return assignTo(e.target, typeof current === 'number' && value instanceof JDouble ? Math.trunc(value.v) : value, env);
        }
        case 'Lambda': return lambdaValue(e, env);
        case 'MRef': return methodRefValue(e, env);
        default: throw new Problem('unsupported expression', e.line);
      }
    }
    function execBlock(b, env) { const local = new Env(env); for (const s of b.body) exec(s, local); }
    function exec(s, env) {
      currentLine = s.line || currentLine;
      tick(s.line);
      switch (s.k) {
        case 'Block': return execBlock(s, env);
        case 'Empty': return undefined;
        case 'Local':
          for (const d of s.decls) {
            let value;
            if (d.init) {
              value = d.init.k === 'ArrayLit' ? new JArray(d.init.elems.map((x) => evaluate(x, env)), s.type.name) : evaluate(d.init, env);
              if (value === undefined) throw new Problem("'void' type not allowed here", d.line);
              value = coerce(value, s.type.dims ? null : s.type, d.line);
            }
            env.declare(d.name, value, s.type.dims ? null : s.type);
            if (s.type.name === 'var' && d.init && boxedExpr(d.init, env)) env.markBoxed(d.name);
          }
          return undefined;
        case 'Expr': evaluate(s.expr, env); return undefined;
        case 'If':
          if (asBool(evaluate(s.cond, env), s.line, 'if condition')) exec(s.then, new Env(env));
          else if (s.otherwise) exec(s.otherwise, new Env(env));
          return undefined;
        case 'While':
          while (asBool(evaluate(s.cond, env), s.line, 'while condition')) {
            tick(s.line);
            try { exec(s.body, new Env(env)); } catch (signal) { if (signal instanceof BreakSignal) break; if (signal instanceof ContinueSignal) continue; throw signal; }
          }
          return undefined;
        case 'DoWhile':
          do {
            tick(s.line);
            try { exec(s.body, new Env(env)); } catch (signal) { if (signal instanceof BreakSignal) break; if (signal instanceof ContinueSignal) continue; throw signal; }
          } while (asBool(evaluate(s.cond, env), s.line, 'do-while condition'));
          return undefined;
        case 'For': {
          const loopEnv = new Env(env);
          if (s.init?.k === 'Local') exec(s.init, loopEnv); else if (s.init) s.init.exprs.forEach((x) => evaluate(x, loopEnv));
          while (!s.cond || asBool(evaluate(s.cond, loopEnv), s.line, 'for condition')) {
            tick(s.line);
            try { exec(s.body, new Env(loopEnv)); } catch (signal) { if (signal instanceof BreakSignal) break; if (!(signal instanceof ContinueSignal)) throw signal; }
            s.update.forEach((x) => evaluate(x, loopEnv));
          }
          return undefined;
        }
        case 'ForEach': {
          const iterable = evaluate(s.iterable, env);
          for (const item of iterate(iterable, s.line)) {
            tick(s.line);
            const local = new Env(env);
            local.declare(s.name, coerce(item, s.type.name === 'var' ? null : s.type, s.line), s.type.name === 'var' ? null : s.type);
            if (s.type.name === 'var' && !(iterable instanceof JArray)) local.markBoxed(s.name);
            try { exec(s.body, local); } catch (signal) { if (signal instanceof BreakSignal) break; if (!(signal instanceof ContinueSignal)) throw signal; }
          }
          return undefined;
        }
        case 'Return': throw new ReturnSignal(s.value ? evaluate(s.value, env) : undefined);
        case 'Break': throw new BreakSignal();
        case 'Continue': throw new ContinueSignal();
        case 'Throw': {
          const v = evaluate(s.value, env);
          if (v instanceof JavaThrow) { v.line = s.line; throw v; }
          if (v === null) throw thrown('NullPointerException', null);
          throw new Problem(`incompatible types: ${typeName(v)} cannot be converted to Throwable`, s.line);
        }
        default: throw new Problem('unsupported statement', s.line);
      }
    }

    // ---- run main ----
    const mainEnv = new Env(globalStatic);
    for (const [name, spec] of Object.entries(natives)) {
      if (spec.kind === 'ResultSet') mainEnv.declare(name, new JResultSet(spec.columns, spec.rows), { name: 'ResultSet' });
    }
    const runStatements = (statements) => { for (const s of statements) exec(s, mainEnv); };
    const settle = (error) => {
      if (outLine) { out.push(outLine); outLine = ''; }
      if (error instanceof Problem) { result.problems.push(error); return; }
      if (error instanceof JavaThrow) { result.threw = { cls: error.cls, message: error.jmsg, line: error.line || currentLine, exact: error.exact, pkg: QUALIFIED[error.cls] || 'java.lang' }; return; }
      if (error instanceof Stop) { result.stopped = error.message; return; }
      if (error instanceof ReturnSignal) { result.problems.push(new Problem('incompatible types: unexpected return value in main', currentLine)); return; }
      if (error instanceof BreakSignal || error instanceof ContinueSignal) return;
      if (error instanceof RangeError) { result.stopped = `Stopped near line ${currentLine}: the call stack overflowed (Java would throw StackOverflowError).`; return; }
      throw error;
    };
    try { runStatements(merged.statements); if (outLine) { out.push(outLine); outLine = ''; } } catch (error) { settle(error); }
    result.env = mainEnv;
    result.notes = new Set();
    const evalSnippet = (text, captureOut = false) => {
      const snippet = new Parser(lex(`${text}`));
      const exprNode = snippet.expression();
      if (snippet.tok.t !== 'eof') throw new Problem('check expression has trailing text', 0);
      const before = out.length;
      const value = evaluate(exprNode, mainEnv);
      if (outLine) { out.push(outLine); outLine = ''; }
      const printed = out.splice(before);
      return captureOut ? { value, printed } : value;
    };
    const runSnippetStatements = (text) => {
      const parsed = new Parser(lex(text)).program();
      for (const s of parsed.statements) exec(s, mainEnv);
      if (outLine) { out.push(outLine); outLine = ''; }
    };
    result.evaluate = evalSnippet;
    result.exec = runSnippetStatements;
    result.jEquals = jEquals;
    result.jStr = jStr;
    result.orderNotes = (v) => orderNotes(v);
    result.declared = (name) => mainEnv.vars.has(name);
    result.settle = (fn) => {
      const saved = steps;
      try { steps = 0; return { ok: true, value: fn() }; } catch (error) {
        if (outLine) { out.push(outLine); outLine = ''; }
        if (error instanceof Problem) return { ok: false, problem: error };
        if (error instanceof JavaThrow) return { ok: false, threw: { cls: error.cls, message: error.jmsg, line: error.line, exact: error.exact, pkg: QUALIFIED[error.cls] || 'java.lang' } };
        if (error instanceof Stop) return { ok: false, stopped: error.message };
        if (error instanceof ReturnSignal || error instanceof BreakSignal || error instanceof ContinueSignal) return { ok: false, problem: new Problem('control flow escaped a check', 0) };
        throw error;
      } finally { steps = saved; }
    };
    result.context = { givenNames, localNames: new Set(mainEnv.vars.keys()) };
    return result;
  }

  // ---------- structure rules over the learner's comment-free syntax tree ----------
  function walk(node, visit, parents = []) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach((child) => walk(child, visit, parents)); return; }
    if (node.k) visit(node, parents);
    const next = node.k ? [...parents, node] : parents;
    for (const [key, value] of Object.entries(node)) {
      if (key === 'line' || key === 'k' || key === 'type' && !value?.k) continue;
      if (value && typeof value === 'object') walk(value, visit, next);
    }
  }
  function findDecl(program, name) {
    let found = null;
    walk(program.statements, (node) => { if (!found && node.k === 'Local') { const d = node.decls.find((x) => x.name === name); if (d) found = { decl: d, local: node }; } });
    return found;
  }
  function callsIn(node) { const names = []; walk(node, (n) => { if (n.k === 'Call') names.push(n.name); }); return names; }
  function namesIn(node) { const names = []; walk(node, (n) => { if (n.k === 'Name') names.push(n.name); }); return names; }
  function has(node, kind) { let found = false; walk(node, (n) => { if (n.k === kind) found = true; }); return found; }
  const LOOPS = new Set(['For', 'ForEach', 'While', 'DoWhile']);
  function structure(rule, program, context) {
    const declOrFail = (name) => findDecl(program, name);
    switch (rule.kind) {
      case 'decl': {
        const found = declOrFail(rule.name);
        if (!found) return false;
        const { decl, local } = found;
        if (rule.type && local.type.name !== rule.type) return false;
        if (!decl.init) return false;
        if (rule.calls && !rule.calls.every((c) => callsIn(decl.init).includes(c))) return false;
        if (rule.anyCall && !rule.anyCall.some((c) => callsIn(decl.init).includes(c))) return false;
        if (rule.refs && !rule.refs.every((r) => namesIn(decl.init).includes(r))) return false;
        if (rule.noLambda && has(decl.init, 'Lambda')) return false;
        if (rule.mref) { if (decl.init.k !== 'MRef') return false; if (mrefForm(decl.init, program, context) !== rule.mref) return false; }
        if (rule.noLoop) { let loop = false; walk(decl.init, (n) => { if (LOOPS.has(n.k)) loop = true; }); if (loop) return false; }
        return true;
      }
      case 'noCall': { let bad = false; walk(program, (n) => { if (n.k === 'Call' && n.name === rule.name && (rule.args === undefined || n.args.length === rule.args) && (!rule.on || (n.obj?.k === 'Name' && n.obj.name === rule.on))) bad = true; }); return !bad; }
      case 'noOptionalGet': { let bad = false; walk(program, (n) => { if (n.k === 'Call' && (n.name === 'get' || n.name === 'getAsInt') && n.args.length === 0 && n.obj?.k === 'Name' && rule.names.includes(n.obj.name)) bad = true; }); return !bad; }
      case 'whileCall': {
        let ok = false;
        walk(program.statements, (n) => { if (n.k === 'While' && n.cond.k === 'Call' && n.cond.name === rule.call && n.cond.obj?.k === 'Name' && n.cond.obj.name === rule.on) ok = true; });
        return ok;
      }
      case 'callInLoop': {
        let ok = false;
        walk(program.statements, (n, parents) => {
          if (n.k === 'Call' && n.name === rule.call && n.obj?.k === 'Name' && n.obj.name === rule.on && parents.some((p) => LOOPS.has(p.k)) && !parents.some((p) => p.k === 'Lambda')) ok = true;
        });
        return ok;
      }
      case 'forEachAdds': {
        let ok = false;
        walk(program.statements, (n) => {
          if (n.k !== 'ForEach' || n.iterable.k !== 'Name' || n.iterable.name !== rule.over) return;
          walk(n.body, (c) => { if (c.k === 'Call' && c.name === 'add' && c.obj?.k === 'Name' && c.obj.name === rule.on) ok = true; });
        });
        return ok;
      }
      case 'noCallWith': return program.statements.every((st) => !namesIn(st).includes(rule.name) || !callsIn(st).includes(rule.call));
      case 'usesNew': { let ok = false; walk(program, (n) => { if (n.k === 'New' && n.type.name === rule.type) ok = true; }); return ok; }
      case 'noNestedLoop': {
        let nested = false;
        walk(program, (n, parents) => { if (LOOPS.has(n.k) && parents.some((p) => LOOPS.has(p.k))) nested = true; });
        walk(program, (n, parents) => { if (n.k === 'Call' && ['contains', 'indexOf'].includes(n.name) && parents.some((p) => LOOPS.has(p.k)) && rule.listNames?.includes(n.obj?.name)) nested = true; });
        return !nested;
      }
      case 'method': return program.members.some((m) => m.k === 'Method' && m.name === rule.name);
      default: return false;
    }
  }
  function tokensOf(source) { try { return lex(source).map((t) => `${t.t}:${t.v}`).join(' '); } catch { return null; } }

  return { run, structure, tokensOf, lex, Parser, jStr, jEquals, walk };
})();
