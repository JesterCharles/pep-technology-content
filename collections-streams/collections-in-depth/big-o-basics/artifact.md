# Big-O basics

## Objectives

- Classify common collection calls (ArrayList.get, ArrayList.contains, HashMap.get, TreeMap.get) as constant, logarithmic or linear time, using the costs the Java API documentation states
- Predict how the running time of constant, linear, n log n or quadratic code grows when the input doubles
- Rewrite a nested-loop lookup as a hash lookup, and say its growth before and after

## Teaching

Before you can spot slow code, you need to know which calls are cheap. Big-O ignores fixed costs and asks how the work grows as the number of elements, n, grows. The Java API documentation states these:

| Call | Stated cost | Why |
| --- | --- | --- |
| `ArrayList.get(i)` | Constant, O(1) | The index points at one slot |
| `ArrayList.contains(x)` | Linear, O(n) | It checks elements one by one |
| `HashMap.get(k)`, `HashSet.contains(x)` | Constant, O(1), when hash codes spread well | The hash code picks one bucket |
| `TreeMap.get(k)` | Logarithmic, O(log n), guaranteed | Each step down the sorted tree halves the search |

`LinkedList.get(i)` walks from the nearer end. The documentation describes that walk; O(n) follows from it, so it is derived rather than stated.

The quickest way to tell growth classes apart is to double the input and see what the time does.

| Class | Typical code | When n doubles, the time |
| --- | --- | --- |
| O(1) | One `get` by index | Stays the same |
| O(log n) | One `TreeMap.get` | Grows by one step |
| O(n) | One loop over the list | Doubles |
| O(n log n) | Sorting the list | A little more than doubles |
| O(n²) | A loop inside a loop over the list | Multiplies by 4 |

Measured times are only a hint: small inputs, warm-up and the machine all add noise. Look at the pattern across several sizes, not one number.

Rewriting a loop inside a loop as one pass is one of the most common speed fixes in code review. This is the nested version, which compares every pair:

```
static boolean hasRepeatSlow(List<Integer> nums) {
    for (int i = 0; i < nums.size(); i++)
        for (int j = i + 1; j < nums.size(); j++)
            if (nums.get(i).equals(nums.get(j)))
                return true;
    return false;
}
```

A hidden loop counts too: `contains` on a list checks its elements one by one. A new user picking a name shows the fix:

| Way | Growth |
| --- | --- |
| `takenList.contains(name)` for each new name | O(n × m): each call scans the list |
| Build `new HashSet<>(takenList)` once, then `contains` | O(n + m): one copy, then constant-time lookups |

The hash version is expected O(1) per lookup, assuming the hash codes spread well.

## Recap

- State the documented costs: `ArrayList.get` O(1), `ArrayList.contains` O(n), `HashMap.get` O(1) when hash codes spread well, `TreeMap.get` O(log n).
- Predict doubling: O(1) stays, O(log n) adds a step, O(n) doubles, O(n log n) a little more, O(n²) multiplies by 4.
- Spot a hidden loop such as `list.contains` inside a loop, and replace it with one pass and a hash lookup.

The Quick reference keeps these costs handy.

## Cheat sheet

The Why column of the table on the left. Logarithmic work cuts what is left to search in half at each step. Which row says that?

The last column of the table on the left. Divide each time by the one before it, then find the row with that factor.

Inside `hasRepeat`, where the starter returns straight away. Keep a collection of the values visited so far, then make one decision for each value in `nums`.

Another hint Hint 2 of 2 for Activity 4

The call that both tests and records the current value. Choose the collection whose lookup stays expected constant time; stop when recording a value says it was already there.

Quick reference Close Cheat sheet Growth classes and the calls that have them, with generic examples Command or syntaxWhat it doesExample `list.get(i)`O(1) on an `ArrayList`: one slot`prices.get(3)` `list.contains(x)`O(n): scans the elements`names.contains("ana")` `map.get(k)`, `set.contains(x)`O(1) on hash classes, when hash codes spread well`stock.get("fig")` `treeMap.get(k)`O(log n), guaranteed`index.get(42)` `list.sort(null)`O(n log n)`names.sort(null)` `new HashSet<>(c)`O(n) to build once; then O(1) lookups`new HashSet<>(names)` A loop inside a loopO(n²): every pairTwo `for` loops over one list The practice editor on this page runs one method, `hasRepeat`, on the six listed lists and counts its work at 1,000 and 2,000 values.

## Sources

Checked against these live sources on 2026-12-02, for Java SE 25. O(n) for `LinkedList.get(i)` and the doubling behaviour of each class follow from the definitions; they are derived, not stated. The timings on this page are illustrative numbers, not measurements.

- ArrayList, Java SE 25 API
- LinkedList, Java SE 25 API
- HashMap, Java SE 25 API
- HashSet, Java SE 25 API
- TreeMap, Java SE 25 API
- ArrayDeque, Java SE 25 API
- Dev.java, Collections Framework tutorial: choosing between ArrayList and LinkedList

## Static interaction alternatives

### predict

Question: a method compares every ID with every other ID, using two nested loops, and takes about 1 second on 10,000 IDs; about how long on 20,000? Options: about 1 second; about 2 seconds; about 4 seconds; about 20 seconds. Answer: about 4 seconds. Comparing every pair is quadratic, so doubling n multiplies the work by 4.

### mcq

Question: which call does the Java documentation guarantee runs in O(log n)? Options: ArrayList.get(i); ArrayList.contains(x); HashMap.get(k); TreeMap.get(k). Answer: TreeMap.get(k), guaranteed log(n). ArrayList.get(i) is constant time; ArrayList.contains(x) is linear; HashMap.get is constant time when hash codes spread well.

### mcq

Question: a method takes 5 ms on 1,000 values, 20 ms on 2,000 and 80 ms on 4,000; which growth class matches? Options: O(1); O(n); O(n log n); O(n²). Answer: O(n²): each doubling multiplies the time by 4. O(1) would stay flat, O(n) would double, and O(n log n) would grow a little more than 2 times.

### explore

Practice editor for one method. Starter, Repeats.java: static boolean hasRepeat(List<Integer> nums) returns false, under two TODOs: declare a collection for the values seen so far whose lookup does not slow down as nums grows, then loop once over nums and return true at the first value already seen. Run checks the six lists in the task and counts the work at 1,000 and 2,000 values; the goal is right answers for every list and work that doubles when nums doubles.
