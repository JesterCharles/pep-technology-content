# Constructor injection across layers

## Objectives

- Wire a controller to a service and the service to a repository interface through final constructor fields with no @Autowired field injection
- Unit-test the service with a hand-written fake repository passed to its constructor, without starting Spring
- Explain how depending on the repository interface lets the in-memory implementation be replaced by a JPA repository later without changing the service

## Teaching

Each layer asks for the layer below it in its constructor:

| Layer | Its job | Its constructor asks for |
| --- | --- | --- |
| Controller | Maps requests | The service |
| Service | Holds the rules | The repository interface |
| Repository | Stores and finds data | Nothing here |

```
@Service
class MenuService {
  private final MenuRepository menus;
  MenuService(MenuRepository menus) {
    this.menus = menus;
  }
}
```

With one constructor, Spring needs no `@Autowired`. As the dependency-injection topic showed, an `@Autowired` field cannot be `final` and stays `null` under `new`. Asking for the interface keeps the service free of one storage choice.

Next month, the team replaces the in-memory repository with a JPA repository (database storage, next module). `PetService` depends on the `PetRepository` interface.

A fake is a small class you write that implements the interface with fixed data, and constructor injection lets a test pass it in with `new`:

```
class FakeMenus implements MenuRepository {
  public List<Dish> findAll() {
    return List.of(new Dish("Soup", true));
  }
}
var menu = new MenuService(new FakeMenus());
```

| Compared on | Plain test with a fake | `@SpringBootTest` |
| --- | --- | --- |
| What starts | Only your classes | The application context |
| Speed | Fast: nothing to start | Slower: the context starts |
| What it proves | The service's rules | The wiring as well |

JUnit's equality assertion takes the expected value first, then the actual one. The interface is the seam: the test passes a fake, the app gets the in-memory bean now and a JPA repository in the next module, and the service stays as it is.

## Recap

- Each layer asks for the next in its one constructor and keeps it in a `final` field.
- Spring builds each dependency before the class that needs it; with one constructor no `@Autowired` is needed.
- Depend on the repository interface, not an implementation.
- A hand-written fake implements the interface with fixed data, and a plain test passes it in with `new`, so no context starts.
- The same interface lets a JPA repository replace the in-memory one without changing the service.

The Quick reference keeps this syntax handy.

## Cheat sheet

Follow the `MenuService` example in each class. Which type should the service's field have: the interface, or the in-memory class?

Look at the type `PetService`'s constructor asks for. Does that type change when a different class implements it?

Make the fake's data able to fail a wrong filter, then pass the fake as in the `MenuService` example. The assertion puts the expected count first.

Quick reference Close Cheat sheet Constructor injection and plain-test terms from this topic, with generic examples Command or syntaxWhat it doesExample A `private final` field and one constructorThe dependency is set once, when the object is built`private final MenuRepository menus;` and `MenuService(MenuRepository menus)` A constructor parameterSpring passes the bean in; with one constructor no `@Autowired` is needed`MenuService(MenuRepository menus)` The interface typeDepend on the interface, not an implementation`MenuRepository`, not `InMemoryMenuRepository` An `@Autowired` fieldField injection: it cannot be `final`, and it stays `null` under `new``@Autowired private MenuRepository menus;` A fakeA small class you write that implements the interface with fixed data`class FakeMenus implements MenuRepository` A plain unit testBuilds the service with `new` and a fake; no `@SpringBootTest`, so no context starts`new MenuService(new FakeMenus())` The practice editors on this page check code against each task's checklist; they do not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Spring Beans and Dependency Injection
- Spring Framework reference: Dependency injection
- Spring Framework reference: Classpath scanning and managed components

## Static interaction alternatives

### predict

Question: Spring starts an app with a RecipeController that needs a RecipeService, a RecipeService that needs a RecipeRepository, and an InMemoryRecipeRepository whose constructor needs nothing. Which object does it finish building first? Options: RecipeController, because requests arrive there; RecipeService, because it sits in the middle; InMemoryRecipeRepository, because its constructor needs nothing; whichever class the component scan finds first. Answer: InMemoryRecipeRepository. A constructor runs only once its arguments exist, so Spring finishes the repository, then the service, then the controller.

### explore

Practice editor. Starter, PetClinic.java: comments that Pet is a record with a name and a checkupDue flag and that PetRepository has findAll(); a PetController whose service field is @Autowired and not final, with a TODO to make it final and set it by a constructor, and a GET /pets/checkup-due method that returns service.checkupDue(); and a PetService whose repository field is an @Autowired InMemoryPetRepository, with a TODO to make it final, typed by the interface and set by a constructor. Run checks the code against the two checklist items; it does not compile or run it.

### mcq

Question: Which change does swapping the in-memory repository for a JPA one need in PetService? Options: nothing, because it calls only what PetRepository declares; nothing, because Spring rewrites the service; its constructor must name the JPA class; all method bodies must become database queries. Answer: Nothing. The service only knows the interface, so the storage choice stays outside it.

### explore

Practice editor. Starter, PetServiceTest.java: comments that Pet is a record with a name and a checkupDue flag, that PetService takes a PetRepository and that checkupDue() returns the pets due a checkup; a FakePets class implementing PetRepository whose findAll() returns an empty list, with a TODO for one pet due a checkup and one not; and a PetServiceTest with one test method that has a TODO to build the service with new and the fake, a line PetService service = null;, and a TODO to check that checkupDue() finds exactly one pet. Run checks the code against the three checklist items; it does not compile or run it.
