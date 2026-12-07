import type { Collection, Difficulty, Flashcard, FlashmindState } from '../types/flashmind';
import { addDays, addMinutes, getLastSevenDayKeys, toDateKey } from '../utils/date';

interface RawCardSeed {
  q: string;
  a: string;
  topic: string;
  difficulty: Difficulty;
  explanation?: string;
}

const PYTHON_CARDS: RawCardSeed[] = [
  { q: 'What is the difference between a list and a tuple in Python?', a: 'Lists are mutable sequences defined with [], whereas tuples are immutable sequences defined with ().', topic: 'Data Structures', difficulty: 'easy' },
  { q: 'What does the Global Interpreter Lock (GIL) do in CPython?', a: 'It is a mutex that allows only one thread to execute Python bytecode at a time within a single process.', topic: 'Concurrency', difficulty: 'medium' },
  { q: 'How do Python generators conserve memory?', a: 'They yield items lazily one at a time via the yield keyword instead of storing an entire sequence in memory.', topic: 'Iterators', difficulty: 'medium' },
  { q: 'What is the purpose of the __init__ method in a Python class?', a: 'It initializes a newly created object instance by setting its initial attributes.', topic: 'OOP', difficulty: 'easy' },
  { q: 'What distinguishes a shallow copy from a deep copy?', a: 'A shallow copy duplicates only the outer container, while a deep copy recursively duplicates all nested objects.', topic: 'Memory', difficulty: 'medium' },
  { q: 'How does Python manage memory allocation and cleanup?', a: 'Through private heap allocation paired with reference counting and a cyclic garbage collector.', topic: 'Memory', difficulty: 'medium' },
  { q: 'What is a Python decorator?', a: 'A callable that takes a function or class and returns a wrapped version extending its behavior without modifying source code.', topic: 'Functions', difficulty: 'medium' },
  { q: 'When should you use a set instead of a list?', a: 'When storing unique elements and requiring O(1) average-case membership testing.', topic: 'Data Structures', difficulty: 'easy' },
  { q: 'What does *args allow in a function signature?', a: 'It collects an arbitrary number of positional arguments into a tuple.', topic: 'Functions', difficulty: 'easy' },
  { q: 'What does **kwargs allow in a function signature?', a: 'It collects an arbitrary number of keyword arguments into a dictionary.', topic: 'Functions', difficulty: 'easy' },
  { q: 'What is a context manager in Python?', a: 'An object implementing __enter__ and __exit__ (used with the with statement) to guarantee resource setup and cleanup.', topic: 'Resource Management', difficulty: 'medium' },
  { q: 'How does dict.get(key, default) differ from dict[key]?', a: 'dict.get returns default (or None) if the key is missing, whereas dict[key] raises a KeyError.', topic: 'Data Structures', difficulty: 'easy' },
  { q: 'What is list comprehension syntax?', a: '[expression for item in iterable if condition], offering concise sequence construction.', topic: 'Syntax', difficulty: 'easy' },
  { q: 'What is the difference between is and == in Python?', a: 'is checks object identity (same memory address), whereas == checks value equality via __eq__.', topic: 'Core Semantics', difficulty: 'easy' },
  { q: 'What is Method Resolution Order (MRO)?', a: 'The C3 linearization order Python follows to search base classes during multiple inheritance attribute lookup.', topic: 'OOP', difficulty: 'medium' },
  { q: 'What is a dataclass in Python?', a: 'A decorator (@dataclass) that auto-generates boilerplate __init__, __repr__, and __eq__ methods from type annotations.', topic: 'OOP', difficulty: 'easy' },
  { q: 'What does the __slots__ attribute accomplish?', a: 'It restricts instance attributes to a fixed set and eliminates the per-instance __dict__ to save memory.', topic: 'Memory', difficulty: 'medium' },
  { q: 'What is the difference between @staticmethod and @classmethod?', a: '@classmethod receives the class (cls) as its first argument; @staticmethod receives no implicit self or cls.', topic: 'OOP', difficulty: 'medium' },
  { q: 'How does asyncio achieve concurrency?', a: 'Using a single-threaded event loop that cooperatively switches between coroutines at await suspension points.', topic: 'Concurrency', difficulty: 'medium' },
  { q: 'What is duck typing?', a: 'Determining object suitability by the presence of methods and properties rather than its explicit inheritance type.', topic: 'Typing', difficulty: 'easy' },
  { q: 'Why are mutable default arguments in Python functions discouraged?', a: 'Default values are evaluated once at function definition time, so mutations persist across subsequent calls.', topic: 'Functions', difficulty: 'medium' },
  { q: 'What does the walrus operator (:=) do?', a: 'Introduced in Python 3.8, it assigns a value to a variable as part of an expression.', topic: 'Syntax', difficulty: 'easy' },
  { q: 'What is a lambda function?', a: 'An anonymous single-expression inline function defined with the lambda keyword.', topic: 'Functions', difficulty: 'easy' },
  { q: 'How does Python implement dictionary lookups?', a: 'Using open-addressing hash tables requiring keys to be hashable and immutable.', topic: 'Internals', difficulty: 'medium' },
  { q: 'What is the role of __name__ == "__main__"?', a: 'It runs a block only when the file is executed directly as a script rather than imported as a module.', topic: 'Modules', difficulty: 'easy' },
  { q: 'What is a virtual environment (venv)?', a: 'An isolated directory tree containing its own Python interpreter and site-packages to avoid dependency conflicts.', topic: 'Tooling', difficulty: 'easy' },
  { q: 'What does zip() return in Python 3?', a: 'A lazy iterator of tuples pairing elements from two or more iterables.', topic: 'Built-ins', difficulty: 'easy' },
  { q: 'What is the difference between iterable and iterator?', a: 'An iterable implements __iter__ returning an iterator; an iterator also implements __next__ to yield successive values.', topic: 'Iterators', difficulty: 'medium' },
  { q: 'What does functools.lru_cache do?', a: 'It memoizes function return values in a Least Recently Used cache based on call arguments.', topic: 'Standard Library', difficulty: 'medium' },
  { q: 'How do you handle multiple exceptions in one except clause?', a: 'By grouping exception classes in a tuple: except (ValueError, TypeError) as err:', topic: 'Exceptions', difficulty: 'easy' },
  { q: 'What is the finally block used for in try/except?', a: 'It executes unconditionally whether an exception occurred or not, ideal for cleanup.', topic: 'Exceptions', difficulty: 'easy' },
  { q: 'What does enumerate() provide during iteration?', a: 'Pairs of (index, item) starting from a configurable start index.', topic: 'Built-ins', difficulty: 'easy' },
  { q: 'What is the difference between sort() and sorted()?', a: 'list.sort() sorts in place and returns None; sorted() works on any iterable and returns a new list.', topic: 'Built-ins', difficulty: 'easy' },
  { q: 'What is a closure in Python?', a: 'A nested function that captures and remembers variables from its enclosing lexical scope even after the outer function finishes.', topic: 'Functions', difficulty: 'medium' },
  { q: 'What does collections.defaultdict solve?', a: 'It automatically initializes missing keys using a factory callable instead of raising KeyError.', topic: 'Standard Library', difficulty: 'easy' },
  { q: 'What is the purpose of typing.Protocol?', a: 'It enables structural subtyping (static duck typing) for static type checkers like mypy or pyright.', topic: 'Typing', difficulty: 'medium' },
  { q: 'How do multiprocessing and threading differ for CPU-bound tasks?', a: 'Multiprocessing spawns separate OS processes with separate GILs for true parallelism; threading is serialized by the GIL.', topic: 'Concurrency', difficulty: 'medium' },
  { q: 'What does the any() built-in function return?', a: 'True if at least one element of the iterable is truthy, short-circuiting on the first truthy match.', topic: 'Built-ins', difficulty: 'easy' },
  { q: 'What is monkey patching?', a: 'Dynamically modifying or extending a class or module at runtime.', topic: 'Internals', difficulty: 'medium' },
  { q: 'What is the difference between __str__ and __repr__?', a: '__str__ produces a human-readable string; __repr__ produces an unambiguous developer representation.', topic: 'OOP', difficulty: 'easy' },
];

