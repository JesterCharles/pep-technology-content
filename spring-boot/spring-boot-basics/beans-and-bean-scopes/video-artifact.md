---
title: "@Configuration, @Bean and the ApplicationContext in Spring, Explained (Spring Boot 4)"
channel: Spring Universe
url: https://www.youtube.com/watch?v=3oLs8NcriKo
runtimeMinutes: 9.9
embeddable: true
checkedAt: 2026-12-01
covers:
  - The Spring container built in plain Java with one configuration class, without Spring Boot (0:42 to 1:27)
  - "@Bean methods for objects you cannot annotate, and why the bean name is the method name (1:27 to 2:25)"
  - "Bean or Component: put @Component or @Service on your own classes and write an @Bean method for a class you cannot edit; both become a bean definition with singleton scope by default (2:25 to 3:04)"
  - Why @Configuration classes get a CGLIB subclass, so calls between @Bean methods return the same singleton (3:04 to 4:32)
  - "Component scanning starts at the configuration class's package; a @Component in a sibling package is never found and causes NoSuchBeanDefinitionException (4:32 to 5:30)"
  - The application context methods you use in tests, and @SpringBootApplication as three annotations in one (from 5:30)
gaps:
  - "o2: only the default singleton scope is named; the prototype scope, and whether two injections share one instance, is not covered"
  - "o3: why a stateless singleton service must not keep per-request data in instance fields is not covered"
cautions:
  - "Spring Universe is a new third-party channel (about 21 subscribers, first videos in October 2026), not a first-party Spring source; it was published 2026-10-25 and had few views when checked"
  - Its description lists Spring Boot 4.1.2, Spring Framework 7.0.10 and Java 25, says all terminal output is real, and links tested source code
  - The CGLIB subclass and proxyBeanMethods detail (3:04 to 4:32) and @Import are beyond this topic
  - Fit was judged from the chapter markers, the description and the creator-uploaded English captions; the video was not watched end to end
alternates:
  - title: "Spring Boot Bean Scopes Explained | Singleton vs Prototype vs Request Scope (Code Grasper)"
    url: https://www.youtube.com/watch?v=8seC4Q1JTeI
    reason: "9:21, 2025. Its title names the singleton and prototype scopes (o2); a little-known channel, screened by title and runtime only"
rejected:
  - title: "Spring Beans Showdown: Unraveling the Mystery of @Component vs @Bean! (Dan Vega)"
    url: https://www.youtube.com/watch?v=CWEQ-1vff1o
    reason: "Workbook candidate (segment 7:22 to 15:06). The whole video is 18:18, which exceeds the 15-minute topic budget"
---

# Video: @Configuration, @Bean and the ApplicationContext in Spring, Explained

Spring Universe, 9:54 (594 s), https://www.youtube.com/watch?v=3oLs8NcriKo.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers, description and English captions:

- The Spring container built in plain Java with one configuration class, without Spring Boot (0:42 to 1:27).
- `@Bean` methods for objects you cannot annotate, and why the bean name is the method name (1:27 to 2:25).
- Bean or Component: put `@Component` or `@Service` on your own classes and write an `@Bean` method for a class you cannot edit. Both become a bean definition with singleton scope by default (2:25 to 3:04).
- Why `@Configuration` classes get a CGLIB subclass, so calls between `@Bean` methods return the same singleton (3:04 to 4:32).
- Component scanning starts at the configuration class's package. A `@Component` in a sibling package is never found and causes `NoSuchBeanDefinitionException` (4:32 to 5:30).
- The application context methods you use in tests, and `@SpringBootApplication` as three annotations in one (from 5:30).

It matches objective o1.

## Gaps against the objectives

- o2: the prototype scope is not covered.
- o3: keeping per-request data out of a singleton's fields is not covered.

## Cautions

- Spring Universe is a new third-party channel (about 21 subscribers, first videos in October 2026), not a first-party Spring source; it was published 2026-10-25 and had few views when checked.
- Its description lists Spring Boot 4.1.2, Spring Framework 7.0.10 and Java 25, says all terminal output is real, and links tested source code.
- The CGLIB subclass and proxyBeanMethods detail (3:04 to 4:32) and @Import are beyond this topic.
- Fit was judged from the chapter markers, the description and the creator-uploaded English captions; the video was not watched end to end.

## Alternates

- Code Grasper, "Spring Boot Bean Scopes Explained | Singleton vs Prototype vs Request Scope", https://www.youtube.com/watch?v=8seC4Q1JTeI, 9:21 (561 s), 2025. Its title names the singleton and prototype scopes (o2); a little-known channel, screened by title and runtime only.

## Rejected

- Dan Vega, "Spring Beans Showdown: Unraveling the Mystery of @Component vs @Bean!", https://www.youtube.com/watch?v=CWEQ-1vff1o: the workbook candidate (segment 7:22 to 15:06). The whole video is 18:18, which exceeds the 15-minute budget.
