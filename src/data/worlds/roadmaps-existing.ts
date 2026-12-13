import type { StageBlueprintInput } from "@/data/worlds/roadmap-factory";
import type { PlacementQuestion } from "@/types/worlds";

export const JAVA_ROADMAP_BLUEPRINTS: StageBlueprintInput[] = [
  {
    stage: "Beginner",
    stageIndex: 1,
    title: "Stage 1 • Java Core & OOP Foundations",
    description: "Master Java static types, OOP, interfaces, collections, exceptions, and streams.",
    bossName: "Emperor Bytecode Rex",
    milestoneBadge: "Java Beginner Sovereign",
    chapters: [
      { title: "Types, Control Flow, OOP & Streams", summary: "Static types, .equals(), overloading, encapsulation, interfaces, and Streams.", topics: ["Types", "Encapsulation", "Interfaces", "Streams"], chapterTestTitle: "Chapter 1 Test: Java Core" },
      { title: "Arrays, Strings & StringBuilder", summary: "Fixed arrays, String pool immutability, StringBuilder, and formatting.", topics: ["Arrays", "StringBuilder", "charAt", "Immutable Strings"], chapterTestTitle: "Chapter 2 Test" },
      { title: "Inheritance, Abstract Classes & Enums", summary: "Abstract templates, protected members, Enum fields, and sealed hierarchies.", topics: ["abstract", "Enum", "sealed", "super()"], chapterTestTitle: "Chapter 3 Test" },
      { title: "Collections: Set, Map & Queue", summary: "HashSet, TreeMap, ArrayDeque, Comparable, and equals/hashCode contract.", topics: ["HashSet", "TreeMap", "hashCode()", "Comparator"], chapterTestTitle: "Chapter 4 Test" },
      { title: "Records, Optional & File NIO", summary: "Java records, Optional safety, try-with-resources, and java.nio.file.", topics: ["record", "Optional", "try-with-resources", "Files"], chapterTestTitle: "Stage 1 Boss: Emperor Bytecode Rex" },
    ],
  },
  {
    stage: "Intermediate",
    stageIndex: 2,
    title: "Stage 2 • Generics, Streams & Spring",
    description: "Build modular Java backends with Generics, Functional Streams, JUnit 5, JDBC, and Spring Boot.",
    bossName: "Deadlock Titan",
    milestoneBadge: "Java Intermediate Vanguard",
    chapters: [
      { title: "Wildcard Generics & Method Refs", summary: "PECS, bounded generics, Predicate, Function, and :: references.", topics: ["<T extends>", "Predicate", "::", "Generics"], chapterTestTitle: "Chapter 6 Test" },
      { title: "Collectors, Date/Time & Grouping Streams", summary: "groupingBy, flatMap, Instant, LocalDate, and ZonedDateTime.", topics: ["groupingBy", "flatMap", "java.time"], chapterTestTitle: "Chapter 7 Test" },
      { title: "JUnit 5, Maven/Gradle & Logging", summary: "Parameterized tests, Mockito stubs, SLF4J, and build lifecycles.", topics: ["JUnit 5", "Maven", "Mockito"], chapterTestTitle: "Chapter 8 Test" },
      { title: "Concurrency & CompletableFuture", summary: "Thread pools, synchronized, volatile, and async composition.", topics: ["Executors", "CompletableFuture", "Locks"], chapterTestTitle: "Chapter 9 Test" },
      { title: "Spring Boot, JDBC & JPA Patterns", summary: "Dependency injection, @RestController, PreparedStatement, and N+1 prevention.", topics: ["Spring Boot", "DI", "JPA"], chapterTestTitle: "Stage 2 Boss: Deadlock Titan" },
    ],
  },
  {
    stage: "Advanced",
    stageIndex: 3,
    title: "Stage 3 • Virtual Threads & JVM Architecture",
    description: "Scale Java services with Project Loom virtual threads, JMM memory model, Kafka, and telemetry.",
    bossName: "JVM Grand Sovereign",
    milestoneBadge: "Java Advanced Grandmaster",
    chapters: [
      { title: "Virtual Threads (Project Loom)", summary: "Lightweight threads, structured concurrency, and avoiding carrier pinning.", topics: ["Virtual Threads", "StructuredTaskScope", "Pinning"], chapterTestTitle: "Chapter 11 Test" },
      { title: "Reactive & Event-Driven Kafka", summary: "Backpressure, Netty event loops, consumer groups, and idempotency.", topics: ["Netty", "Kafka", "Idempotency"], chapterTestTitle: "Chapter 12 Test" },
      { title: "Security, JWT & Filter Chains", summary: "Spring Security filter chains, BCrypt hashing, RBAC, and CORS.", topics: ["Spring Security", "JWT", "RBAC"], chapterTestTitle: "Chapter 13 Test" },
      { title: "JIT, Escape Analysis & JMM", summary: "Happens-before guarantees, VarHandle, JMH microbenchmarking, and GC.", topics: ["JMM", "JIT", "JMH"], chapterTestTitle: "Chapter 14 Test" },
      { title: "Enterprise Observability Capstone", summary: "Micrometer metrics, circuit breakers, JFR profiling, and resilience.", topics: ["Micrometer", "JFR", "Capstone"], chapterTestTitle: "Stage 3 Boss: JVM Grand Sovereign" },
    ],
  },
];

