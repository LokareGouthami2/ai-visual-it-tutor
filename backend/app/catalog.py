def group(name, items):
    return {
        "name": name,
        "topics": [
            {
                "id": title.lower().replace(" ", "-").replace("/", "-"),
                "title": title,
                "summary": summary,
            }
            for title, summary in items
        ],
    }


CATALOG = [
    group(
        "Programming",
        [
            (
                "Python",
                "Use indentation for blocks and iterate over collections with for loops.",
            ),
            (
                "C",
                "Follow how pointers refer to memory and how arrays decay to pointers.",
            ),
            ("C++", "Use resource-owning objects and containers to manage lifetimes."),
            (
                "Java",
                "Use classes and interfaces to define behavior on the Java virtual machine.",
            ),
            (
                "JavaScript",
                "Trace expressions, closures and asynchronous operations in a browser.",
            ),
            (
                "Object-oriented programming",
                "Model related data and behavior together and prefer clear interfaces.",
            ),
        ],
    ),
    group(
        "Data Structures",
        [
            (
                "Arrays",
                "Read an element by index in constant time. Inserting in the middle requires shifting later elements.",
            ),
            (
                "Linked lists",
                "Follow next references from the head until a node matches or the list ends.",
            ),
            (
                "Stacks",
                "Push and pop at the same end. The most recently added item leaves first.",
            ),
            (
                "Queues",
                "Enqueue at the tail and dequeue at the head. The earliest arrival leaves first.",
            ),
            ("Trees", "Represent a hierarchy with a root, children and leaves."),
            (
                "Binary search trees",
                "Compare a target with a node, then follow the left or right subtree.",
            ),
            (
                "Heaps",
                "Use parent-child ordering to access a minimum or maximum without sorting the whole collection.",
            ),
            (
                "Graphs",
                "Model relationships with vertices and edges. Breadth-first search visits vertices by distance in an unweighted graph.",
            ),
            (
                "Hash tables",
                "Map a key to a bucket and resolve collisions when different keys reach the same bucket.",
            ),
        ],
    ),
    group(
        "Algorithms",
        [
            (
                "Searching",
                "Scan unsorted data or halve a sorted search interval after each comparison.",
            ),
            (
                "Sorting",
                "Reorder elements by key. Consider stability and extra memory when choosing an algorithm.",
            ),
            (
                "Recursion",
                "Reduce a problem to a smaller instance and stop at a base case.",
            ),
            (
                "Backtracking",
                "Explore feasible choices and undo a choice when it cannot lead to a solution.",
            ),
            (
                "Greedy algorithms",
                "Choose a locally optimal action when an exchange argument or invariant justifies it.",
            ),
            (
                "Dynamic programming",
                "Store solutions to overlapping subproblems and combine them using a recurrence.",
            ),
            (
                "Time and space complexity",
                "Describe how the number of operations and memory cells grow with input size.",
            ),
        ],
    ),
    group(
        "Databases",
        [
            (
                "Relational databases",
                "Represent facts in relations and use keys to identify and connect rows.",
            ),
            ("SQL", "Select, filter and aggregate rows with declarative queries."),
            (
                "Joins",
                "Combine rows by a matching key and decide how to handle unmatched rows.",
            ),
            (
                "Normalization",
                "Separate facts according to their dependencies to reduce update anomalies.",
            ),
            (
                "Transactions",
                "Commit related changes as a unit or roll them back together.",
            ),
            (
                "ACID properties",
                "Evaluate a transaction in terms of atomicity, consistency, isolation and durability.",
            ),
            (
                "Indexing",
                "Trade storage and write overhead for faster access by indexed keys.",
            ),
            (
                "ER diagrams",
                "Describe entities, attributes, relationships and cardinalities before designing tables.",
            ),
        ],
    ),
    group(
        "Operating Systems",
        [
            (
                "Processes",
                "Track running programs with their own address space and operating system resources.",
            ),
            (
                "Threads",
                "Run independently scheduled units that share a process address space.",
            ),
            (
                "CPU scheduling",
                "Choose among runnable jobs and compare waiting and turnaround times.",
            ),
            (
                "Deadlocks",
                "Identify cycles of waiting where each task holds resources another task needs.",
            ),
            (
                "Memory management",
                "Track ownership, allocation and protection of address ranges.",
            ),
            (
                "Paging",
                "Translate fixed-size virtual pages to physical frames using page tables.",
            ),
            (
                "Virtual memory",
                "Map virtual addresses independently of physical memory and handle missing pages.",
            ),
        ],
    ),
    group(
        "Computer Networks",
        [
            (
                "OSI model",
                "Use seven conceptual layers to locate the responsibilities behind network communication.",
            ),
            (
                "TCP/IP",
                "Use IP for addressing and forwarding, and TCP for reliable ordered byte delivery.",
            ),
            (
                "HTTP and HTTPS",
                "Exchange HTTP requests and responses. HTTPS protects the exchange with TLS.",
            ),
            (
                "DNS",
                "Resolve names using cached records or queries to authoritative DNS servers.",
            ),
            (
                "IP addressing",
                "Use a prefix length to separate a network prefix from an address within it.",
            ),
            (
                "Routing",
                "Select the next hop for a destination by consulting a forwarding table.",
            ),
            (
                "Network security",
                "Reduce exposure with segmentation, least privilege and authenticated encryption.",
            ),
        ],
    ),
    group(
        "Software Engineering",
        [
            (
                "SDLC",
                "Plan, design, implement, validate and maintain a software system.",
            ),
            (
                "Agile",
                "Deliver usable increments and adapt the next iteration using feedback.",
            ),
            (
                "Scrum",
                "Organize teamwork around sprint goals, reviews and retrospectives.",
            ),
            ("UML", "Use standardized diagrams to communicate behavior and structure."),
            (
                "Software testing",
                "Choose unit, integration or system checks according to the behavior under test.",
            ),
            (
                "Design patterns",
                "Recognize recurring design problems and evaluate reusable solutions in context.",
            ),
        ],
    ),
    group(
        "Additional Subjects",
        [
            (
                "Computer organization and architecture",
                "Trace instruction execution across the processor, registers and memory.",
            ),
            (
                "Digital logic",
                "Combine Boolean gates to build combinational and stateful circuits.",
            ),
            (
                "Theory of computation",
                "Compare the languages recognized by finite automata and more powerful machines.",
            ),
            (
                "Compiler design",
                "Transform source text into tokens, syntax trees and executable instructions.",
            ),
            (
                "Cybersecurity",
                "Identify assets and threats and apply preventive and detective controls.",
            ),
            (
                "Artificial intelligence",
                "Model a task as search, planning or inference and evaluate its outcomes.",
            ),
            (
                "Machine learning",
                "Fit a model on training data and measure generalization on held-out data.",
            ),
            (
                "Cloud computing",
                "Compare managed services, deployment models and responsibility boundaries.",
            ),
            (
                "Web development",
                "Connect browser rendering, client interactions and server APIs.",
            ),
        ],
    ),
]
TOPICS = {topic["id"]: topic for subject in CATALOG for topic in subject["topics"]}
PATHS = {
    "Computer Science Fundamentals": [
        "python",
        "arrays",
        "stacks",
        "searching",
        "relational-databases",
    ],
    "Python Developer": [
        "python",
        "object-oriented-programming",
        "recursion",
        "software-testing",
    ],
    "Full-stack Developer": ["javascript", "http-and-https", "sql", "web-development"],
    "Data Analyst": ["relational-databases", "sql", "joins", "python"],
    "AI and Machine Learning": [
        "python",
        "searching",
        "artificial-intelligence",
        "machine-learning",
    ],
    "Software Engineering Interview Preparation": [
        "arrays",
        "hash-tables",
        "graphs",
        "dynamic-programming",
    ],
    "Computer Science Examination Preparation": [
        "time-and-space-complexity",
        "cpu-scheduling",
        "normalization",
        "osi-model",
    ],
}
QUIZ = [
    dict(
        id="stack",
        topic="stacks",
        difficulty="Beginner",
        type="MCQ",
        prompt="Which item does a stack pop first?",
        options=["Oldest item", "Newest item", "Smallest item"],
        answer=1,
        explanation="A stack removes from the same end where it adds items.",
    ),
    dict(
        id="search",
        topic="searching",
        difficulty="Intermediate",
        type="True or false",
        prompt="Binary search works on any unsorted list.",
        options=["True", "False"],
        answer=1,
        explanation="The sorted order tells binary search which half it can discard.",
    ),
    dict(
        id="array",
        topic="arrays",
        difficulty="Beginner",
        type="Output prediction",
        prompt="What does [8, 3, 6][1] return in Python?",
        options=["8", "3", "6"],
        answer=1,
        explanation="Python uses zero-based indices, so index 1 is the second element.",
    ),
    dict(
        id="join",
        topic="joins",
        difficulty="Intermediate",
        type="Concept identification",
        prompt="Which join keeps each left-side row even if there is no corresponding row on the right?",
        options=["Inner join", "Left join", "Cross join"],
        answer=1,
        explanation="A left join retains unmatched left rows and supplies NULL values for their right columns.",
    ),
    dict(
        id="bfs",
        topic="graphs",
        difficulty="Advanced",
        type="Interview question",
        prompt="Which data structure should you use to visit an unweighted graph in distance order?",
        options=["Stack", "Queue", "Max heap"],
        answer=1,
        explanation="A queue explores discovered vertices in breadth-first order.",
    ),
]
