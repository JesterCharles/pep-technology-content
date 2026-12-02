// Build-only data for big-o-basics: guess and choice options, the Activity 4 editor (answer-sensitive), source titles.
export default {
  guessOptions: [
    { value: "1", html: "About 1 second" },
    { value: "2", html: "About 2 seconds" },
    { value: "4", html: "About 4 seconds" },
    { value: "20", html: "About 20 seconds" },
  ],
  choices: {
    2: [
      { value: "hm", html: "<code>stock.get(code)</code>" },
      { value: "idx", html: "<code>names.indexOf(code)</code>" },
      { value: "alget", html: "<code>names.get(0)</code>" },
      { value: "none", html: "None: all three are constant time" },
    ],
    3: [
      { value: "c", html: "O(1)" },
      { value: "n", html: "O(n)" },
      { value: "nlog", html: "O(n log n)" },
      { value: "n2", html: "O(n²)" },
    ],
  },
  editors: {
    4: {
      file: "Repeats.java",
      legend: "Rewrite hasRepeat in Repeats.java",
      ported: true,
      answerSensitive: { language: "java", targets: "hasRepeat" },
      scope: "Run runs the method <code>hasRepeat</code> offline on the six lists, then counts its work at 1,000 and 2,000 values. It reads loops over <code>nums</code>, <code>if</code> and <code>else</code>, <code>return</code>, one set or list, and <code>add</code>, <code>contains</code> or <code>size</code>.",
      starter: [
        "static boolean hasRepeat(List<Integer> nums) {",
        "    // TODO: keep the values seen so far in a set,",
        "    //   so each \"seen before?\" check takes the",
        "    //   same time however many it holds",
        "    // TODO: loop once over nums, and return true",
        "    //   at the first value already seen",
        "    return false;",
        "}",
      ],
      alt: "Practice editor for one method. Starter, Repeats.java: static boolean hasRepeat(List<Integer> nums) returns false, under two TODOs: keep the values seen so far in a set, so each \"seen before?\" check takes the same time however many it holds; then loop once over nums and return true at the first value already seen. Run checks the six lists in the task and counts the work at 1,000 and 2,000 values; the goal is right answers for every list and work that doubles when nums doubles.",
      nojsTask: "rewrite <code>hasRepeat</code> in <code>Repeats.java</code> so it finds a repeated value in one pass over <code>nums</code>, using a set with constant-time lookups.",
      nojsCompare: "it should return <code>true</code> for <code>[3, 1, 4, 1]</code>, <code>[5, 5]</code> and <code>[6, 2, 9, 4, 2]</code>, and <code>false</code> for <code>[2, 7, 1, 8]</code>, <code>[9]</code> and <code>[]</code>; and doubling the number of values should double its work, not multiply it by 4.",
    },
  },
  sourceTitles: {
    "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/ArrayList.html": "ArrayList, Java SE 25 API",
    "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/LinkedList.html": "LinkedList, Java SE 25 API",
    "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/HashMap.html": "HashMap, Java SE 25 API",
    "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/HashSet.html": "HashSet, Java SE 25 API",
    "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/TreeMap.html": "TreeMap, Java SE 25 API",
    "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/ArrayDeque.html": "ArrayDeque, Java SE 25 API",
    "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/List.html": "List, Java SE 25 API",
    "https://dev.java/learn/api/collections-and-streams/collections-framework/arraylist-vs-linkedlist/": "Dev.java, Collections Framework tutorial: choosing between ArrayList and LinkedList",
  },
};