const OS_CARDS: RawCardSeed[] = [
  { q: 'What is the core difference between a process and a thread?', a: 'A process has an isolated virtual address space, whereas threads within a process share memory and file descriptors.', topic: 'Processes', difficulty: 'easy' },
  { q: 'What are the four Coffman conditions for deadlock?', a: 'Mutual exclusion, Hold and wait, No preemption, and Circular wait.', topic: 'Deadlocks', difficulty: 'medium' },
  { q: 'What happens during a context switch?', a: 'The kernel saves the current process/thread CPU registers and state into its PCB/TCB and loads the next scheduled task.', topic: 'Scheduling', difficulty: 'medium' },
  { q: 'What is virtual memory?', a: 'An abstraction giving each process a private contiguous address space mapped onto physical RAM and swap via page tables.', topic: 'Memory Management', difficulty: 'easy' },
  { q: 'What is a Translation Lookaside Buffer (TLB)?', a: 'A fast hardware cache storing recent virtual-to-physical page frame translations to speed up address lookup.', topic: 'Memory Management', difficulty: 'medium' },
  { q: 'What causes a page fault?', a: 'Accessing a virtual memory page that is valid in the process address space but not currently resident in physical RAM.', topic: 'Memory Management', difficulty: 'medium' },
  { q: 'What is thrashing in an operating system?', a: 'Excessive paging where the system spends more time swapping pages between disk and RAM than executing instructions.', topic: 'Memory Management', difficulty: 'medium' },
  { q: 'How does a mutex differ from a counting semaphore?', a: 'A mutex enforces strict ownership for mutual exclusion (locked/unlocked by one thread); a semaphore is a signaling counter.', topic: 'Synchronization', difficulty: 'medium' },
  { q: 'What is the Banker’s Algorithm used for?', a: 'Deadlock avoidance by testing whether resource allocation leaves the system in a safe state.', topic: 'Deadlocks', difficulty: 'medium' },
  { q: 'What is preemptive vs non-preemptive scheduling?', a: 'Preemptive scheduling can interrupt a running process (e.g., Round Robin); non-preemptive waits until it yields or blocks.', topic: 'Scheduling', difficulty: 'easy' },
  { q: 'What is the convoy effect in FCFS scheduling?', a: 'Short CPU-bound processes wait behind one long CPU-bound process, degrading average waiting time.', topic: 'Scheduling', difficulty: 'medium' },
  { q: 'What is priority inversion?', a: 'A high-priority task is blocked waiting for a resource held by a low-priority task preempted by medium-priority tasks.', topic: 'Synchronization', difficulty: 'medium' },
  { q: 'How does priority inheritance solve priority inversion?', a: 'It temporarily elevates the low-priority lock holder to the priority of the highest waiting task.', topic: 'Synchronization', difficulty: 'medium' },
  { q: 'What is an inode in Unix file systems?', a: 'A metadata structure storing file permissions, ownership, size, timestamps, and block pointers (but not the filename).', topic: 'File Systems', difficulty: 'medium' },
  { q: 'What is the difference between a hard link and a symbolic link?', a: 'A hard link points directly to an inode; a symbolic link stores a path string pointing to another filename.', topic: 'File Systems', difficulty: 'easy' },
  { q: 'What is internal vs external fragmentation?', a: 'Internal is wasted space inside an allocated block; external is free memory scattered in small non-contiguous gaps.', topic: 'Memory Management', difficulty: 'easy' },
  { q: 'What does copy-on-write (CoW) optimize during fork()?', a: 'Parent and child share read-only memory pages until either writes, deferring physical page copying.', topic: 'Processes', difficulty: 'medium' },
  { q: 'What is a zombie process?', a: 'A terminated process whose exit status has not yet been reaped by its parent via wait().', topic: 'Processes', difficulty: 'easy' },
  { q: 'What is an orphan process?', a: 'A running process whose parent terminated, causing init/systemd (PID 1) to adopt it.', topic: 'Processes', difficulty: 'easy' },
  { q: 'What is the kernel mode vs user mode boundary?', a: 'Hardware privilege rings separating restricted application code from privileged kernel instructions and direct hardware access.', topic: 'Architecture', difficulty: 'easy' },
  { q: 'What is a system call?', a: 'A controlled trap/software interrupt allowing user-space programs to request privileged kernel services.', topic: 'Architecture', difficulty: 'easy' },
  { q: 'What is Round Robin scheduling?', a: 'A preemptive scheduling algorithm giving each ready process a fixed time quantum in cyclic FIFO order.', topic: 'Scheduling', difficulty: 'easy' },
  { q: 'What is Belady’s Anomaly?', a: 'In FIFO page replacement, increasing the number of physical frames can counterintuitively increase page faults.', topic: 'Memory Management', difficulty: 'medium' },
  { q: 'Why does LRU page replacement avoid Belady’s Anomaly?', a: 'LRU is a stack algorithm, meaning frames kept with N capacity are always a subset of those kept with N+1.', topic: 'Memory Management', difficulty: 'medium' },
  { q: 'What is a spinlock?', a: 'A lock where waiting threads repeatedly poll in a busy loop rather than sleeping, suited for very short critical sections.', topic: 'Synchronization', difficulty: 'medium' },
  { q: 'What is a race condition?', a: 'A defect where program outcome depends on the unpredictable interleaving of concurrent threads accessing shared state.', topic: 'Synchronization', difficulty: 'easy' },
  { q: 'What is a critical section?', a: 'A segment of code accessing shared resources that must not be concurrently executed by more than one thread.', topic: 'Synchronization', difficulty: 'easy' },
  { q: 'What does a Multi-Level Feedback Queue (MLFQ) achieve?', a: 'It favors interactive I/O-bound jobs while preventing starvation by dynamically adjusting priority queues.', topic: 'Scheduling', difficulty: 'medium' },
  { q: 'What is Direct Memory Access (DMA)?', a: 'Hardware capability enabling I/O controllers to transfer data directly to/from RAM without continuous CPU involvement.', topic: 'I/O Systems', difficulty: 'medium' },
  { q: 'What is memory-mapped I/O?', a: 'Mapping a file or device buffer directly into a process virtual address space for pointer-based reads and writes.', topic: 'I/O Systems', difficulty: 'medium' },
  { q: 'What is a Process Control Block (PCB)?', a: 'The kernel data structure holding process ID, state, program counter, registers, memory limits, and open files.', topic: 'Processes', difficulty: 'easy' },
  { q: 'What is a condition variable?', a: 'A synchronization primitive allowing threads to sleep until another thread signals that a state predicate changed.', topic: 'Synchronization', difficulty: 'medium' },
  { q: 'What is aging in CPU scheduling?', a: 'Gradually increasing the priority of processes waiting long in ready queues to prevent starvation.', topic: 'Scheduling', difficulty: 'easy' },
  { q: 'What is a pipe in Unix IPC?', a: 'A unidirectional byte stream connecting the standard output of one process to the standard input of another.', topic: 'IPC', difficulty: 'easy' },
  { q: 'What makes shared memory the fastest IPC mechanism?', a: 'Once mapped, processes exchange data directly in RAM without copying bytes through kernel buffers on every message.', topic: 'IPC', difficulty: 'medium' },
  { q: 'What is a dirty bit in a page table entry?', a: 'A flag indicating a page has been modified in RAM and must be written to disk before eviction.', topic: 'Memory Management', difficulty: 'easy' },
  { q: 'What is the working set model?', a: 'Tracking the set of pages actively referenced within a recent time window to allocate enough frames and prevent thrashing.', topic: 'Memory Management', difficulty: 'medium' },
  { q: 'What is an interrupt vs a trap?', a: 'An interrupt is an asynchronous hardware signal; a trap is a synchronous exception triggered by software execution.', topic: 'Architecture', difficulty: 'medium' },
  { q: 'What is journaling in modern file systems (like ext4)?', a: 'Writing metadata changes to a sequential log before updating main structures so crashes recover rapidly without corruption.', topic: 'File Systems', difficulty: 'medium' },
  { q: 'What is starvation in concurrency?', a: 'A runnable thread is perpetually denied CPU or resource access due to scheduling or lock bias.', topic: 'Synchronization', difficulty: 'easy' },
];

