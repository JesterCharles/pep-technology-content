# How Agile teams work: Scrum and user stories

## Objectives

- Put the Scrum events of one sprint in order
- Build a user story in the form As a ..., I want ..., so that ...
- Tell a testable acceptance criterion from a vague one

## Teaching

A sprint is a fixed period of one month or less; the next starts as soon as it ends.

| Event | When | What it is for |
| --- | --- | --- |
| Sprint Planning | Starts the sprint | The team picks work from the Product Backlog, the ordered list of work that the Product Owner keeps, and sets a Sprint Goal. |
| Daily Scrum | Every working day, 15 minutes | The Developers, who build the work, check progress and adjust their plan. |
| Sprint Review | Second to last | The team and stakeholders, the people the product matters to, inspect the result and suggest changes. |
| Sprint Retrospective | Last: it ends the sprint | The team plans how to improve quality and the way it works. |

Refinement, splitting and clarifying backlog items, happens whenever needed; it is not an event.

User stories are a common way to write backlog items, though not part of the Scrum Guide. A story says what someone needs, never how to build it.

| Part | What it names | Example |
| --- | --- | --- |
| As a … | The person who uses it | As a library member |
| I want … | Something they can do | I want to renew a borrowed book online |
| so that … | The benefit to them | so that I avoid a late fee |

The whole story:

```
As a library member, I want to renew a borrowed book online, so that I avoid a late fee.
```

“Save each renewal in the library's records” is how to build it; the Developers decide that.

Acceptance criteria are yes-or-no checks of what a story must do. A testable one names a situation, an action and a result someone can see, often written as Given, When, Then, a format some test tools can also run as automated checks.

| Verdict | Criterion | Why |
| --- | --- | --- |
| Testable | Given a book is due tomorrow, when I press Renew, then its due date moves 14 days later | Situation, action, a date you can read |
| Vague | Renewing is user-friendly | No yes-or-no answer |
| Vague | Given I renew a book, when it finishes, then the result looks right | Right shape, but looks right is an opinion, not something visible |
| How it is built | Each renewal is saved in the library's records | A Developers' choice the member never sees |

One complete backlog item, for a different request:

```
As a library member, I want to reserve a book that is on loan, so that I get it soon after it is returned.
Given the book is on loan, when I press Reserve, then My account lists the reservation.
Given I reserved a book, when it is returned, then I receive an email saying it is ready to collect.
```

Put each criterion on its own line; a plain sentence with a visible result works too.

## Recap

- A sprint runs Sprint Planning, a Daily Scrum each working day, the Sprint Review, then the Sprint Retrospective.
- A user story says who, what and why: As a …, I want …, so that …
- A testable criterion names a situation, an action and a visible result; fast or easy cannot be checked.

## Cheat sheet

For each moment, ask what is being looked at: the plan, the finished product, or how the team works. Then ask whether it happens at one fixed point in the sprint or whenever it is needed.

Reread the request: who has the problem, and what do they want to do for themselves? The benefit is what changes for that person once they can do it.

For each one, imagine you are the tester: what would you look at to answer yes or no? If there is nothing to look at, ask whether it is an opinion or a decision about how to build it.

Start with who has the problem in the request and what they want to happen. For each criterion, picture one booked class being cancelled: what does the member see or receive, and where?

Quick reference Close Cheat sheet Scrum terms and story syntax from this topic, with generic examples Command or syntaxWhat it doesExample SprintA fixed period of one month or less that holds the Scrum eventsA two-week sprint Backlog refinementOngoing work to split and clarify backlog items; not an eventSplitting one large item into two smaller ones As a role, I want action, so that benefitUser story: who, what they can do, and whyAs a cyclist, I want to save a route, so that I can ride it again Given situation, when action, then resultOne way to write an acceptance criterionGiven I saved a route, when I open Routes, then it is listed Vague wordsWords with no yes-or-no answer; replace them with a result someone can see“loads fast” becomes “loads within 2 seconds” User stories and Given, When, Then are common team practices, not part of the Scrum Guide.

## Sources

Partly checked against these live sources on 2026-12-02.

- The Scrum Guide (November 2020 edition): The Sprint, Sprint Planning, Daily Scrum, Sprint Review, Sprint Retrospective, Product Backlog
- Cucumber: Gherkin Reference (Given, When, Then steps)
- Cucumber: History of BDD (where Given, When, Then came from)

Not tied to one source: how widely teams use Scrum and user stories, and the Testable, Vague and How it is built lanes, which are this topic's teaching model.

## Static interaction alternatives

### predict

Question: your new team's calendar shows four recurring sessions. Which one is not a Scrum event? Options: Sprint Planning; Backlog refinement; Daily Scrum; Sprint Retrospective. Answer: Backlog refinement. The Scrum Guide calls refinement an ongoing activity; Sprint Planning, the Daily Scrum and the Sprint Retrospective are events.

### drag

Sorting activity: five moments go into First, Every day, Second to last, Last or Not an event. Agreeing on one change to make the next sprint run better: Last (Sprint Retrospective). Splitting a large backlog item: Not an event (refinement). Taking the top backlog items and setting a goal: First (Sprint Planning). Fifteen minutes on progress: Every day (Daily Scrum). Stakeholders trying the finished work: Second to last (Sprint Review).

### terminal

Editing activity: write a user story for the help desk's request that customers can see their order's delivery status on the website. One complete story: As a customer, I want to see my order's delivery status on the website, so that I don't have to phone the help desk.

### drag

Sorting activity: five draft criteria go into Testable, Vague or How it is built. The status page is clear and simple to read: Vague. Given my order has shipped, when I open My orders, then it shows Shipped and the expected delivery date: Testable. The status is copied from the courier's system once a night: How it is built. Given I open My orders, when the page loads, then the status seems up to date: Vague. When the courier marks a parcel delivered, the order shows Delivered within one hour: Testable.

### terminal

Editing activity: write a user story and two acceptance criteria for the gym front desk's request that members are told when a class they booked is cancelled. One complete item: As a gym member, I want to be told when a class I booked is cancelled, so that I don't make a wasted trip. Given I booked the 6 pm class, when the gym cancels it, then I receive a message naming the class. Given a class I booked is cancelled, when I open My bookings, then it shows Cancelled.
