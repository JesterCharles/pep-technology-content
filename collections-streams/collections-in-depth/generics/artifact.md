# Generics

## Objectives

- Declare and use a generic class and a generic method with a type parameter
- Explain how List\<String\> lets the compiler reject a wrong element and removes the cast when reading, while raw code can still fail with a ClassCastException at run time
- Choose between List\<T\>, List\<? extends T\> and List\<? super T\> for a parameter that only reads or only writes

## Teaching

Old code and some libraries still use raw types, so know what the compiler's check covers and what slips past it.

| Declaration | Adding a wrong element | Reading an element |
| --- | --- | --- |
| `List<Integer>` | Compile error | Comes back as an `Integer`, no cast |
| `List`, raw | Compiles, with an "unchecked" warning | Comes back as an `Object`; a cast is needed |

The type argument is checked when the code compiles. A raw type, a generic type with no type argument, switches that check off, so a wrong element gets in and is caught only later, at run time, when code reads it as the type it expected. That read throws `ClassCastException`. `javac` reports the unchecked warning as a Note unless you compile with `-Xlint:unchecked`.

A method that takes a list is more useful when it accepts every list it safely can, and wildcards decide that. A `List<CharSequence>` parameter accepts only a `List<CharSequence>`, not a `List<String>`.

| The method | Parameter | Accepts |
| --- | --- | --- |
| Only reads elements ("in") | `List<? extends CharSequence>` | A list of `CharSequence` or any subtype, such as `String` or `StringBuilder` |
| Only writes elements ("out") | `List<? super Long>` | A list of `Long` or any supertype, such as `Number` |
| Reads and writes | `List<T>`, no wildcard | Exactly one element type |

You can read from a `? extends` list but not add to it, and you can add to a `? super` list but its elements read back only as `Object`.

Writing your own generic class or method is how a helper serves every type with one piece of code and still needs no casts.

```
class Holder<T> {
    private T value;
}

static <T> boolean same(T a, T b) {
    return a.equals(b);
}
```

| Declaration | Where `T` goes | Each use |
| --- | --- | --- |
| Generic class | After the class name: `Holder<T>` | `Holder<String>` makes `T` mean `String` |
| Generic method | Before the return type: `static <T>` | The compiler infers `T` from the arguments |

`T` is a type parameter, a placeholder. Every place that carries the same value must use the same `T`, so the compiler can tie what goes in to what comes out. Further down the same file, `main` uses your class and method:

```
Crate<String> a = new Crate<>();
a.fill("ana");
String s = a.take();
Crate<Integer> b = new Crate<>();
b.fill(7);
Integer k = b.take();
Integer m = middle(List.of(3, 5, 8));
String w = middle(List.of("x", "y", "z"));
System.out.println(s + " " + k
    + " " + m + " " + w);
```

## Recap

- Rely on a type argument such as `List<String>` to reject a wrong element when the code compiles, and to remove the cast when reading.
- Spot a raw type: it compiles with an "unchecked" warning, and the mistake surfaces later as a `ClassCastException`.
- Use `? extends` for a parameter that only reads, `? super` for one that only writes, and no wildcard for both.
- Declare a type parameter after a class name, or before a method's return type, and use it everywhere the value flows.

The Quick reference keeps this syntax handy.

## Cheat sheet

The raw row of the table on the left. What does the list hold after the two adds, and what type does each read expect?

The first column of the table: does `fillBlanks` read, write, or both? `fillBlanks` only adds. Which row is for a method that only writes, and which element types must the list be able to hold?

The declarations right after `Crate` and after `static`, and every `Object` below them. Give each declaration one type-parameter name, then use that same name for every value flowing in and out of it. The bodies stay as given.

Quick reference Close Cheat sheet Generics syntax from this topic, with generic examples Command or syntaxWhat it doesExample `class Name<T>`Declares a generic class with type parameter `T``class Holder<T>` `static <T> R name(…)`Declares a generic method; `T` goes before the return type`static <T> boolean same(T a, T b)` `Name<Type> x = new Name<>()`Supplies the type argument; `<>` infers it on the right`Holder<String> h = new Holder<>();` `List<? extends T>`A parameter the method only reads from`List<? extends CharSequence>` `List<? super T>`A parameter the method only writes into`List<? super Long>` `List<T>`A parameter read from and written into`List<String>` `List` (raw)No type argument: compiles with an "unchecked" warning, then can fail at run timeAvoid in new code The practice editor on this page checks the class `Crate` and the method `middle` against the `main` code shown on the left; their bodies stay as given.

## Sources

Checked against these live sources on 2026-12-02, for Java SE 25. Program output on this page was confirmed with a real JDK 25 run; the practice editor's error wording is its own.

- Dev.java, Generics tutorial: introducing generics
- Dev.java, Generics tutorial: wildcards
- Dev.java, Generics tutorial: type inference
- Dev.java, Generics tutorial: type erasure
- The Java Language Specification, Java SE 25, chapter 4: types, values and variables

## Static interaction alternatives

### predict

Question: a Map<String, Integer> stock is created with new HashMap<>(), then runs stock.put("fig", 4), stock.put("kiwi", "ten") and Integer plum = stock.get("plum"); which line does javac reject? Options: new HashMap<>(); stock.put("fig", 4); stock.put("kiwi", "ten"); Integer plum = stock.get("plum"). Answer: stock.put("kiwi", "ten"). The type arguments say every value is an Integer, and "ten" is a String, so javac rejects that put before anything runs. The diamond takes its type arguments from the declaration; 4 is stored as an Integer; asking for a missing key compiles and returns null when it runs.

### mcq

Question: a raw List raw gets add(3) and add("4"), is assigned to List<Integer> counts, then int first = counts.get(0) and int second = counts.get(1) run; javac compiles it with a Note about unchecked operations; which line throws when it runs? Options: raw.add("4"); List<Integer> counts = raw; int first = counts.get(0); int second = counts.get(1). Answer: int second = counts.get(1), with ClassCastException: element 1 is the String "4", and reading it as an Integer fails. A raw list checks nothing when an element is added; the assignment is an unchecked conversion that is not checked when it runs; element 0 is the Integer 3, so the first read works.

### mcq

Question: fillBlanks(list) adds "n/a" to a list; one caller passes a List<String> and another a List<Object>; which parameter type accepts both, safely? Options: List<String>; List<? extends String>; List<? super String>; List<Object>. Answer: List<? super String>, because the method only writes String values, so any list that can hold a String works. List<String> rejects the List<Object> caller; ? extends String allows reading but not adding; List<Object> rejects a List<String> argument.

### explore

Practice editor for two declarations. Starter, the top of Main.java: class Crate with an Object field item, fill(Object item) and Object take(), then static Object middle(List<Object> list) returning list.get(list.size() / 2), each under a TODO that asks for a type parameter used wherever the value flows. Run checks them against the main code further down the same file, shown on the left, which fills a Crate<String> with ana and a Crate<Integer> with 7 and calls middle on List.of(3, 5, 8) and List.of("x", "y", "z"); the goal is that Main compiles with no casts and prints ana 7 5 y. Only types and type parameters change.
