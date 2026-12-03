# Using Copilot and chat assistants to explain, not answer

## Objectives

- Ask an AI assistant to explain an error or a piece of code without asking for the finished solution
- Check an assistant's explanation against the official documentation or by running the code
- Record what the assistant produced and what you verified yourself

## Teaching

AI assistants can produce explanations that sound confident and are still wrong. GitHub's own guidance is to review and test what Copilot suggests before relying on it. Treat an explanation as a claim to check, in one of two ways:

- Run a small experiment: write the smallest code that shows the claimed behavior and look at the output.
- Read the official documentation: the Java Language Specification or the API documentation for the class involved.

Keep a short record whenever an assistant helps you, so anyone reading your work, you included, can tell the tool's suggestions apart from the facts you tested. A useful record has three parts:

| Part | What to write |
| --- | --- |
| What you asked | In your own explain-not-answer words. |
| What the assistant produced | Summarized, without pasting a finished solution. |
| What you verified and how | The experiment you ran or the documentation you read, and the result. |

## Recap

- Ask assistants to explain an error or a piece of code, naming the exact problem, and say you will write the fix yourself.
- Treat every explanation as a claim: check it with the smallest experiment, or in the official documentation.
- Keep a short record of what you asked, what the assistant produced and what you verified, and how.

The Quick reference keeps the request template handy.

## Cheat sheet

A friend who knows the city well tells you the museum closes at eight. They are usually right, so you note it down, but before you set off you glance at the museum's own opening-hours sign on its website, because a wasted trip would cost you an evening.

An assistant is the helpful friend; the official documentation or a quick experiment is the sign.

In the editor, under the `TODO` inside `main`. Write one `System.out.println(…)` line for each expression and press Run.

Another hint Hint 2 of 2 for Activity 2

Compare the two lines in Output with each other and with the claim. Ask what differs between the two expressions, and whether the claim says `/` behaves the same in both.

Start with the first field, What I asked for. Choose the option that requests an explanation while explicitly leaving the finished code to you.

Another hint Hint 2 of 2 for Activity 3

Then complete the verification method, two observed-output fields and comparison field. Copy the two outputs you observed in Activity 2, then compare them with the sample assistant's exact-division claim.

Quick reference Close Cheat sheet How to ask an assistant and check what it says StepWhat to do Ask"Explain what [exact error or line] means in this code and where the problem is. Don't write the fixed code." Check itRun the smallest example, or read the Java Language Specification or the API documentation. No assistant is contacted from this page; the sample reply was written for it.

## Sources

Checked against these live sources on 2026-10-16; printed values come from the page's practice compiler.

- GitHub Docs: Best practices for using GitHub Copilot
- GitHub Docs: Asking GitHub Copilot questions in your IDE
- GitHub Docs: Responsible use of GitHub Copilot Chat in your IDE
- Java Language Specification SE 25, Chapter 15 (15.17.2 Division Operator /)

## Static interaction alternatives

### predict

Question: javac reports missing return statement for a method static String level(int stock) that returns low if stock is less than 10, else if stock is more than 10 returns ok, and has nothing after the if chain. Which explanation is right? Options: a return can't sit inside an if, so move both returns to the end; if neither condition is true, the method ends without a return; change stock > 10 to stock >= 10 and it compiles; a method that returns a String must also print it. Answer: if neither condition is true, the method ends without a return. When stock is 10, neither branch runs.

### explore

Practice editor. Starter, Main.java: a main method with a TODO to test the claim by printing 7 / 2, then 7 / 2.0. A sample assistant reply claims that 7 / 2 evaluates to 3.5 in Java because / always performs exact division.

### mcq

Question: What does your run show about the claim? Options: the claim is right, both lines print 3.5; the claim is wrong for two int values, 7 / 2 prints 3 while 7 / 2.0 prints 3.5; the claim is wrong because 7 / 2 rounds up to 4; the run cannot settle it, only another assistant can.

### explore

Structured record form: select an explain-not-answer request, the sample assistant claim that Java division is always exact, a run or official source as the verification method, the observed results for 7 / 2 and 7 / 2.0, and whether those observations supported or contradicted the claim. The page validates only these objective fields and relationships, not free-form prose meaning.