export const JAVA_PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: "java-place-1",
    targetStage: "Intermediate",
    prompt: "Why must two objects that are equal via `.equals()` return the same `.hashCode()`?",
    options: [
      "HashMap and HashSet rely on hashCode to locate the bucket before calling equals",
      "The JVM crashes if hashCode differs",
      "Only String objects need hashCode",
      "It enables automatic sorting",
    ],
    correctIndex: 0,
    explanation: "Violating the equals/hashCode contract breaks HashMap and HashSet lookups.",
  },
  {
    id: "java-place-2",
    targetStage: "Intermediate",
    prompt: "Which Java construct guarantees an `AutoCloseable` resource is closed even when an exception occurs?",
    options: ["try-with-resources", "finalize()", "static block", "volatile"],
    correctIndex: 0,
    explanation: "try-with-resources invokes `.close()` deterministically on scope exit.",
  },
  {
    id: "java-place-3",
    targetStage: "Advanced",
    prompt: "In the Java Memory Model, what does a `volatile` write-read pair establish?",
    options: [
      "A happens-before relationship ensuring visibility across threads",
      "Mutual exclusion locking like synchronized",
      "Atomic compound increment (`x++`)",
      "Stack-only allocation",
    ],
    correctIndex: 0,
    explanation: "Volatile guarantees visibility and ordering (`happens-before`), though not compound atomicity.",
  },
];

