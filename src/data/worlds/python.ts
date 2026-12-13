import { PYTHON_CHAPTER_1_LEVELS } from "@/data/worlds/python-chapters/chapter1";
import { PYTHON_CHAPTER_2_LEVELS } from "@/data/worlds/python-chapters/chapter2";
import { PYTHON_CHAPTER_3_LEVELS } from "@/data/worlds/python-chapters/chapter3";
import { PYTHON_CHAPTER_4_LEVELS } from "@/data/worlds/python-chapters/chapter4";
import { PYTHON_CHAPTER_5_LEVELS } from "@/data/worlds/python-chapters/chapter5";
import {
  buildStagesFromBlueprints,
  enrichPlayableLevels,
  type StageBlueprintInput,
} from "@/data/worlds/roadmap-factory";
import type { PlacementQuestion, WorldDefinition } from "@/types/worlds";

const PYTHON_PLAYABLE_LEVELS = enrichPlayableLevels([
  ...PYTHON_CHAPTER_1_LEVELS,
  ...PYTHON_CHAPTER_2_LEVELS,
  ...PYTHON_CHAPTER_3_LEVELS,
  ...PYTHON_CHAPTER_4_LEVELS,
  ...PYTHON_CHAPTER_5_LEVELS,
]);

const PYTHON_ROADMAP_BLUEPRINTS: StageBlueprintInput[] = [
  {
    stage: "Beginner",
    stageIndex: 1,
    title: "Stage 1 • Python Foundations",
    description:
      "Master variables, conditionals, loops, strings, core collections, and clean functions across 50 playable levels.",
    bossName: "Serpent Sovereign Vyperion",
    milestoneBadge: "Python Beginner Sovereign",
    chapters: [
      {
        title: "Foundations, Flow & Core OOP",
        summary: "Variables, f-strings, conditionals, loops, dicts, functions, and basic classes.",
        topics: ["Variables", "Conditionals", "Loops", "Dicts & OOP"],
        chapterTestTitle: "Chapter 1 Test: Python Core",
      },
      {
        title: "Numbers, Math & String Processing",
        summary: "Floor division, precedence, slicing, cleaning, splitting, and formatting.",
        topics: ["// & **", "Slicing", ".split/.join", ".isdigit"],
        chapterTestTitle: "Chapter 2 Test: Text Arena",
      },
      {
        title: "Control Flow Mastery & Loops",
        summary: "Truthiness, short-circuiting, ternary, enumerate, zip, 2D grids, and any/all.",
        topics: ["Truthiness", "enumerate/zip", "2D Grids", "any/all"],
        chapterTestTitle: "Chapter 3 Test: Flow Engine",
      },
      {
        title: "Core Collections Deep Dive",
        summary: "Sorting, tuple unpacking, set algebra, nested dicts, grouping, and O(1) lookups.",
        topics: ["sorted()", "Unpacking", "Sets", "Grouping"],
        chapterTestTitle: "Chapter 4 Test: Collections",
      },
      {
        title: "Functions, Modules & Beginner Capstone",
        summary: "*args/**kwargs, type hints, LEGB scope, math/json, debugging, and guard clauses.",
        topics: ["*args/**kwargs", "Type Hints", "LEGB", "Guard Clauses"],
        chapterTestTitle: "Stage 1 Boss: Vyperion",
      },
    ],
  },
  {
    stage: "Intermediate",
    stageIndex: 2,
    title: "Stage 2 • Pythonic Engineering & OOP",
    description:
      "Master File I/O, comprehensions, dataclasses, OOP contracts, decorators, regex, REST APIs, and pytest.",
    bossName: "Decorator Chimera",
    milestoneBadge: "Python Intermediate Vanguard",
    chapters: [
      {
        title: "File I/O, Pathlib & Comprehensions",
        summary: "Context managers (`with open`), pathlib.Path, CSV/JSON, and generator expressions.",
        topics: ["with open()", "pathlib", "Generators", "itertools"],
        chapterTestTitle: "Chapter 6 Test: Files & Iterators",
      },
      {
        title: "Dataclasses, Enums & Advanced OOP",
        summary: "Inheritance, super(), @dataclass, @property, dunder methods, and ABC interfaces.",
        topics: ["@dataclass", "ABC", "@property", "Dunder methods"],
        chapterTestTitle: "Chapter 7 Test: OOP Contracts",
      },
      {
        title: "Closures, Decorators & Regex",
        summary: "functools.wraps, lru_cache, re.compile groups, and log parsing pipelines.",
        topics: ["Closures", "@wraps", "@lru_cache", "Regex"],
        chapterTestTitle: "Chapter 8 Test: Metafunctions",
      },
      {
        title: "HTTP Clients, SQLite & Packaging",
        summary: "REST status handling, sqlite3 parameterized queries, logging, and CLI args.",
        topics: ["HTTP APIs", "sqlite3", "logging", "argparse"],
        chapterTestTitle: "Chapter 9 Test: Data Pipelines",
      },
      {
        title: "Unit Testing with pytest & Typing",
        summary: "Fixtures, parametrize, mocking I/O, Generics, Protocols, and validation.",
        topics: ["pytest", "Fixtures", "Protocol", "Validation"],
        chapterTestTitle: "Stage 2 Boss: Decorator Chimera",
      },
    ],
  },
  {
    stage: "Advanced",
    stageIndex: 3,
    title: "Stage 3 • Concurrency, Internals & Architecture",
    description:
      "Build scalable async services with asyncio, profiling, descriptors, metaclasses, and production hardening.",
    bossName: "CPython Sovereign",
    milestoneBadge: "Python Advanced Grandmaster",
    chapters: [
      {
        title: "Asyncio & Concurrent TaskGroups",
        summary: "Coroutines, asyncio.gather, TaskGroup, semaphores, threads vs multiprocessing.",
        topics: ["async/await", "TaskGroup", "GIL", "Multiprocessing"],
        chapterTestTitle: "Chapter 11 Test: Async Concurrency",
      },
      {
        title: "FastAPI & Service Architecture",
        summary: "Dependency injection, async routers, middleware, and background queues.",
        topics: ["FastAPI", "DI", "Middleware", "Caching"],
        chapterTestTitle: "Chapter 12 Test: Service Layer",
      },
      {
        title: "Descriptors & Metaclasses",
        summary: "__get__/__set__, MRO, type(), __init_subclass__, and plugin registries.",
        topics: ["Descriptors", "MRO", "Metaclasses", "__slots__"],
        chapterTestTitle: "Chapter 13 Test: Object Model",
      },
      {
        title: "CPython Bytecode, AST & Profiling",
        summary: "dis.dis, ast.NodeVisitor, GC cycles, cProfile, and tracemalloc optimization.",
        topics: ["dis", "ast", "cProfile", "tracemalloc"],
        chapterTestTitle: "Chapter 14 Test: Runtime Internals",
      },
      {
        title: "Security Hardening & Production Capstone",
        summary: "Eliminating eval/pickle risks, secrets, observability, and resilient workers.",
        topics: ["hmac", "secrets", "Observability", "Capstone"],
        chapterTestTitle: "Stage 3 Boss: CPython Sovereign",
      },
    ],
  },
];

