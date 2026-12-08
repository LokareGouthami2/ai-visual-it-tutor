WORKED_LESSONS = {
    "python": """Python statements in the same block have the same indentation. A colon starts a block after a statement such as for or if.

Example:
numbers = [4, 7, 2]
total = 0
for number in numbers:
    total += number
print(total)

The loop visits 4, 7, then 2. After each iteration the accumulator is 4, 11, then 13. The final print statement runs once because it is outside the loop.

Try it: Predict the accumulator after each iteration for [3, -5, 6]. Compare your answer with the Code Workspace trace.""",
    "arrays": """An index identifies a position. With zero-based indexing, the first element is at index 0. For a contiguous array with fixed-width elements, the address at index i is base + i × element width.

Example: Insert 9 at index 1 in [4, 7, 2]. Shift 2 from index 2 to 3, shift 7 from 1 to 2, then write 9 into 1. The result is [4, 9, 7, 2].

Access by index takes O(1) time. Insertion and deletion in the middle take O(n) time in the worst case because elements must move.

Try it: Delete the value at index 1 from [4, 9, 7, 2]. Which elements change their index?""",
    "stacks": """A stack permits operations at one end, called the top. Push adds an item, pop returns and removes it, and peek reads it. Check whether the stack is empty before popping.

Example: Push 4, push 9, peek, pop, pop. Peek returns 9 without removing it. The two pops return 9 and 4.

To check parentheses, push every opening parenthesis. On a closing parenthesis, pop one opening parenthesis. An empty stack at that moment indicates an unmatched close. The stack must be empty again at the end.

Try it: Trace the stack after each character in (()()). What changes for (()))?""",
    "graphs": """A graph uses vertices to represent objects and edges to represent relationships. An adjacency list stores each vertex’s neighbors.

Breadth-first search starts at a vertex, places its unvisited neighbors in a queue, and processes them in order. Use it to find the fewest edges between two vertices in an unweighted graph. Depth-first search explores one branch before returning to alternatives.

Example: With edges 0–1, 0–2, 1–3, and 2–4, breadth-first order from 0 is 0, 1, 2, 3, 4. One depth-first order is 0, 1, 3, 2, 4. Neighbor order can change the traversal order.

Try it: Add edge 0–4 and determine how the shortest distance to 4 changes.""",
    "searching": """Linear search checks each element until it finds a match or reaches the end. Its elapsed work grows proportionally to the number of elements in the worst case.

Binary search assumes sorted data. Compare the target to the middle value, then retain only the half that could contain it. Repeat until the target is found or bounds cross.

Example: Find 11 in [2, 4, 7, 9, 11]. The first middle value is 7, so discard indices 0–2. Then compare with 9 and finally 11.

Try it: Search the same array for 8. Write each pair of bounds and explain how the algorithm determines absence.""",
    "joins": """A join matches rows against a condition, usually equality between a primary key and a foreign key. A single row can match multiple rows.

Example: Students contains Ada (1), Lin (2), and Sam (3). Enrollments has two rows for student 1 and one for student 2. An inner join produces three rows. A left join produces those rows and one more for Sam, with NULL in the enrollment columns.

SELECT s.name, e.course
FROM students AS s
LEFT JOIN enrollments AS e ON s.id = e.student_id;

Try it: Predict the number of rows if Lin adds two more enrollments. Check the JOIN visualization for the original case.""",
    "cpu-scheduling": """A job becomes ready at its arrival time and needs a burst of CPU time. Waiting time is time spent ready without CPU time. Turnaround time is completion time minus arrival time.

With first come, first served, each ready job runs to completion in arrival order. Shortest job first chooses the smallest burst among currently ready jobs. Round Robin gives each ready job at most one quantum and places unfinished jobs back in the queue.

Example: Use jobs (arrival, burst) P1=(0,5), P2=(1,3), P3=(2,4). First come, first served finishes them at 5, 8 and 12. The respective turnaround times are 5, 7 and 10.

Try it: Run Round Robin with quantum 2 and calculate each job’s turnaround time from the displayed timeline.""",
    "dns": """DNS maps names to records. A and AAAA records contain IPv4 and IPv6 addresses. A time to live controls how long a cached response may be reused.

Example: A browser asks its resolver for an address for example.com. On a cache miss, the resolver can follow referrals from the root to the top-level domain and then the authoritative server. The authoritative response supplies the record or a negative answer.

The address lookup and the HTTP exchange are separate operations. The browser can only begin an address-based connection after it has a usable address.

Try it: Trace a second lookup while the resolver’s record still has time remaining. Which network queries can it avoid?""",
}
