# How transactions work in Spring

## Objectives

- Mark a service method @Transactional so that several repository writes commit or roll back together
- Predict whether a transaction rolls back for an unchecked exception, a checked exception and a self-invocation through this
- Use @Transactional(readOnly = true) for read paths and explain the proxy that applies transactional behavior

## Teaching

Spring applies `@Transactional` through a proxy around your bean. A call from another bean goes through the proxy:

1. The caller invokes the proxy.
2. The proxy starts a transaction and calls your method.
3. The proxy commits, or rolls back when an exception left your method.

Which exceptions roll back is a rule you can change:

| Exception | Outcome by default |
| --- | --- |
| Unchecked (extends `RuntimeException`), or an `Error` | Rolls back |
| Checked, such as `IOException` | Commits what was written |
| Checked, with `rollbackFor = Exception.class` on the annotation | Rolls back |

The proxy only sees calls that come from outside the bean. A call from inside the same class, such as `this.sendOne()`, goes straight to the method, so the annotation on that method has no effect. Moving the called method to another bean makes the call go through the proxy.

```
@Service
class NoticeService {
  public void sendAll() {
    // a call through this skips the proxy
    this.sendOne();
  }

  @Transactional
  public void sendOne() { /* ... */ }
}
```

Put `@Transactional` on the service method that represents one business operation, so its repository calls commit or roll back together. On a read path, state that nothing is written: it lets Hibernate skip work such as dirty checking (comparing each loaded entity with its original state at commit), and some databases can optimize for it.

| Annotation | Put it on |
| --- | --- |
| `@Transactional` | A method that writes: its repository calls commit or roll back together |
| `@Transactional(readOnly = true)` | A read path, a method that only reads |
| `@Transactional(rollbackFor = Exception.class)` | A method where a checked exception should also roll back |

A read path in a service:

```
@Transactional(readOnly = true)
public List<Workshop> open() {
  return repo.findByOpenTrue();
}
```

## Recap

- `@Transactional` on a service method groups its writes into one commit or one rollback.
- A proxy applies it, so a self-invocation through `this` skips it.
- By default, unchecked exceptions roll back and checked exceptions commit; `rollbackFor` changes that, and `readOnly = true` marks read paths.

The Quick reference keeps this syntax handy.

## Cheat sheet

Read the last column of the table. Two things can stop this rollback: the call must go through the proxy, and the rule must include the exception. Which option changes the rule?

Look at how b() is called. Does that call pass through the proxy that starts the transaction?

Add one annotation above each method; the TODOs show where. One method writes twice; the other only reads. Which attribute expresses the second case?

Quick reference Close Cheat sheet Transactional annotations and rollback rules from this topic, with generic examples Command or syntaxWhat it doesExample `@Transactional`Runs the method's repository calls as one transactionOn `placeOrder` in an `OrderService` `@Transactional(readOnly = true)`States that the method only readsOn a method that returns a list `@Transactional(rollbackFor = Type.class)`Also rolls back for that exception type, such as a checked one`rollbackFor = Exception.class` Default rollback ruleUnchecked exceptions and errors roll back; checked exceptions commit`RuntimeException` rolls back, `IOException` commits `this.method()`A call inside the same bean skips the proxy, so the annotation has no effectMove the method to another bean The practice editor on this page checks code against the task's checklist; it does not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Framework reference: Using @Transactional
- Spring Framework reference: Transaction propagation
- Spring Framework reference: Understanding the declarative transaction implementation
- Spring Data JPA reference: Transactionality

## Static interaction alternatives

### predict

Question: a @Transactional transfer(long fromRoom, long toRoom) method calls rooms.decrease(fromRoom) and then rooms.increase(toRoom), and the increase call throws an unchecked exception, one that extends RuntimeException. What happens to the decrease? Options: rolled back, because an unchecked exception left the transaction; it stays, because that statement already ran; it stays, because each repository call has its own commit; the exception is ignored and both are committed. Answer: rolled back. All writes in the transaction commit or roll back together, and an unchecked exception triggers a rollback by default.

### mcq

Question: a @Transactional register(Seat seat) method saves the seat with repository.save and then throws the checked exception IOException. Another bean calls it through the proxy. Which change makes the save roll back? Options: add readOnly = true; add rollbackFor = Exception.class; nothing, because a checked exception already rolls the save back; call it as this.register(seat) from inside the class. Answer: add rollbackFor = Exception.class. By default only unchecked exceptions and errors roll back, readOnly does not change that rule, and a call through this skips the proxy, so no transaction starts.

### mcq

Question: a class has public void a() { this.b(); } and @Transactional public void b() { repo.save(seat); throw new IllegalStateException(); }. A controller calls a(). Is the save rolled back? Options: yes, b() is @Transactional and an unchecked exception rolls it back; yes, but only if b() also sets rollbackFor = Exception.class; it fails to compile; no, this.b() skips the proxy so no transaction wraps the save. Answer: no. With no transaction around b(), the repository's save runs in its own transaction and has already committed. Move b() to another bean so the call goes through the proxy.

### explore

Practice editor. Starter, SeatService.java: a @Service class with two methods. move(long from, long to) calls repository.decrease(from) and then repository.increase(to), with a TODO above it asking for the two writes to succeed or fail together. countOpen() returns repository.countByOpenTrue(), with a TODO above it asking to state that it only reads. Run checks the code against the two checklist items; it does not compile or run it.
