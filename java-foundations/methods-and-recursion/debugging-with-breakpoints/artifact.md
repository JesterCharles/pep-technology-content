# Debugging with breakpoints

## Objectives

- Set a breakpoint and run a program in the IDE debugger
- Step over, step into and step out while watching variable values change
- Locate the line where a variable first takes a wrong value

## Teaching

A breakpoint marks a line where the program pauses before that line runs. In IntelliJ IDEA you click the gutter next to the line number, then start the program with Debug instead of Run. While paused, the Variables view shows the current values, and the Frames view shows the call stack.

In the debugger, `ref #959` is a practice label: the same number means the same array.

| Control | What it does |
| --- | --- |
| Step Over | Runs the current line, including any method it calls, and pauses at the next line. If an enabled breakpoint inside a called method is reached first, it pauses there instead. |
| Step Into | Enters a method called on the current line. |
| Step Out | Finishes the current method and pauses back in its caller, unless an enabled breakpoint is reached first. |
| Resume | Lets the program continue until it reaches the next breakpoint. |

The practice debugger on the right imitates the IntelliJ IDEA controls with the same names; it is not the IDE, and it pauses only before whole statements.

To locate a bug, write down what each variable should hold at each step, then step through and compare. The first line after which a variable differs from your expectation is where it first takes a wrong value. From there, look at what that line reads to find the cause.

For `{4, 6, 10}`, a correct loop would make `sum` 4, then 10, then 20.

## Recap

- Set a breakpoint in the gutter and start with Debug, not Run; execution pauses before that line runs.
- Step Over runs a line, Step Into enters a call, Step Out returns to the caller, and Resume runs to the next breakpoint.
- Compare each variable with what it should hold; the first line after which it differs is where it first goes wrong, and what that line reads points to the cause.

The Quick reference keeps the controls handy.

## Cheat sheet

You follow a cooking video and the sauce turns out lumpy. Instead of watching the whole video again, you jump to the moment the flour goes in, pause, and play it one step at a time, looking at the pan after each step.

A breakpoint is that jump-and-pause; stepping is playing one step at a time.

The round markers sit in the left column of the listing, one per line. Tick the marker on line 16, the call to `total`, then press Debug once.

Another hint Hint 2 of 2 for Activity 2

At line 16, Step Into; inside `total`, Step Over until line 7. Note `sum` before `return` runs, then Step Out and see the top frame change back to `main`.

Pause on line 5, `sum += prices[i];`, the first time. Before stepping over it, note `i` and predict which price will be added.

Another hint Hint 2 of 2 for Activity 3

Step over line 5 once and read `sum`. Compare it with the first correct value, 4, and ask which line produced the difference.

Quick reference Close Cheat sheet Debugger controls ControlWhat it does BreakpointPause before this line runs DebugRun until the first breakpoint Step OverRun this line, then pause at the next one Step IntoEnter the method called on this line Step OutFinish this method, pause in the caller ResumeRun to the next breakpoint or the end The practice debugger on this page pauses only before whole statements. IntelliJ IDEA's debugger has more views, such as inline values and watches.

## Sources

Checked against these live sources on 2026-10-16; the practice debugger's pauses and values come from the page's practice interpreter.

- IntelliJ IDEA help: Debug code
- IntelliJ IDEA help: Breakpoints
- IntelliJ IDEA help: Start the debugger session
- IntelliJ IDEA help: Debug tool window
- IntelliJ IDEA help: Step through the program
- Visual Studio Code: Running and debugging Java

## Static interaction alternatives

### predict

Question: the program's main method runs int[] prices = {4, 6, 10}; then int t = total(prices); on line 16, then int due = withFee(t); then System.out.println(due);. It is paused before line 16 runs and you press Step Over. Where does it pause next? Options: line 17, int due = withFee(t);; line 3, the first line inside total; line 18, after withFee has also run; line 16 again. Answer: line 17. Step Over runs the whole call to total on line 16 and pauses on the next line of main.

### explore

Practice debugger on a 20-line program: total(int[] prices) sets int sum = 0;, loops for (int i = 1; i < prices.length; i++) with sum += prices[i]; on line 5, and returns sum on line 7; withFee(int amount) returns amount + 5; main sets prices to {4, 6, 10}, calls total on line 16 and withFee on line 17, and prints due on line 18. Each line has a breakpoint toggle; the controls are Debug, Step Over, Step Into, Step Out, Resume and Stop; panes show Frames, Variables in the top frame and Console output.

### mcq

Question: When execution first pauses on line 7, what is sum? Options: 20; 16; 0; 21.

### explore

Practice debugger on the same 20-line program as Activity 2, with a breakpoint already set on line 3, int sum = 0;. Each line has a breakpoint toggle; the controls are Debug, Step Over, Step Into, Step Out, Resume and Stop; panes show Frames, Variables in the top frame and Console output.

### mcq

Question: After which line does sum first hold a wrong value? Options: line 3, int sum = 0;; line 4, the for header; line 5, sum += prices[i];; line 17, int due = withFee(t);.