const DBMS_CARDS: RawCardSeed[] = [
  { q: 'What do the ACID properties stand for in database transactions?', a: 'Atomicity, Consistency, Isolation, and Durability.', topic: 'Transactions', difficulty: 'easy' },
  { q: 'What is a primary key?', a: 'A minimal set of attributes that uniquely identifies every tuple in a relation and cannot be NULL.', topic: 'Relational Model', difficulty: 'easy' },
  { q: 'What is a foreign key?', a: 'An attribute or set of attributes referencing the primary or candidate key of another (or same) relation to enforce referential integrity.', topic: 'Relational Model', difficulty: 'easy' },
  { q: 'What defines First Normal Form (1NF)?', a: 'Every attribute holds atomic (indivisible) values with no repeating groups or nested arrays.', topic: 'Normalization', difficulty: 'easy' },
  { q: 'What defines Second Normal Form (2NF)?', a: 'The table is in 1NF and has no partial dependencies of non-prime attributes on a proper subset of a candidate key.', topic: 'Normalization', difficulty: 'medium' },
  { q: 'What defines Third Normal Form (3NF)?', a: 'The table is in 2NF and no non-prime attribute is transitively dependent on a candidate key.', topic: 'Normalization', difficulty: 'medium' },
  { q: 'How does Boyce-Codd Normal Form (BCNF) strengthen 3NF?', a: 'For every non-trivial functional dependency X -> Y, X must be a superkey.', topic: 'Normalization', difficulty: 'medium' },
  { q: 'What is a B+ Tree index and why do databases prefer it?', a: 'A balanced multi-way search tree storing data pointers only in linked leaf nodes, optimizing both point lookups and range scans.', topic: 'Indexing', difficulty: 'medium' },
  { q: 'What is the difference between a clustered and non-clustered index?', a: 'A clustered index dictates physical row storage order (one per table); a non-clustered index stores separate pointers.', topic: 'Indexing', difficulty: 'medium' },
  { q: 'What is a dirty read?', a: 'Reading uncommitted data modified by another concurrent transaction that may later roll back.', topic: 'Concurrency', difficulty: 'easy' },
  { q: 'What is a phantom read?', a: 'When re-executing a range query inside one transaction returns newly inserted or deleted rows committed by another.', topic: 'Concurrency', difficulty: 'medium' },
  { q: 'What are the four standard SQL transaction isolation levels?', a: 'Read Uncommitted, Read Committed, Repeatable Read, and Serializable.', topic: 'Concurrency', difficulty: 'easy' },
  { q: 'What is Two-Phase Locking (2PL)?', a: 'A concurrency protocol with a growing phase (acquiring locks) followed by a shrinking phase (releasing locks) ensuring serializability.', topic: 'Concurrency', difficulty: 'medium' },
  { q: 'What is Write-Ahead Logging (WAL)?', a: 'Recording transaction modifications in a durable log on disk before flushing dirty data pages to ensure crash atomicity and durability.', topic: 'Recovery', difficulty: 'medium' },
  { q: 'What is the difference between INNER JOIN and LEFT OUTER JOIN?', a: 'INNER JOIN returns only matching rows from both tables; LEFT JOIN keeps all left rows with NULLs for unmatched right rows.', topic: 'SQL', difficulty: 'easy' },
  { q: 'How does WHERE differ from HAVING in SQL?', a: 'WHERE filters individual rows before grouping; HAVING filters grouped aggregates produced by GROUP BY.', topic: 'SQL', difficulty: 'easy' },
  { q: 'What is Multi-Version Concurrency Control (MVCC)?', a: 'Keeping timestamped row snapshots so readers never block writers and writers never block readers.', topic: 'Concurrency', difficulty: 'medium' },
  { q: 'What is denormalization and when is it justified?', a: 'Intentionally introducing controlled redundancy to reduce expensive joins in read-heavy analytical workloads.', topic: 'Design', difficulty: 'medium' },
  { q: 'What is a composite key?', a: 'A primary or candidate key formed by combining two or more columns to uniquely identify rows.', topic: 'Relational Model', difficulty: 'easy' },
  { q: 'What does a query optimizer do?', a: 'Transforms parsed SQL into relational algebra plans and chooses the lowest-cost execution plan using table statistics.', topic: 'Query Engine', difficulty: 'medium' },
  { q: 'What is the difference between DELETE, TRUNCATE, and DROP?', a: 'DELETE removes logged rows with WHERE; TRUNCATE deallocates all table pages rapidly; DROP removes the entire table definition.', topic: 'SQL', difficulty: 'easy' },
  { q: 'What is a SQL View?', a: 'A virtual table defined by a stored SELECT query that dynamically computes or exposes restricted columns.', topic: 'SQL', difficulty: 'easy' },
  { q: 'What is a functional dependency X -> Y?', a: 'A constraint stating that identical X values in a relation always determine identical Y values.', topic: 'Normalization', difficulty: 'easy' },
  { q: 'What is lossless-join decomposition?', a: 'Splitting a relation into sub-relations such that joining them back recovers exact original tuples with no spurious rows.', topic: 'Normalization', difficulty: 'medium' },
  { q: 'What is the CAP theorem?', a: 'In a distributed store under network partitioning, a system must trade off strict Consistency against Availability.', topic: 'Distributed DB', difficulty: 'medium' },
  { q: 'What is database sharding?', a: 'Horizontal partitioning of rows across independent database servers to scale storage and write throughput.', topic: 'Distributed DB', difficulty: 'medium' },
  { q: 'What is a hash join?', a: 'An execution strategy that builds an in-memory hash table on the smaller relation and probes it with the larger relation.', topic: 'Query Engine', difficulty: 'medium' },
  { q: 'What is cardinality in an ER diagram?', a: 'The numerical relationship multiplicity between entities: one-to-one, one-to-many, or many-to-many.', topic: 'Design', difficulty: 'easy' },
  { q: 'What is a materialized view?', a: 'A view whose query result is physically persisted on disk and refreshed periodically for fast analytical reads.', topic: 'Query Engine', difficulty: 'medium' },
  { q: 'What does UNION ALL do compared to UNION?', a: 'UNION deduplicates combined result sets (sorting/hashing); UNION ALL preserves all rows without deduplication overhead.', topic: 'SQL', difficulty: 'easy' },
  { q: 'What is a surrogate key?', a: 'An artificial system-generated identifier (such as UUID or auto-increment ID) independent of domain attributes.', topic: 'Relational Model', difficulty: 'easy' },
  { q: 'What is a deadlock in SQL transactions?', a: 'A cycle where two transactions hold locks each other needs, resolved by the engine rolling back one victim.', topic: 'Concurrency', difficulty: 'easy' },
];

