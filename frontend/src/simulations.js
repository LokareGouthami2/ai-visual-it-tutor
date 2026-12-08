export const configs = [
  [
    "array",
    "Array insertion and deletion",
    "Data Structures",
    "1, 7, 3, 5",
    "O(n) shifting",
  ],
  [
    "stack",
    "Stack push and pop",
    "Data Structures",
    "4, 7, 2",
    "O(1) push and pop",
  ],
  [
    "queue",
    "Queue enqueue and dequeue",
    "Data Structures",
    "4, 7, 2",
    "O(1) with a deque",
  ],
  [
    "list",
    "Linked-list traversal",
    "Data Structures",
    "3, 6, 8, 2",
    "O(n) traversal",
  ],
  [
    "bst",
    "Binary search tree",
    "Data Structures",
    "8, 3, 10, 1, 6, 14, 4, 7",
    "O(h) per operation",
  ],
  [
    "bfs",
    "Graph breadth-first search",
    "Data Structures",
    "0-1, 0-2, 1-3, 2-4, 3-4",
    "O(V + E)",
  ],
  [
    "dfs",
    "Graph depth-first search",
    "Data Structures",
    "0-1, 0-2, 1-3, 2-4, 3-4",
    "O(V + E)",
  ],
  [
    "bubble",
    "Bubble sort",
    "Algorithms",
    "34, 18, 54, 29, 68, 41, 48",
    "O(n²) time · O(1) extra space",
  ],
  [
    "selection",
    "Selection sort",
    "Algorithms",
    "34, 18, 54, 29, 68, 41, 48",
    "O(n²) time · O(1) extra space",
  ],
  [
    "insertion",
    "Insertion sort",
    "Algorithms",
    "34, 18, 54, 29, 68, 41, 48",
    "O(n²) worst-case time · O(1) extra space",
  ],
  [
    "merge",
    "Merge sort",
    "Algorithms",
    "34, 18, 54, 29, 68, 41, 48",
    "O(n log n) time · O(n) extra space",
  ],
  [
    "quick",
    "Quick sort",
    "Algorithms",
    "34, 18, 54, 29, 68, 41, 48",
    "O(n log n) average · O(n²) worst case",
  ],
  ["linear", "Linear search", "Algorithms", "4, 7, 2, 11, 9", "O(n) time"],
  [
    "binary",
    "Binary search",
    "Algorithms",
    "2, 4, 7, 9, 11",
    "O(log n) time on sorted input",
  ],
  [
    "fcfs",
    "First come, first served",
    "Operating Systems",
    "0:5, 1:3, 2:4",
    "Non-preemptive · arrival order",
  ],
  [
    "sjf",
    "Shortest job first",
    "Operating Systems",
    "0:5, 1:3, 2:4",
    "Non-preemptive · shortest available burst",
  ],
  [
    "rr",
    "Round Robin",
    "Operating Systems",
    "0:5, 1:3, 2:4",
    "Preemptive · fixed time quantum",
  ],
  [
    "fifo",
    "FIFO page replacement",
    "Operating Systems",
    "1, 2, 3, 1, 4, 2, 5",
    "Evict the earliest loaded page",
  ],
  [
    "lru",
    "LRU page replacement",
    "Operating Systems",
    "1, 2, 3, 1, 4, 2, 5",
    "Evict the least recently used page",
  ],
  ["join", "SQL JOINs", "Databases", "", "Matching keys drive the result"],
  [
    "er",
    "ER diagram explorer",
    "Databases",
    "",
    "Entities, relationships and cardinality",
  ],
  [
    "normal",
    "Normalization",
    "Databases",
    "",
    "Separate attributes by functional dependency",
  ],
  ["osi", "OSI model", "Computer Networks", "", "Seven conceptual layers"],
  [
    "packet",
    "Packet transmission",
    "Computer Networks",
    "",
    "Sender → router → receiver",
  ],
  [
    "dns",
    "DNS resolution",
    "Computer Networks",
    "",
    "Resolver cache and authoritative lookup",
  ],
  ["http", "HTTP lifecycle", "Computer Networks", "", "Request → response"],
];
const sorts = new Set(["bubble", "selection", "insertion", "merge", "quick"]);
export function simulate(id, input = "", options = {}) {
  const steps = [];
  const add = (values, text, active = [], graph = null) =>
    steps.push({ values: [...values], text, active, graph });
  const integer = (raw, min, max, label) => {
    if (
      String(raw).trim() === "" ||
      !Number.isInteger(Number(raw)) ||
      Number(raw) < min ||
      Number(raw) > max
    )
      throw Error(label);
    return Number(raw);
  };
  const tokens = input.trim().split(/\s*,\s*/);
  const values = () => {
    if (tokens.length > 18) throw Error("Enter at most 18 values.");
    return tokens.map((v) =>
      integer(
        v,
        -999,
        999,
        "Use comma-separated integers between −999 and 999.",
      ),
    );
  };
  if (sorts.has(id)) {
    const a = values();
    const compare = (i, j) => add(a, `Compare ${a[i]} with ${a[j]}.`, [i, j]);
    const swap = (i, j) => {
      if (i === j) return;
      [a[i], a[j]] = [a[j], a[i]];
      add(a, `Swap positions ${i} and ${j}.`, [i, j]);
    };
    add(a, "Start with the input array.");
    if (id === "bubble") {
      for (let end = a.length - 1; end > 0; end--) {
        let changed = false;
        for (let i = 0; i < end; i++) {
          compare(i, i + 1);
          if (a[i] > a[i + 1]) {
            swap(i, i + 1);
            changed = true;
          }
        }
        if (!changed) break;
      }
    } else if (id === "selection") {
      for (let i = 0; i < a.length - 1; i++) {
        let min = i;
        for (let j = i + 1; j < a.length; j++) {
          compare(min, j);
          if (a[j] < a[min]) min = j;
        }
        swap(i, min);
      }
    } else if (id === "insertion") {
      for (let i = 1; i < a.length; i++) {
        for (let j = i; j > 0; j--) {
          compare(j - 1, j);
          if (a[j - 1] <= a[j]) break;
          swap(j - 1, j);
        }
      }
    } else if (id === "merge") {
      function merge(lo, hi) {
        if (lo >= hi) return;
        const mid = Math.floor((lo + hi) / 2);
        add(a, `Split positions ${lo}–${hi} at ${mid}.`, [lo, mid, hi]);
        merge(lo, mid);
        merge(mid + 1, hi);
        const left = a.slice(lo, mid + 1),
          right = a.slice(mid + 1, hi + 1);
        let l = 0,
          r = 0;
        for (let k = lo; k <= hi; k++) {
          a[k] =
            r === right.length || (l < left.length && left[l] <= right[r])
              ? left[l++]
              : right[r++];
          add(a, `Write ${a[k]} from a sorted half into position ${k}.`, [k]);
        }
      }
      merge(0, a.length - 1);
    } else {
      function quick(lo, hi) {
        if (lo >= hi) return;
        const pivot = a[hi];
        let p = lo;
        add(a, `Choose ${pivot} as the pivot.`, [hi]);
        for (let j = lo; j < hi; j++) {
          compare(j, hi);
          if (a[j] <= pivot) swap(p++, j);
        }
        swap(p, hi);
        quick(lo, p - 1);
        quick(p + 1, hi);
      }
      quick(0, a.length - 1);
    }
    add(
      a,
      "The array is sorted.",
      a.map((_, i) => i),
    );
  } else if (
    ["array", "stack", "queue", "list", "linear", "binary"].includes(id)
  ) {
    const a = values();
    if (id === "binary" && a.some((v, i) => i > 0 && v < a[i - 1]))
      throw Error("Binary search requires ascending input.");
    add(a, "Start with the input values.");
    if (id === "array") {
      const index = integer(
        options.index ?? 1,
        0,
        a.length,
        "Enter an index inside the array or at its end.",
      );
      if (options.operation === "remove" && index === a.length)
        throw Error("Deletion requires the index of an existing item.");
      const replacement =
        options.operation === "remove"
          ? []
          : [integer(options.value ?? 9, -999, 999, "Enter an integer value.")];
      a.splice(index, options.operation === "remove" ? 1 : 0, ...replacement);
      add(
        a,
        options.operation === "remove"
          ? `Remove index ${index} and shift the following items left.`
          : `Insert ${replacement[0]} at index ${index} and shift later items right.`,
        [index],
      );
    } else if (id === "stack" || id === "queue") {
      const value = integer(
        options.value ?? 9,
        -999,
        999,
        "Enter an integer value.",
      );
      a.push(value);
      add(a, `${id === "stack" ? "Push" : "Enqueue"} ${value}.`, [
        a.length - 1,
      ]);
      const item = id === "stack" ? a.pop() : a.shift();
      add(a, `${id === "stack" ? "Pop" : "Dequeue"} returns ${item}.`);
    } else if (id === "list") {
      a.forEach((value, i) =>
        add(
          a,
          `Visit node ${value}. ${i === a.length - 1 ? "The next reference is null." : "Follow the next reference."}`,
          [i],
        ),
      );
    } else {
      const target = integer(
        options.value ?? 7,
        -999,
        999,
        "Enter an integer search target.",
      );
      let lo = 0,
        hi = a.length - 1,
        found = false;
      while (lo <= hi) {
        const i = id === "binary" ? Math.floor((lo + hi) / 2) : lo;
        add(a, `Check index ${i}: ${a[i]}.`, [i]);
        if (a[i] === target) {
          add(a, `Found ${target} at index ${i}.`, [i]);
          found = true;
          break;
        }
        if (id === "binary" && a[i] > target) hi = i - 1;
        else lo = i + 1;
      }
      if (!found) add(a, `${target} is absent from the array.`);
    }
  } else if (id === "bst") {
    const a = values(),
      nodes = [],
      edges = [];
    const graph = () => ({
      nodes: nodes.map((n) => ({ ...n })),
      edges: edges.map((e) => [...e]),
    });
    const target = integer(
      options.value ?? 7,
      -999,
      999,
      "Enter an integer search target.",
    );
    for (const value of a) {
      let n = nodes[0],
        parent,
        direction;
      while (n && value !== n.value) {
        parent = n;
        direction = value < n.value ? "left" : "right";
        n = nodes[n[direction]];
      }
      if (n) {
        add([], `Skip duplicate key ${value}.`, [n.id], graph());
        continue;
      }
      const index = nodes.length;
      nodes.push({
        id: index,
        label: String(value),
        value,
        depth: parent ? parent.depth + 1 : 0,
      });
      if (parent) {
        parent[direction] = index;
        edges.push([parent.id, index]);
      }
      add(
        [],
        `Insert ${value}${parent ? " to the " + direction + " of " + parent.value : ""}.`,
        [index],
        graph(),
      );
    }
    let n = nodes[0];
    while (n && n.value !== target) {
      const direction = target < n.value ? "left" : "right";
      add(
        [],
        `Compare with ${n.value} and move ${direction}.`,
        [n.id],
        graph(),
      );
      n = nodes[n[direction]];
    }
    add(
      [],
      n ? `Found ${target}.` : `${target} is absent from the tree.`,
      n ? [n.id] : [],
      graph(),
    );
  } else if (id === "bfs" || id === "dfs") {
    if (tokens.length > 25 || tokens.some((t) => !/^\d{1,2}-\d{1,2}$/.test(t)))
      throw Error("Enter up to 25 edges in the form 0-1, 1-2.");
    const edges = tokens.map((t) => t.split("-").map(Number)),
      nodeIds = [...new Set(edges.flat())];
    if (nodeIds.length > 16) throw Error("Use at most 16 nodes.");
    const graph = {
      nodes: nodeIds.map((n) => ({ id: n, label: String(n) })),
      edges,
    };
    const start =
      options.value === "" || options.value == null
        ? nodeIds[0]
        : Number(options.value);
    if (!nodeIds.includes(start))
      throw Error("Start at a node that exists in the graph.");
    const neighbors = new Map(nodeIds.map((node) => [node, []]));
    for (const [a, b] of edges) {
      neighbors.get(a).push(b);
      neighbors.get(b).push(a);
    }
    const seen = new Set(),
      queued = new Set([start]),
      frontier = [start],
      order = [];
    let head = 0;
    add([], `Start at node ${start}.`, [start], graph);
    while (head < frontier.length) {
      const node = id === "bfs" ? frontier[head++] : frontier.pop();
      if (seen.has(node)) continue;
      seen.add(node);
      order.push(node);
      const adjacent =
        id === "bfs" ? neighbors.get(node) : [...neighbors.get(node)].reverse();
      for (const next of adjacent) {
        if (seen.has(next) || (id === "bfs" && queued.has(next))) continue;
        frontier.push(next);
        if (id === "bfs") queued.add(next);
      }
      const remaining = frontier.slice(head).filter((n) => !seen.has(n));
      add(
        order,
        `Visit ${node}. Frontier: ${[...new Set(remaining)].join(", ") || "empty"}.`,
        [node],
        graph,
      );
    }
  } else if (["fifo", "lru"].includes(id)) {
    const a = values(),
      frames = [],
      used = new Map(),
      capacity = integer(options.value ?? 3, 1, 8, "Use 1–8 frames.");
    let misses = 0;
    a.forEach((page, i) => {
      const hit = frames.includes(page);
      let evicted;
      if (!hit) {
        misses++;
        if (frames.length === capacity) {
          const index =
            id === "fifo"
              ? 0
              : frames.reduce(
                  (min, value, j) =>
                    used.get(value) < used.get(frames[min]) ? j : min,
                  0,
                );
          [evicted] = frames.splice(index, 1);
        }
        frames.push(page);
      }
      used.set(page, i);
      add(
        frames,
        `Page ${page}: ${hit ? "hit" : "fault"}${evicted === undefined ? "" : ", evict " + evicted}. Total faults: ${misses}.`,
        [frames.indexOf(page)],
      );
    });
  } else if (["fcfs", "sjf", "rr"].includes(id)) {
    if (tokens.length > 8 || tokens.some((t) => !/^\d{1,2}:\d{1,2}$/.test(t)))
      throw Error("Enter up to 8 jobs as arrival:burst, for example 0:5, 1:3.");
    const future = tokens
      .map((t, index) => {
        const [arrival, burst] = t.split(":").map(Number);
        if (burst < 1 || burst > 20)
          throw Error("Use burst times between 1 and 20.");
        return { id: index + 1, arrival, remaining: burst };
      })
      .sort((a, b) => a.arrival - b.arrival);
    const quantum =
      id === "rr"
        ? integer(options.value ?? 2, 1, 20, "Use a quantum between 1 and 20.")
        : 20;
    const ready = [],
      timeline = [];
    let time = 0;
    const admit = () => {
      while (future.length && future[0].arrival <= time)
        ready.push(future.shift());
    };
    while (future.length || ready.length) {
      admit();
      if (!ready.length) {
        const next = future[0].arrival;
        timeline.push(`Idle · ${time}–${next}`);
        time = next;
        add(timeline, "No jobs are ready.", [timeline.length - 1]);
        admit();
      }
      if (id === "sjf")
        ready.sort(
          (a, b) =>
            a.remaining - b.remaining || a.arrival - b.arrival || a.id - b.id,
        );
      const job = ready.shift(),
        duration = Math.min(quantum, job.remaining),
        end = time + duration;
      timeline.push(`P${job.id} · ${time}–${end}`);
      job.remaining -= duration;
      time = end;
      admit();
      if (job.remaining) ready.push(job);
      add(
        timeline,
        `P${job.id} ${job.remaining ? `has ${job.remaining} units left and returns to the ready queue` : "finishes"} at time ${time}.`,
        [timeline.length - 1],
      );
    }
  } else if (id === "join") {
    const left = [
      { id: 1, name: "Ada" },
      { id: 2, name: "Lin" },
      { id: 3, name: "Sam" },
    ];
    const right = [
      { id: 1, course: "Algorithms" },
      { id: 1, course: "Databases" },
      { id: 2, course: "Networks" },
    ];
    const output = [];
    add(
      ["1 Ada", "2 Lin", "3 Sam", "1 Algorithms", "1 Databases", "2 Networks"],
      "Match Students.id with Enrollments.student_id.",
    );
    for (const student of left) {
      const matches = right.filter((course) => course.id === student.id);
      for (const match of matches)
        output.push(`${student.name} → ${match.course}`);
      if (!matches.length && options.operation === "left")
        output.push(`${student.name} → NULL`);
      add(
        output,
        `Check ${student.name}: ${matches.length} matching row(s).`,
        matches.length ? [output.length - 1] : [],
      );
    }
  } else if (id === "er") {
    const graph = {
      nodes: [
        { id: 0, label: "Students" },
        { id: 1, label: "Enrollments" },
        { id: 2, label: "Courses" },
      ],
      edges: [
        [0, 1],
        [1, 2],
      ],
    };
    add(
      ["Students: student_id (PK)", "Courses: course_id (PK)"],
      "Identify the entities and their primary keys.",
      [0, 2],
      graph,
    );
    add(
      ["Enrollments: student_id (FK), course_id (FK)"],
      "An enrollment connects one student to one course.",
      [1],
      graph,
    );
    add(
      ["Student 1 → many enrollments", "Course 1 → many enrollments"],
      "The junction table represents the many-to-many relationship.",
      [0, 1, 2],
      graph,
    );
  } else {
    const domain = (options.domain || "example.com").trim();
    if (
      ["dns", "http", "packet"].includes(id) &&
      !/^[a-zA-Z0-9][a-zA-Z0-9.-]{0,98}$/.test(domain)
    )
      throw Error("Enter a hostname such as example.com.");
    const sequences = {
      normal: [
        [
          "Raw record",
          "A student record contains a repeating list of courses.",
        ],
        [
          "First normal form",
          "Create one row per student and course, with atomic values.",
        ],
        [
          "Second normal form",
          "Move student names and course titles out of the enrollment table because they depend on only part of the composite key.",
        ],
        [
          "Third normal form",
          "If a course determines an instructor ID and the ID determines a name, move instructor names to an Instructors table.",
        ],
      ],
      osi: [
        ["Application", "The application creates an HTTP message."],
        ["Presentation", "The sender represents data using a shared format."],
        ["Session", "The systems coordinate the conversation."],
        [
          "Transport",
          "Transport gives an application a communication channel.",
        ],
        ["Network", "IP addressing guides forwarding between networks."],
        ["Data link", "A frame carries the packet across one local link."],
        ["Physical", "Signals carry bits over the medium."],
      ],
      packet: [
        [
          "Sender",
          `Create an IP packet addressed to ${domain}’s resolved address.`,
        ],
        [
          "Local link",
          "Put the packet inside a frame addressed to the next hop.",
        ],
        [
          "Router",
          "Inspect the IP destination, decrement TTL and forward on the next link.",
        ],
        [
          "Receiver",
          "Deliver the packet payload to the appropriate transport protocol.",
        ],
      ],
      dns: [
        ["Browser", `Request an address for ${domain}.`],
        [
          "Recursive resolver",
          "Check for a cached record. This example follows a cache miss.",
        ],
        ["Root server", "Return a referral to the top-level domain servers."],
        [
          "TLD server",
          "Return a referral to the authoritative servers for the domain.",
        ],
        [
          "Authoritative server",
          "Return the record or an authoritative negative answer.",
        ],
        [
          "Browser",
          "Use the returned address. The resolver caches according to TTL.",
        ],
      ],
      http: [
        [
          "Connect",
          `Resolve ${domain}, open the connection and perform a TLS handshake for HTTPS.`,
        ],
        ["Request", `Send GET / with Host: ${domain}.`],
        ["Server", "Route the request and prepare a response."],
        ["Response", "Return a status, headers and optional body."],
        [
          "Browser",
          "Read status and headers and render a usable response body.",
        ],
      ],
    };
    const sequence = sequences[id];
    if (!sequence) throw Error("Unknown visualizer.");
    sequence.forEach(([, explanation], index) =>
      add(
        sequence.map((step) => step[0]),
        explanation,
        [index],
      ),
    );
  }
  return steps;
}
