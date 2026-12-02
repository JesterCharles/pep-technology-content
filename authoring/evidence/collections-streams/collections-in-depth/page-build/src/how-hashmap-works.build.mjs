// Build-only data for how-hashmap-works: guess and choice options, the Activity 4 editor
// (ported, answer-sensitive), source titles.
export default {
  guessOptions: [
    { value: "r12", html: "<code>1 2</code>" },
    { value: "r21", html: "<code>2 1</code>" },
    { value: "r22", html: "<code>2 2</code>" },
    { value: "ex", html: "An exception for the collision" },
  ],
  choices: {
    2: [
      { value: "lena", html: "<code>\"lena\"</code>" },
      { value: "nul", html: "<code>null</code>" },
      { value: "ex", html: "It throws an exception" },
      { value: "key", html: "<code>Seat[row=B, num=4]</code>" },
    ],
    3: [
      { value: "e24", html: "The 24th" },
      { value: "e25", html: "The 25th" },
      { value: "e32", html: "The 32nd" },
      { value: "e33", html: "The 33rd" },
    ],
  },
  editors: {
    4: {
      file: "Visits.java",
      legend: "Write the body of add in Visits.java",
      ported: true,
      answerSensitive: { language: "java", targets: "add" },
      scope: "Run runs only the method <code>add</code> offline on the six visits, then prints the three maps. It reads <code>put</code>, <code>getOrDefault</code>, <code>merge</code>, <code>computeIfAbsent</code> and <code>get(…).add</code>.",
      starter: [
        "static void add(Visit v) {",
        "    // TODO: count one more visit for v.name(),",
        "    //   using getOrDefault",
        "    // TODO: add v.minutes() to v.name()'s",
        "    //   total, using merge",
        "    // TODO: append v.minutes() to v.name()'s",
        "    //   list, using computeIfAbsent",
        "}",
      ],
      alt: "Practice editor for one method. Starter, Visits.java: static void add(Visit v) with three TODOs: count one more visit for v.name() using getOrDefault; add v.minutes() to v.name()'s total using merge; append v.minutes() to v.name()'s list using computeIfAbsent. Run replays the six visits (ana 30, ben 15, ana 45, cy 20, ben 25, ana 10) and prints count, total and times; the targets are count ana 3, ben 2, cy 1; total ana 85, ben 40, cy 20; times ana [30, 45, 10], ben [15, 25], cy [20].",
      nojsTask: "write the body of <code>add</code> in <code>Visits.java</code>: one line per map, using <code>getOrDefault</code> for <code>count</code>, <code>merge</code> for <code>total</code> and <code>computeIfAbsent</code> for <code>times</code>.",
      nojsCompare: "after the six visits, <code>count</code> holds ana 3, ben 2, cy 1; <code>total</code> holds ana 85, ben 40, cy 20; and <code>times</code> holds ana [30, 45, 10], ben [15, 25], cy [20].",
    },
  },
  sourceTitles: {
    "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/HashMap.html": "HashMap, Java SE 25 API",
    "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Map.html": "Map, Java SE 25 API",
    "https://dev.java/learn/api/collections-and-streams/collections-framework/choosing-keys/": "Dev.java, Collections Framework tutorial: choosing keys",
    "https://dev.java/learn/api/collections-and-streams/collections-framework/working-with-keys-and-values/": "Dev.java, Collections Framework tutorial: working with keys and values",
    "https://dev.java/learn/api/collections-and-streams/collections-framework/maps-and-lambdas/": "Dev.java, Collections Framework tutorial: maps and lambdas",
    "https://github.com/openjdk/jdk25u/blob/49411542a96435cd403500592fbb586395fbaed5/src/java.base/share/classes/java/util/HashMap.java": "OpenJDK 25u source: HashMap.java",
  },
};
