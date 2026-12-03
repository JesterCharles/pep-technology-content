# Stack vs heap and object references

## Objectives

- Draw where local variables, objects and references live for a short program
- Predict the effect of two references pointing to the same object
- Explain when an object becomes unreachable and eligible for garbage collection

## Teaching

Each method call gets a frame on the stack. The frame holds that call's parameters and local variables, and it disappears when the call returns. Every object made by `new` lives on the heap, together with its fields. A local variable of a class type holds only a reference: an arrow to an object on the heap.

Stack frame and heap after the Activity 1 programThe main method's frame on the stack holds two reference variables, a and b. Both arrows point to one Crate object on the heap whose load field is 5. Stack: frame of main a b Heap Crate load = 5

The program from Activity 1: two references on the stack, one object on the heap.

This is the model the Java Virtual Machine Specification describes. A running JVM may optimize where data really sits, but it never changes what your program can observe.

An object is reachable while a chain of references leads to it from a variable that running code can still use, such as a local variable the running method will still use. When no such chain is left, the object is unreachable: no code can ever use it again, so it is eligible for garbage collection. The JVM reclaims its memory when it chooses, possibly never; you cannot force it.

Reassigning a variable or setting it to `null` removes one reference: after `Crate p = new Crate(); p = null;` no variable reaches that crate, so it is eligible. An object created by `new` but never stored has no reference at all.

Java passes every argument by value. For an object, the value copied into the parameter is the reference, so the method's parameter and the caller's variable point at the same object, but reassigning the parameter moves only the method's own copy.

## Recap

- Each method call has a frame on the stack holding its parameters and local variables.
- Objects made by `new`, with their fields, live on the heap; reference variables hold arrows to them.
- Copying a reference makes two arrows to one object, so a change through either is seen through both.
- An object with no remaining chain of references is unreachable and eligible for garbage collection; the JVM decides when, if ever, to reclaim it.

The Quick reference keeps these terms handy.

## Cheat sheet

The scenario card, just above the three lane buttons. Trace the program line by line. A variable declared in `main` goes in the frame, a field goes in the object its variable refers to, and an arrow ends at the object whose reference the variable was given. For a line with no `new`, ask where that reference came from.

Balloons at a fair are tied to strings that children hold. A child may let go of one string, but the balloon stays as long as anyone still holds a string tied to it. A balloon with no string held by anyone drifts off and is gone for good, whenever the wind happens to take it.

Strings are references; a balloon nobody holds is unreachable, and when it leaves is not up to you.

The four crates listed in the comments, against the last three lines of code. Trace which variable refers to which crate after every line: `d = b` adds a reference, while `a = c` and `b = null` each move or remove one.

Another hint Another hint, 2 of 2 for Activity 3

Each crate in turn, at the marked line. A crate is eligible only if no variable at all refers to it at that point. Count the variables still pointing at each crate; a count of zero means eligible.

Quick reference Close Cheat sheet Memory terms from this topic TermMeaning Stack frameParameters and local variables of one call HeapEvery object and array, with its fields Alias`Crate b = a;` gives two references to one object Drop a reference`b = null;` or reassign the variable

## Sources

Claims on this page were checked against these live official pages on 2026-11-26, for Java SE 25.

- Java Virtual Machine Specification SE 25, chapter 2: The Structure of the Java Virtual Machine
- Java Language Specification SE 25, chapter 12: Execution
- Java Language Specification SE 25, chapter 4: Types, Values, and Variables
- Java Language Specification SE 25, chapter 15: Expressions

## Static interaction alternatives

### predict

Question: class Crate has an int field load. In main, a gets a new Crate with load 1, then Crate b = a, then b.load = 5, and the program prints a.load. What does the last line print? Options: 1; 5; 6; a compile error. Answer: 5. b = a copies the reference, so both variables refer to the same object, and setting load through b changes that one object.

### drag

Expected results and why. n and its value 7: frame of main; a local variable. The variable b: frame of main; it holds a reference. The load field holding 4: Crate 1; a refers to the first object. The load field holding 9: Crate 2; c refers to the second object. The arrow from b: ends at Crate 1, because b = a copies a's reference. The arrow from c: ends at Crate 2, the object from the second new Crate().

### mcq

Expected results and why. Crate 1 and Crate 4 are eligible. Crate 1's only reference moved away with a = c; Crate 4 was never stored. Crate 2 is still referenced by d, and Crate 3 by a and c.

### mcq

Expected results and why. It prints 2: the parameter x holds a copy of the reference, so x.load + 1 changes the caller's crate; then x = new Crate() points only the parameter at a new crate, which receives 100. Retry: it prints 1 2, because swap exchanges its own parameter copies, not a and b.