export const C_ROADMAP_BLUEPRINTS: StageBlueprintInput[] = [
  {
    stage: "Beginner",
    stageIndex: 1,
    title: "Stage 1 • C Syntax & Memory Foundations",
    description: "Master C types, arrays, pointers, strings, structs, malloc/free, bitwise ops, and recursion.",
    bossName: "Kernel Sovereign Segfault",
    milestoneBadge: "C Beginner Sovereign",
    chapters: [
      { title: "Types, Pointers, Structs & Heap", summary: "printf, loops, array bounds, pointers, char buffers, structs, malloc, bitwise, recursion.", topics: ["Pointers", "Arrays", "Structs", "malloc/free"], chapterTestTitle: "Chapter 1 Test: C Core" },
      { title: "Control Flow & Multi-File Headers", summary: "switch/case, header guards, static linkage, and prototypes.", topics: ["Headers", "static", "switch"], chapterTestTitle: "Chapter 2 Test" },
      { title: "Pointer Arithmetic & 2D Arrays", summary: "Pointer math, 2D memory layout, and const correctness.", topics: ["Pointer Math", "const *", "2D Arrays"], chapterTestTitle: "Chapter 3 Test" },
      { title: "Safe Strings & Memory Utilities", summary: "snprintf, memcpy, memmove, and bounds checking.", topics: ["snprintf", "memmove", "Bounds"], chapterTestTitle: "Chapter 4 Test" },
      { title: "File Streams & CLI Arguments", summary: "argc/argv, fopen/fread/fwrite, and error checking with errno.", topics: ["argc/argv", "FILE*", "errno"], chapterTestTitle: "Stage 1 Boss: Kernel Sovereign" },
    ],
  },
  {
    stage: "Intermediate",
    stageIndex: 2,
    title: "Stage 2 • Modular C & POSIX Systems",
    description: "Master function pointers, dynamic lists, sanitizers, file descriptors, processes, and pthreads.",
    bossName: "Syscall Sentinel",
    milestoneBadge: "C Intermediate Vanguard",
    chapters: [
      { title: "Preprocessor, Unions & Bitfields", summary: "#define pitfalls, inline functions, tagged unions, and endianness.", topics: ["Macros", "union", "Endianness"], chapterTestTitle: "Chapter 6 Test" },
      { title: "Function Pointers & Callbacks", summary: "Callback tables, qsort comparators, and dynamic linked structures.", topics: ["fn pointers", "qsort", "Linked Lists"], chapterTestTitle: "Chapter 7 Test" },
      { title: "Sanitizers & Build Systems", summary: "AddressSanitizer, UBSan, Valgrind, and Makefile dependency graphs.", topics: ["ASan", "Valgrind", "Make"], chapterTestTitle: "Chapter 8 Test" },
      { title: "POSIX I/O, Processes & Sockets", summary: "File descriptors, fork/exec, pipes, and non-blocking TCP sockets.", topics: ["fd", "fork/pipe", "Sockets"], chapterTestTitle: "Chapter 9 Test" },
      { title: "POSIX Threads & Mutexes", summary: "pthreads creation, mutexes, condition variables, and race prevention.", topics: ["pthreads", "mutex", "condvar"], chapterTestTitle: "Stage 2 Boss: Syscall Sentinel" },
    ],
  },
  {
    stage: "Advanced",
    stageIndex: 3,
    title: "Stage 3 • Allocators, Atomics & Kernel Internals",
    description: "Build custom arena allocators, epoll servers, C11 lock-free structures, and ABI tooling.",
    bossName: "BareMetal Grand Sovereign",
    milestoneBadge: "C Advanced Grandmaster",
    chapters: [
      { title: "Arena & Slab Allocators", summary: "Bump pointers, pool allocators, and cache-line Struct-of-Arrays.", topics: ["Arenas", "SoA", "Alignment"], chapterTestTitle: "Chapter 11 Test" },
      { title: "epoll Event Loops & Embedded C", summary: "I/O multiplexing, ring buffers, volatile MMIO, and ISR constraints.", topics: ["epoll", "Ring Buffers", "volatile"], chapterTestTitle: "Chapter 12 Test" },
      { title: "Undefined Behavior & Security", summary: "Strict aliasing, integer overflow guards, and memory hardening.", topics: ["UB Prevention", "Overflow", "Auditing"], chapterTestTitle: "Chapter 13 Test" },
      { title: "C11 Atomics, ELF & Virtual Memory", summary: "memory_order acquire/release, CAS, GOT/PLT, paging, and CoW.", topics: ["stdatomic", "ELF", "Paging"], chapterTestTitle: "Chapter 14 Test" },
      { title: "OS Subsystem Capstone", summary: "Lock-free SPSC ring buffers, epoch reclamation, and scheduler synthesis.", topics: ["Lock-Free", "RCU", "Capstone"], chapterTestTitle: "Stage 3 Boss: BareMetal Sovereign" },
    ],
  },
];

export const C_PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: "c-place-1",
    targetStage: "Intermediate",
    prompt: "Why does `sizeof(arr)` inside `void f(int arr[])` return pointer size instead of total array bytes?",
    options: [
      "Array parameters decay to `int *` when passed to functions",
      "C arrays lose their elements when passed to functions",
      "`sizeof` only works on structs",
      "The compiler aligns everything to 64 bytes",
    ],
    correctIndex: 0,
    explanation: "In C, array function parameters decay to pointers, so length must be passed separately.",
  },
  {
    id: "c-place-2",
    targetStage: "Intermediate",
    prompt: "Which tool detects heap use-after-free and buffer overflows at runtime during C testing?",
    options: ["AddressSanitizer (-fsanitize=address)", "printf debugging only", "-O3 optimization", "strip"],
    correctIndex: 0,
    explanation: "AddressSanitizer catches out-of-bounds accesses and memory leaks immediately.",
  },
  {
    id: "c-place-3",
    targetStage: "Advanced",
    prompt: "What problem does `memmove` solve that `memcpy` leaves as undefined behavior?",
    options: [
      "Copying between overlapping source and destination buffers",
      "Allocating heap memory automatically",
      "Converting UTF-8 to ASCII",
      "Zero-initializing structs",
    ],
    correctIndex: 0,
    explanation: "`memmove` safely handles overlapping memory regions; `memcpy` assumes non-overlapping buffers.",
  },
];