const EXTRA_COLLECTIONS: Array<{
  id: string;
  title: string;
  subject: string;
  description: string;
  iconKey: Collection['iconKey'];
  studiedCount: number;
  cards: RawCardSeed[];
}> = [
  {
    id: 'col-dsa',
    title: 'Data Structures & Algorithms',
    subject: 'Algorithms',
    description: 'Asymptotic complexity, graph traversals, trees, and dynamic programming.',
    iconKey: 'algorithm',
    studiedCount: 2,
    cards: [
      { q: 'What is the worst-case vs average-case time complexity of Quicksort?', a: 'Average-case is O(n log n); worst-case is O(n^2) when pivots repeatedly produce unbalanced partitions.', topic: 'Sorting', difficulty: 'medium' },
      { q: 'When is Dijkstra’s algorithm invalid?', a: 'When the graph contains negative-weight edges; Bellman-Ford handles negative weights.', topic: 'Graphs', difficulty: 'medium' },
      { q: 'What property defines a min-heap?', a: 'A complete binary tree where every parent node is less than or equal to its children.', topic: 'Heaps', difficulty: 'easy' },
      { q: 'How does Breadth-First Search differ from Depth-First Search?', a: 'BFS explores level by level using a queue (finding shortest unweighted paths); DFS explores deeply via a stack or recursion.', topic: 'Graphs', difficulty: 'easy' },
    ],
  },
  {
    id: 'col-cn',
    title: 'Computer Networks',
    subject: 'Networking',
    description: 'OSI layers, TCP congestion control, DNS resolution, and HTTP semantics.',
    iconKey: 'network',
    studiedCount: 2,
    cards: [
      { q: 'What happens during the TCP three-way handshake?', a: 'Client sends SYN, server replies SYN-ACK, and client responds ACK to establish synchronized sequence numbers.', topic: 'Transport', difficulty: 'easy' },
      { q: 'How does TCP differ from UDP?', a: 'TCP guarantees ordered, reliable, congestion-controlled delivery; UDP is connectionless, minimal-overhead datagrams.', topic: 'Transport', difficulty: 'easy' },
      { q: 'What role does DNS serve on the Internet?', a: 'Translates human-readable domain names into IP addresses via a hierarchical distributed lookup system.', topic: 'Application', difficulty: 'easy' },
    ],
  },
  {
    id: 'col-arch',
    title: 'Computer Architecture',
    subject: 'Systems',
    description: 'CPU pipelining, cache coherence, branch prediction, and ISA fundamentals.',
    iconKey: 'architecture',
    studiedCount: 1,
    cards: [
      { q: 'What are the three types of pipeline hazards?', a: 'Structural hazards (hardware contention), Data hazards (RAW/WAR/WAW dependencies), and Control hazards (branches).', topic: 'Pipelining', difficulty: 'medium' },
      { q: 'What is spatial vs temporal locality?', a: 'Temporal locality expects recently accessed addresses to be reused soon; spatial expects nearby addresses to be accessed soon.', topic: 'Caches', difficulty: 'easy' },
      { q: 'What does the MESI protocol maintain?', a: 'Cache coherence across multi-core processors using Modified, Exclusive, Shared, and Invalid states.', topic: 'Multicore', difficulty: 'medium' },
    ],
  },
  {
    id: 'col-sec',
    title: 'Cryptography & Security',
    subject: 'Security',
    description: 'Asymmetric encryption, TLS handshakes, hashing, and web security.',
    iconKey: 'security',
    studiedCount: 1,
    cards: [
      { q: 'Why does TLS use both asymmetric and symmetric encryption?', a: 'Asymmetric cryptography securely exchanges keys and authenticates identities; symmetric encryption handles fast bulk traffic.', topic: 'TLS', difficulty: 'medium' },
      { q: 'Why must passwords be salted before hashing?', a: 'Unique random salts defeat precomputed rainbow tables and prevent identical passwords from sharing hashes.', topic: 'Authentication', difficulty: 'easy' },
      { q: 'What is the difference between encryption and hashing?', a: 'Encryption is reversible with a key; cryptographic hashing is a one-way deterministic digest.', topic: 'Primitives', difficulty: 'easy' },
    ],
  },
  {
    id: 'col-logic',
    title: 'Classical Rhetoric & Logic',
    subject: 'Philosophy',
    description: 'Formal syllogisms, propositional validity, and classical argumentation.',
    iconKey: 'literature',
    studiedCount: 1,
    cards: [
      { q: 'What distinguishes deductive validity from soundness?', a: 'A valid argument cannot have true premises and a false conclusion; a sound argument is valid AND has true premises.', topic: 'Formal Logic', difficulty: 'medium' },
      { q: 'What is Modus Tollens?', a: 'If P implies Q, and Q is false, then P must be false.', topic: 'Inference Rules', difficulty: 'easy' },
      { q: 'What are Aristotle’s three modes of persuasion?', a: 'Ethos (credibility), Pathos (emotional resonance), and Logos (logical reasoning).', topic: 'Rhetoric', difficulty: 'easy' },
    ],
  },
];