export const PYTHON_PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: "py-place-1",
    targetStage: "Intermediate",
    prompt: "Why should a Python function never use `def f(items=[]):`?",
    options: [
      "The default list is created once and shared across all calls",
      "Lists cannot be passed as default values",
      "It raises SyntaxError in Python 3",
      "It turns the list into a tuple",
    ],
    correctIndex: 0,
    explanation: "Mutable defaults persist mutations across calls; use `None` instead.",
  },
  {
    id: "py-place-2",
    targetStage: "Intermediate",
    prompt: "What does `@functools.wraps(fn)` preserve inside a Python decorator?",
    options: [
      "The wrapped function's `__name__`, `__doc__`, and metadata",
      "Global variable bindings",
      "Thread safety across processes",
      "Automatic async event loops",
    ],
    correctIndex: 0,
    explanation: "`@wraps(fn)` copies metadata onto the wrapper function.",
  },
  {
    id: "py-place-3",
    targetStage: "Advanced",
    prompt: "In Python's descriptor protocol, what distinguishes a data descriptor from a non-data descriptor?",
    options: [
      "A data descriptor defines `__set__` or `__delete__` in addition to `__get__`",
      "A non-data descriptor runs only inside async functions",
      "A data descriptor must inherit from `dict`",
      "Non-data descriptors take precedence over instance `__dict__`",
    ],
    correctIndex: 0,
    explanation: "Data descriptors implement `__set__` or `__delete__` and take priority over instance `__dict__`.",
  },
];

export const PYTHON_WORLD: WorldDefinition = {
  slug: "python",
  name: "Python",
  category: "Programming",
  realmTag: "Realm 01 • Serpent Spire",
  shortDescription:
    "Unified 3-stage Python mastery (Beginner, Intermediate, Advanced — 150 levels) with 50 playable Beginner levels covering foundations to clean architecture.",
  difficulty: "Beginner",
  supportedStages: ["Beginner", "Intermediate", "Advanced"],
  totalLevels: 150,
  playableLevelsCount: PYTHON_PLAYABLE_LEVELS.length,
  accent: "cyan",
  minXpToUnlock: 0,
  stages: buildStagesFromBlueprints(
    PYTHON_ROADMAP_BLUEPRINTS,
    PYTHON_PLAYABLE_LEVELS
  ),
  levels: PYTHON_PLAYABLE_LEVELS,
  placementQuestions: PYTHON_PLACEMENT_QUESTIONS,
};