export const WEB_ROADMAP_BLUEPRINTS: StageBlueprintInput[] = [
  {
    stage: "Beginner",
    stageIndex: 1,
    title: "Stage 1 • Web Frontend Core",
    description: "Master semantic HTML, CSS Box Model, Flexbox/Grid, JavaScript, DOM, Fetch, React, and A11y.",
    bossName: "Archon DOMinator",
    milestoneBadge: "Web Beginner Sovereign",
    chapters: [
      { title: "HTML, CSS, JS, DOM & React Basics", summary: "Semantic markup, Flexbox/Grid, ES6+, safe DOM, Fetch, state, and A11y.", topics: ["HTML/CSS", "Flex/Grid", "Async Fetch", "Accessibility"], chapterTestTitle: "Chapter 1 Test: Web Core" },
      { title: "Responsive Typography & Modern CSS", summary: "clamp(), CSS custom properties, media & container queries.", topics: ["CSS Vars", "clamp()", "Container Queries"], chapterTestTitle: "Chapter 2 Test" },
      { title: "Forms, Validation & Browser Storage", summary: "FormData, constraint validation, cookies vs localStorage.", topics: ["Forms", "Validation", "Storage"], chapterTestTitle: "Chapter 3 Test" },
      { title: "Modern JS Modules & Error Handling", summary: "ESM import/export, destructuring, AbortController, and promises.", topics: ["ESM", "AbortController", "Promises"], chapterTestTitle: "Chapter 4 Test" },
      { title: "Component Patterns & Tailwind CSS", summary: "Reusable components, design tokens, and mobile-first styling.", topics: ["Components", "Tailwind", "Responsive"], chapterTestTitle: "Stage 1 Boss: Archon DOMinator" },
    ],
  },
  {
    stage: "Intermediate",
    stageIndex: 2,
    title: "Stage 2 • TypeScript, React & Full-Stack Next.js",
    description: "Build type-safe React & Next.js apps with custom hooks, Server Actions, Auth, and Postgres.",
    bossName: "Boundary Sentinel",
    milestoneBadge: "Web Intermediate Vanguard",
    chapters: [
      { title: "TypeScript & React Hooks", summary: "Generics, discriminated unions, useEffect cleanup, and stale closure safety.", topics: ["Strict TS", "Hooks", "Generics"], chapterTestTitle: "Chapter 6 Test" },
      { title: "Client Routing, Motion & Testing", summary: "URL state, optimistic UI, accessible dialogs, Vitest & Playwright.", topics: ["SearchParams", "Vitest", "Playwright"], chapterTestTitle: "Chapter 7 Test" },
      { title: "RSC Boundaries & Server Actions", summary: "Server vs Client Components, streaming Suspense, and CSRF-safe actions.", topics: ["RSC", "Server Actions", "Streaming"], chapterTestTitle: "Chapter 8 Test" },
      { title: "Auth, Cookies & Row Level Security", summary: "HTTP-only SSR auth, PKCE OAuth, proxy guards, and Postgres RLS.", topics: ["SSR Auth", "PKCE", "RLS"], chapterTestTitle: "Chapter 9 Test" },
      { title: "Caching & Revalidation", summary: "Cache Components, use cache, revalidatePath, and cache tags.", topics: ["use cache", "cacheTag", "PPR"], chapterTestTitle: "Stage 2 Boss: Boundary Sentinel" },
    ],
  },
  {
    stage: "Advanced",
    stageIndex: 3,
    title: "Stage 3 • Performance, Security & Web Architecture",
    description: "Optimize Core Web Vitals, CSP, browser compositing, offline-first PWAs, and design systems.",
    bossName: "Browser Engine Sovereign",
    milestoneBadge: "Web Advanced Grandmaster",
    chapters: [
      { title: "Core Web Vitals (LCP, INP, CLS)", summary: "Image/font optimization, avoiding layout shift, and main-thread scheduling.", topics: ["LCP", "INP", "CLS"], chapterTestTitle: "Chapter 11 Test" },
      { title: "Web Security Hardening", summary: "CSP headers, XSS/CSRF prevention, SSRF guards, and rate limiting.", topics: ["CSP", "XSS/CSRF", "Rate Limit"], chapterTestTitle: "Chapter 12 Test" },
      { title: "Realtime, Edge & Observability", summary: "WebSockets, CDN SWR caching, telemetry, and error boundaries.", topics: ["Realtime", "CDN", "Telemetry"], chapterTestTitle: "Chapter 13 Test" },
      { title: "Browser Pipeline & Design Systems", summary: "DOM/CSSOM, GPU compositing, headless primitives, and ARIA.", topics: ["Compositing", "Headless UI", "WCAG"], chapterTestTitle: "Chapter 14 Test" },
      { title: "Offline-First & Global Web Capstone", summary: "Service Workers, IndexedDB, i18n RTL, and resilient scale.", topics: ["PWA", "IndexedDB", "Capstone"], chapterTestTitle: "Stage 3 Boss: Browser Sovereign" },
    ],
  },
];