function buildCards(
  collectionId: string,
  subject: string,
  seeds: RawCardSeed[],
  studiedCount: number,
  now: Date
): Flashcard[] {
  return seeds.map((seed, idx) => {
    const isStudied = idx < studiedCount;
    const isMastered = idx < Math.floor(studiedCount * 0.65);
    const createdAt = addDays(now, -(30 - (idx % 12))).toISOString();
    const futureReview = addDays(now, 3 + (idx % 5)).toISOString();

    return {
      id: `${collectionId}-card-${idx + 1}`,
      collectionId,
      question: seed.q,
      answer: seed.a,
      subject,
      topic: seed.topic,
      difficulty: seed.difficulty,
      explanation: seed.explanation ?? `Key concept in ${subject} (${seed.topic}).`,
      bookmarked: idx === 0 || (collectionId === 'col-python' && idx === 1) || (collectionId === 'col-os' && idx === 2),
      status: !isStudied ? 'new' : isMastered ? 'mastered' : 'learning',
      easeFactor: 2.5,
      intervalDays: isStudied ? (isMastered ? 7 : 3) : 0,
      repetitions: isStudied ? (isMastered ? 2 : 1) : 0,
      lastOutcome: isStudied ? (isMastered ? 'easy' : 'medium') : undefined,
      flaggedFromQuiz: false,
      nextReviewAt: isStudied ? futureReview : null,
      lastReviewedAt: isStudied ? addMinutes(now, -180 - idx * 35).toISOString() : null,
      createdAt,
    };
  });
}

