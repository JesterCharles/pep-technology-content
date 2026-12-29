# Beans and bean scopes

## Objectives

- Register a bean with a stereotype annotation found by component scanning and with a @Bean method in a @Configuration class, and choose between them
- Predict whether two injections receive the same instance for the singleton and prototype scopes
- Explain why a stateless singleton service must not keep per-request data in instance fields

## Teaching

Spring gives you three tools for registering beans, and you choose by whether you can annotate the class.

| Route | Use it for | How it works |
| --- | --- | --- |
| Stereotype on the class | A class you own | `@Component`, `@Service`, `@Repository` or `@RestController` on the class; component scanning finds it. |
| `@Configuration` class | Holding bean methods | Marks a class whose `@Bean` methods Spring reads. |
| `@Bean` method | A class you do not own, or one that needs setup code | Returns the object; the method name is the bean name and the return type is what other beans can inject. |

```
@Configuration
class TokenConfig {
  @Bean
  SecureRandom tokens() {
    return new SecureRandom();
  }
}
```

Singleton is the default scope: one instance per container, shared by every injection and every concurrent request. Prototype gives a new instance each time the bean is requested from the container, but a prototype injected into a singleton is created only once, when that singleton is built.

Because a singleton is shared, its instance fields act as shared memory. Two requests running at once can overwrite each other, so per-request data belongs in local variables and parameters.

A code review found that when two requests overlap, one is greeted with the other's user.

## Recap

- Annotate classes you own so scanning finds them; use a `@Bean` method in a `@Configuration` class for classes you cannot annotate.
- Singleton is the default: one shared instance per container.
- Prototype gives a new instance per lookup, but one injected into a singleton is made once.
- Keep singletons stateless: per-request data lives in parameters and locals.

The Quick reference keeps this syntax handy.

## Cheat sheet

Work through the TODOs from the top, with the table beside you. You cannot put a stereotype on `Clock`, because you do not own that class. The JDK builds clocks with static methods: `Clock.systemDefaultZone()` gives local time, and the one for UTC is named in the same style. Which route is left for it, and which fits `PriceFormatter`?

The second line of the result: which user each request reads. Look at what happens to the username when the data is held in an instance field.

The start and greeting methods are where the shared state lives. If `greeting` receives the user, nothing needs to remember it between calls.

Quick reference Close Cheat sheet Bean registration and scope syntax from this topic, with generic examples Command or syntaxWhat it doesExample `@Component`, `@Service`Registers a class you own through scanning`@Service class TaxRules` `@Configuration`Marks a class whose `@Bean` methods register beans`@Configuration class HttpConfig` `@Bean` methodRegisters the returned object under the method's name`@Bean SecureRandom random()` `@Scope("prototype")`A new instance per lookup instead of the shared singleton`@Scope("prototype") @Component class Draft` Instance field on a singletonShared by every request, so keep request data out of itA field that holds the last caller's data The practice editors on this page check code against each task's checklist; they do not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Framework reference: Bean scopes
- Spring Framework reference: Classpath scanning and managed components
- Spring Framework reference: Using the @Bean annotation
- Spring Framework reference: Bean overview

## Static interaction alternatives

### predict

Question: ClockService is marked @Component and @Scope("prototype"). Two controllers each receive it and log System.identityHashCode(clockService). Do the two logs show the same number? Options: the same number, because both controllers share one instance; different numbers, because each injection gets its own new instance; a different number on every request; zero, because beans have no identity. Answer: different numbers. A prototype bean is made for each injection point, so each controller holds its own instance.

### explore

Practice editor. Starter, TimeConfig.java: an import of java.time.Clock; a TODO above class TimeConfig to mark it as a configuration class, with a TODO inside it for a bean method that returns the system UTC clock; and a TODO above class PriceFormatter, a class you own with a format(long cents) method, to register it the way that fits. Run checks the code against the three checklist items; it does not compile or run it.

### explore

Practice editor. Starter, CartService.java: a @Service class CartService with a private String currentUser field, a start(String user) method that sets it, and a greeting() method that returns "Hello " plus the field. A TODO above the field says to drop the stored user and the code that sets it, and a TODO above greeting says it should take the user as a parameter. Run checks the code against the two checklist items; it does not compile or run it.