export const WEB_PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: "web-place-1",
    targetStage: "Intermediate",
    prompt: "In Next.js App Router, why must secret database credentials never be read inside `'use client'` files?",
    options: [
      "Client modules are bundled and shipped to the user's browser",
      "Client files cannot import TypeScript types",
      "Browsers reject async functions",
      "Tailwind CSS strips environment variables",
    ],
    correctIndex: 0,
    explanation: "Anything imported into a Client Component is exposed in client JavaScript bundles.",
  },
  {
    id: "web-place-2",
    targetStage: "Advanced",
    prompt: "Which metric specifically measures visual layout stability during page load?",
    options: ["Cumulative Layout Shift (CLS)", "Time to First Byte (TTFB)", "DNS Lookup Time", "Bundle Gzip Size"],
    correctIndex: 0,
    explanation: "CLS tracks unexpected layout jumps caused by unsized images, fonts, or injected banners.",
  },
  {
    id: "web-place-3",
    targetStage: "Advanced",
    prompt: "Which CSS properties can animate cleanly on the GPU compositor thread without triggering layout reflow?",
    options: ["transform and opacity", "width and height", "top and left", "margin and padding"],
    correctIndex: 0,
    explanation: "`transform` and `opacity` skip layout and paint, running on the compositor thread.",
  },
];

