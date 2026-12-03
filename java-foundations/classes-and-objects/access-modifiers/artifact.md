# Access modifiers

## Objectives

- Apply private, package-private, protected and public to fields and methods
- Predict whether code in another class or package compiles against a given modifier
- Choose the most restrictive access that still lets the code work

## Teaching

| Modifier | Usable from |
| --- | --- |
| `public` | any class in any package |
| `protected` | its package, plus subclasses in other packages (a subclass is a class built on another class; a later module covers them) |
| no modifier | only its own package (package access, also called package-private) |
| `private` | only inside its own class |

To be used from another package, the class itself must also be `public`. In the scenarios, `shop.Box` means class `Box` in package `shop`, and `b` is a `Box` variable.

Give each member the narrowest access that still lets every real use compile. A narrow member can change later without breaking other classes, because no other class could depend on it.

| Who uses the member | Narrowest access |
| --- | --- |
| Only its own class | `private` |
| Also other classes in the same package | no modifier |
| Also subclasses in other packages | `protected`, which still includes the package |
| Any class in other packages | `public`, chosen on purpose |

Choose from who really uses the member, not from who might one day want it. For each member, list every class that uses it, then read the table from Activity 3 from the top and stop at the first row that covers all of them.

## Model

Each field, method and constructor (together, a class's members) carries one of four access levels, from widest to narrowest. The compiler rejects any use from outside the allowed area.

## Recap

- `private`: only its own class. No modifier: its package. `protected`: its package plus subclasses elsewhere. `public`: everywhere.
- A forbidden use in your source code is a compile error, not a run-time error.
- A class used from another package must itself be `public`.
- Choose the narrowest access that lets every real use compile.

The Quick reference keeps these rules handy.

## Cheat sheet

The scenario card, just above the two lane buttons. Find the member's modifier, then ask two questions in order: is the using class in the same package, and is it inside the same class?

Each member of `Thermostat`, starting with the two methods `Room` calls. For each member, list its users from the task: only `Thermostat`, `Room` in the same package, a subclass in another package, or any class in another package.

Another hint Another hint, 2 of 2 for Activity 4

`reading` and `offset`. For each one, ask two questions about its caller: is it in the same package, and is it a subclass? Then read the access-levels table from the bottom up and stop at the first row whose Usable from covers that caller.

Quick reference Close Cheat sheet Access modifier examples from this topic TaskSyntax Hide data`private double balance;` Package only`int restock()` (no modifier) Everyone`public double balance()` in a `public` class Rule of thumbStart `private`; widen only for a real caller The practice checker on this page reads the classes, fields, constructors and methods of a file and compares them with the task. It does not compile or run code: try your programs in your IDE.

## Sources

Claims on this page were checked against these live official pages on 2026-11-26, for Java SE 25.

- Java Language Specification SE 25, chapter 6: Names
- Java Language Specification SE 25, chapter 8: Classes
- Dev.java: More on Classes

## Static interaction alternatives

### predict

Question: shop/Item.java declares package shop and public class Item with a field int price, no modifier. app/Main.java declares package app, imports shop.Item, and in main runs Item item = new Item(); then item.price = 5;. What happens when you build and run this program? Options: it compiles and sets the price to 5; a compile error at item.price = 5;; a compile error at new Item(); it compiles, then throws an exception when it runs. Answer: a compile error at item.price = 5;. price has no modifier, so it has package access, and Main is in package app. new Item() is fine, because the default constructor of a public class is public. Access is a compile-time check, so nothing is thrown at run time.

### drag

Expected results and why. Private pin used by another method of Safe: compiles. Private pin read by Thief in the same package: does not compile. Package-access size read by shop.Shelf: compiles. Package-access size read by app.Main: does not compile. Public size of a public class read by app.Main: compiles. Protected size read by app.Main, not a subclass: does not compile. Protected size read by shop.Shelf: compiles; protected includes the package.

### mcq

Expected results and why. formatCents is used only inside Invoice, so private. Retry: restock() is used by Store in the same package, so no modifier (package access); private would block Store, and protected or public would open it wider than needed.

### explore

Practice editor. Starter, Thermostat.java: package home; public class Thermostat with private fields target, current and offset, private methods setTarget(int t), reading() and clamp(int t), and a TODO above the fields only Thermostat uses, above offset, above setTarget and above reading; then class Room, whose evening method calls t.setTarget(21) and prints t.reading(). Check reads the classes, their fields and methods and the access modifiers on each, and compares them with the task; it does not compile or run the code.
