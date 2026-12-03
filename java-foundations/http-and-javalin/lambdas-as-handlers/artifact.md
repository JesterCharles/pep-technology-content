# Lambdas as handlers: shorthand for functional interfaces

## Objectives

- Rewrite an anonymous class handler as a lambda
- Explain that a lambda implements the single abstract method of a functional interface
- Replace a simple lambda with a method reference

## Teaching

`Handler` is a contract with exactly one empty slot, `handle(Context ctx)`. An anonymous class fills the slot with ceremony; a lambda fills it with only the parameter and the body.

To rewrite an anonymous class as a lambda, keep only the parameter name and the body of the one method. The compiler already knows the rest from the interface: `new Handler()`, `@Override`, `public void handle` and the parameter's type.

```
// anonymous class:
// new Runnable() { public void run() { tick(); } }
Runnable r = () -> tick();  // no parameters: ()
Comparator<String> c =
    (a, b) -> a.length() - b.length();
Consumer<String> p =
    s -> { log(s); save(s); };  // several: { }
```

A lambda can only stand where Java expects a functional interface: an interface with exactly one abstract method. The lambda is that method's implementation; its parameters match the method's parameters and its body becomes the method's body.

Default and static methods do not count, because they already have bodies. Neither does an abstract method that matches a public method of `Object`, such as `equals`, because every object already has one. `@FunctionalInterface` is an optional annotation that makes the compiler check the rule. Javalin's `Handler` (one method, `handle(Context)`) and `ExceptionHandler` (one method, `handle(exception, ctx)`) are functional interfaces, which is why you register lambdas.

When a lambda does nothing but call one existing method with its own parameters, you can write a method reference instead: the class (or object), `::`, and the method name, with no parentheses and no arguments. It refers to the method without calling it; Javalin calls it later, once per request.

```
Consumer<String> p =
    s -> Logbook.write(s);
Consumer<String> q =
    Logbook::write;  // same behaviour
```

An exception handler lambda has two parameters because `ExceptionHandler`'s one abstract method takes two: the exception and the Context.

These lambdas only pass the Context to a controller method, so each can become a method reference.

## Recap

- A functional interface has exactly one abstract method; default methods, static methods and public `Object` methods such as `equals` do not count.
- A lambda implements that one method: its parameters are the method's parameters and its body is the method's body.
- Anonymous class to lambda: keep the parameter names and the body.
- A lambda that only calls one existing method with its own parameters can become a method reference, `ClassName::method`.

The Quick reference keeps this syntax handy.

## Cheat sheet

Look at the second argument of each `config.routes.get` call, from `new Handler()` to its closing `}`. Find the two parts a lambda keeps: the parameter name of `handle`, and the single statement inside it.

Another hint Another hint, 2 of 2 for Activity 2

The same second argument, after you delete the class lines. Join the parameter name and the statement with an arrow. With one statement, drop its semicolon and braces; the route call still needs its own closing `);`.

Look at one type at a time. Check that it is an interface, then count only the methods with no body that are not also methods every `Object` has. A lambda target ends with a count of exactly one.

A market stall has a sign for refunds. One stall copies the whole refund procedure onto the sign, step by step. Another sign just says "Ask Sam about refunds", because Sam already knows the procedure. Both get the customer the same refund; the second sign is shorter and stays right if Sam's procedure changes.

Pointing to Sam is a method reference; copying the steps onto the sign is writing the work inline.

Optional time: about 4 minutes, in addition to this topic's time.

On paper, take the anonymous class from Activity 1 and write it three ways: as a lambda with a block body, as a lambda with an expression body, and as a method reference to a static method `Greetings.ping(Context ctx)` that you also write. Then name the one abstract method that all three implement.

Success criteria: all three forms register the same `GET /ping` behaviour, and you name `Handler.handle(Context)` as the method each one implements.

Look at the second argument of each route call, from `ctx` up to the closing parenthesis of the inner call. Keep the class name and the method name; between them, the dot becomes `::`, and the lambda parameter, the arrow and the argument list all disappear.

Quick reference Close Cheat sheet Lambda and method reference forms from this topic, with generic examples FormExample No parameters`() -> tick()` One parameter`ctx -> ctx.result("Hi")` Two parameters`(e, ctx) -> ctx.status(404)` Several statements`ctx -> { ...; ...; }` Method reference`Logbook::write` The practice editors on this page simulate a Javalin 7 server: they run the routes, handlers and `ctx` calls shown on this page against simulated requests. They do not run Javalin itself.

## Sources

Claims on this page were checked against these live official pages on 16 October 2026 (UTC), for Java SE 25 and Javalin 7.2.3. The practice editors simulate Javalin; they do not run it.

- Java Language Specification SE 25, 9.8 Functional Interfaces
- Java Language Specification SE 25, 15.27 Lambda Expressions and 15.13 Method References
- Dev.java: Writing your first lambda expression
- Dev.java: Writing lambda expressions as method references
- Javalin documentation: Handlers, Exception mapping, Handler groups
- Javalin 7.2.3 Javadoc: Handler
- Javalin 7.2.3 Javadoc: ExceptionHandler
- Javalin 7.2.3 source: JavalinConfig (config.routes)

## Static interaction alternatives

### predict

Question: A registers GET /ping with an anonymous class that implements Handler and answers pong; B registers it with the lambda ctx -> ctx.result("pong"). What is true about A and B? Options: both compile, and both answer pong; B does not compile, because Handler is an interface; B compiles, but Javalin cannot call it, because it has no handle method; only A works, because @Override is required. Answer: both compile, and both answer pong. The lambda supplies the body of Handler's one abstract method, handle; a lambda may implement an interface with one abstract method, and @Override is an optional check.

### explore

Practice editor for a Javalin 7 app. Starter, HelloApp.java: an addGreetingRoutes(JavalinConfig config) method, called inside Javalin.create, that registers GET /hello and GET /bye, each with an anonymous Handler class whose handle method calls ctx.result with Hello, Javalin or Bye, Javalin, and a TODO above each route to make its handler a lambda. Send requests runs the method on a practice Javalin server and sends GET /hello and GET /bye. Success: both handlers are lambdas, and the requests still answer 200 with Hello, Javalin and Bye, Javalin.

### explore

Five types to sort into A lambda can implement it or Not a lambda target: interface Handler with one method handle(Context ctx); interface Shape with area() and perimeter(); interface Greeter with greet(String name) and a default method hello(); abstract class Task with one abstract method run(); interface Checker with test(String s) and equals(Object o).

### mcq

Question: ctx -> BookController.deleteBook(ctx) becomes BookController::deleteBook. Wrong: BookController.deleteBook(ctx) (it would not compile: ctx exists only inside a handler, and the call would pass the result of deleteBook, which is nothing, instead of a handler); BookController::deleteBook(ctx) (a method reference has no argument list); ctx::deleteBook (deleteBook belongs to BookController, not to the Context). Retry form: (e, ctx) -> ErrorPages.notFound(e, ctx) becomes ErrorPages::notFound; both parameters are passed along in the same order.

### explore

Practice editor for a Javalin 7 app. Starter, BookRoutes.java: comments say BookController has static methods listBooks and getBook, each taking a Context, and the store holds 1 Good Omens and 2 Small Gods; an addBookRoutes(JavalinConfig config) method registers GET /books and GET /books/{id}, each with a lambda that calls the matching BookController method with ctx, and a TODO above each route to make it a method reference. Send requests sends GET /books and GET /books/2. Success: every route uses a method reference, and the answers stay 200 with the list and 200 with Small Gods.