export const DSA_ROADMAP_BLUEPRINTS: StageBlueprintInput[] = [
  {
    stage: "Beginner",
    stageIndex: 1,
    title: "Stage 1 • Algorithmic Foundations",
    description: "Master Big-O, Two Pointers, Hash Maps, Stacks, Binary Search, Sliding Window, Trees & Sorting.",
    bossName: "Exponential Sovereign",
    milestoneBadge: "DSA Beginner Sovereign",
    chapters: [
      { title: "Core Patterns & Algorithmic Toolkit", summary: "Big-O, Two Pointers, Hash Sets, Stacks, Binary Search, Sliding Window, Lists, Trees, BFS & DP.", topics: ["Big-O", "Two Pointers", "Binary Search", "BFS & DP"], chapterTestTitle: "Chapter 1 Test: DSA Core" },
      { title: "Arrays & Prefix Sums", summary: "Prefix/suffix arrays, Kadane's max subarray, and in-place partitioning.", topics: ["Prefix Sums", "Kadane", "In-Place"], chapterTestTitle: "Chapter 2 Test" },
      { title: "Sorting & Custom Comparators", summary: "Merge sort, quick sort partition, counting sort, and interval merging.", topics: ["Merge Sort", "Intervals", "O(n log n)"], chapterTestTitle: "Chapter 3 Test" },
      { title: "Recursion & Backtracking Intro", summary: "Subsets, permutations, combination sums, and pruning.", topics: ["Backtracking", "Subsets", "Pruning"], chapterTestTitle: "Chapter 4 Test" },
      { title: "Hashing & Frequency Patterns", summary: "Anagrams, subarray sum equals k, and LRU cache intuition.", topics: ["Hash Maps", "Prefix + Map", "LRU"], chapterTestTitle: "Stage 1 Boss: Exponential Sovereign" },
    ],
  },
  {
    stage: "Intermediate",
    stageIndex: 2,
    title: "Stage 2 • Trees, Heaps & Graph Algorithms",
    description: "Conquer monotonic stacks, heaps, BSTs, tries, topological sort, Union-Find, and shortest paths.",
    bossName: "Dijkstra Sentinel",
    milestoneBadge: "DSA Intermediate Vanguard",
    chapters: [
      { title: "Monotonic Stack & Answer Binary Search", summary: "Next greater element, sliding max, and monotonic predicate search.", topics: ["Monotonic Stack", "Search Space", "O(n)"], chapterTestTitle: "Chapter 6 Test" },
      { title: "Heaps, Priority Queues & BSTs", summary: "Top-K, merge K sorted lists, two-heap median, BST validation, and LCA.", topics: ["Min-Heap", "BST", "LCA"], chapterTestTitle: "Chapter 7 Test" },
      { title: "Tries & Topological Sort", summary: "Prefix trees, Rabin-Karp, Kahn's BFS algorithm, and DAG cycles.", topics: ["Trie", "Kahn's Algo", "DAG"], chapterTestTitle: "Chapter 8 Test" },
      { title: "Union-Find & Shortest Paths", summary: "Path compression, Kruskal MST, Dijkstra, and Bellman-Ford.", topics: ["Union-Find", "Dijkstra", "MST"], chapterTestTitle: "Chapter 9 Test" },
      { title: "Greedy Choice & Grid BFS", summary: "Activity selection, intervals, multi-source BFS, and state-space search.", topics: ["Greedy", "Multi-Source BFS", "Grids"], chapterTestTitle: "Stage 2 Boss: Dijkstra Sentinel" },
    ],
  },
  {
    stage: "Advanced",
    stageIndex: 3,
    title: "Stage 3 • Dynamic Programming & Range Structures",
    description: "Master 1D/2D DP, knapsack, bitmask DP, Segment Trees, Fenwick Trees, KMP, and Network Flow.",
    bossName: "SegmentTree Grand Sovereign",
    milestoneBadge: "DSA Advanced Grandmaster",
    chapters: [
      { title: "0/1 & Unbounded Knapsack DP", summary: "Subset sum, coin change, and 1D space optimization.", topics: ["Knapsack", "Coin Change", "1D DP"], chapterTestTitle: "Chapter 11 Test" },
      { title: "2D Grid, String & LIS DP", summary: "LCS, Edit Distance, O(n log n) LIS, and state-machine transitions.", topics: ["LCS", "Edit Distance", "LIS"], chapterTestTitle: "Chapter 12 Test" },
      { title: "Tree & Bitmask DP", summary: "Tree DP traversals, TSP bitmasks, and subset dynamic programming.", topics: ["Tree DP", "Bitmask DP", "Subsets"], chapterTestTitle: "Chapter 13 Test" },
      { title: "Segment Trees, Fenwick & KMP", summary: "Lazy propagation, BIT prefix sums, sparse tables, and KMP pattern matching.", topics: ["Segment Tree", "Fenwick BIT", "KMP"], chapterTestTitle: "Chapter 14 Test" },
      { title: "Tarjan SCC, Max Flow & Capstone", summary: "Bridges, articulation points, Dinic max flow, and hybrid synthesis.", topics: ["Tarjan SCC", "Max Flow", "Capstone"], chapterTestTitle: "Stage 3 Boss: SegmentTree Sovereign" },
    ],
  },
];

export const DSA_PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: "dsa-place-1",
    targetStage: "Intermediate",
    prompt: "Which structure is used by Kahn's algorithm to produce a topological ordering of a DAG?",
    options: [
      "A queue of vertices with in-degree 0",
      "A max-heap of edge weights",
      "A stack of longest paths",
      "A binary search tree",
    ],
    correctIndex: 0,
    explanation: "Kahn's algorithm repeatedly dequeues 0-in-degree nodes and decrements neighbor in-degrees.",
  },
  {
    id: "dsa-place-2",
    targetStage: "Advanced",
    prompt: "In 0/1 Knapsack compressed to a 1D `dp[w]` array, in what order must capacity `w` be iterated?",
    options: [
      "Descending from `W` down to `weight` so each item is used at most once",
      "Ascending from `weight` up to `W`",
      "Random order",
      "Only even capacities",
    ],
    correctIndex: 0,
    explanation: "Iterating `w` downward ensures `dp[w - weight]` reflects the previous item row.",
  },
  {
    id: "dsa-place-3",
    targetStage: "Advanced",
    prompt: "What time complexity does a Segment Tree with lazy propagation achieve for both range updates and range queries?",
    options: ["O(log n)", "O(n)", "O(1)", "O(n log n)"],
    correctIndex: 0,
    explanation: "Lazy propagation defers child updates until needed, keeping both operations O(log n).",
  },
];