export function createSeedState(now: Date = new Date()): FlashmindState {
  const collections: Collection[] = [
    {
      id: 'col-python',
      title: 'Python Programming',
      subject: 'Python',
      description: 'Core language semantics, memory model, OOP, concurrency, and standard library.',
      iconKey: 'python',
      createdAt: addDays(now, -30).toISOString(),
      lastStudiedAt: addMinutes(now, -45).toISOString(),
    },
    {
      id: 'col-os',
      title: 'Operating Systems',
      subject: 'Systems',
      description: 'Processes, threads, CPU scheduling, virtual memory, synchronization, and file systems.',
      iconKey: 'cpu',
      createdAt: addDays(now, -28).toISOString(),
      lastStudiedAt: addMinutes(now, -180).toISOString(),
    },
    {
      id: 'col-dbms',
      title: 'DBMS',
      subject: 'Databases',
      description: 'Relational algebra, normalization, ACID transactions, indexing, and SQL optimization.',
      iconKey: 'database',
      createdAt: addDays(now, -25).toISOString(),
      lastStudiedAt: addMinutes(now, -320).toISOString(),
    },
    ...EXTRA_COLLECTIONS.map((c, idx) => ({
      id: c.id,
      title: c.title,
      subject: c.subject,
      description: c.description,
      iconKey: c.iconKey,
      createdAt: addDays(now, -20 + idx).toISOString(),
      lastStudiedAt: addDays(now, -(idx + 1)).toISOString(),
    })),
  ];

  const pythonCards = buildCards('col-python', 'Python', PYTHON_CARDS, 28, now);
  const osCards = buildCards('col-os', 'Systems', OS_CARDS, 18, now);
  const dbmsCards = buildCards('col-dbms', 'Databases', DBMS_CARDS, 19, now);

  const extraCards = EXTRA_COLLECTIONS.flatMap((c) =>
    buildCards(c.id, c.subject, c.cards, c.studiedCount, now)
  );

  const flashcards = [...pythonCards, ...osCards, ...dbmsCards, ...extraCards];

  // Calibrate exactly 3 cards due for revision on initial launch
  const dueIndices = [1, 41, 82];
  for (const idx of dueIndices) {
    if (flashcards[idx]) {
      flashcards[idx] = {
        ...flashcards[idx],
        status: 'learning',
        difficulty: 'hard',
        flaggedFromQuiz: true,
        lastOutcome: 'unknown',
        nextReviewAt: addMinutes(now, -30).toISOString(),
      };
    }
  }

  // Build Monday-Sunday daily progress matching a realistic 7-day study week with 15 cards today
  const weekDays = getLastSevenDayKeys(now);
  const todayKey = toDateKey(now);
  const sampleDailyVolumes = [8, 12, 10, 14, 18, 16, 11];
  const dailyProgress: FlashmindState['dailyProgress'] = {};

  weekDays.forEach((d, idx) => {
    if (d.dateKey <= todayKey) {
      dailyProgress[d.dateKey] = {
        dateKey: d.dateKey,
        cardsStudied: d.dateKey === todayKey ? 15 : sampleDailyVolumes[idx],
        revisionsCompleted: d.dateKey === todayKey ? 2 : 3,
        quizzesCompleted: d.dateKey === todayKey ? 1 : idx % 2,
      };
    }
  });
  // Ensure today always has 15 cards studied against a goal of 20 (75%)
  dailyProgress[todayKey] = {
    dateKey: todayKey,
    cardsStudied: 15,
    revisionsCompleted: 2,
    quizzesCompleted: 1,
  };

  return {
    version: 1,
    collections,
    flashcards,
    quizAttempts: [
      {
        id: 'quiz-seed-1',
        collectionId: 'col-python',
        collectionTitle: 'Python Programming',
        mode: 'mcq',
        totalQuestions: 25,
        correctCount: 23,
        accuracy: 92,
        durationSeconds: 310,
        completedAt: addMinutes(now, -120).toISOString(),
        results: [],
      },
    ],
    studySessions: [
      {
        id: 'session-seed-1',
        collectionId: 'col-os',
        cardsReviewed: 15,
        knownCount: 13,
        unknownCount: 2,
        completedAt: addMinutes(now, -180).toISOString(),
      },
    ],
    activities: [
      {
        id: 'act-1',
        type: 'quiz',
        description: 'Completed a quiz - 92%',
        timestamp: addMinutes(now, -120).toISOString(),
      },
      {
        id: 'act-2',
        type: 'study',
        description: 'Studied OS Concepts',
        timestamp: addMinutes(now, -180).toISOString(),
      },
      {
        id: 'act-3',
        type: 'create',
        description: 'Added new flashcards',
        timestamp: addDays(now, -1).toISOString(),
      },
    ],
    dailyProgress,
    notifications: [
      {
        id: 'notif-1',
        title: '3 Cards Await Revision',
        message: 'Your spaced-repetition queue has 3 cards ready in Revision Room.',
        timestamp: addMinutes(now, -25).toISOString(),
        read: false,
      },
      {
        id: 'notif-2',
        title: '7-Day Study Streak Active',
        message: 'Study 5 more cards today to complete your daily goal of 20.',
        timestamp: addMinutes(now, -90).toISOString(),
        read: false,
      },
    ],
    preferences: {
      name: 'Sandhya',
      role: 'Student',
      theme: 'dark',
      dailyGoal: 20,
      shuffleByDefault: false,
      showExplanations: true,
      currentStreak: 7,
      longestStreak: 14,
      lastStudyDate: todayKey,
    },
  };
}
