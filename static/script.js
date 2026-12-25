const $ = id => document.getElementById(id);

let currentModule = "sorting";
let busy = false;

let arrayData = [45, 12, 78, 23, 9, 56];
let linkedList = [];
let stackData = [];
let queueData = [];

let graphEdges = [];
let graphNodes = [];

let binaryRoot = null;
let avlRoot = null;

const sleep = ms =>
    new Promise(resolve => setTimeout(resolve, ms));


// =====================================
// NAVIGATION
// =====================================

const descriptions = {
    sorting: "Visualize sorting algorithms step by step.",
    searching: "Find elements using Linear and Binary Search.",
    array: "Perform array operations.",
    linkedlist: "Explore linked list operations.",
    stack: "Learn LIFO stack operations.",
    queue: "Explore FIFO queue operations.",
    graph: "Explore graph traversal and spanning trees.",
    tree: "Explore Binary Search Tree operations.",
    avl: "Explore self-balancing AVL trees."
};

document.querySelectorAll(".nav-btn").forEach(btn => {

    btn.addEventListener("click", () => {

        if (busy) return;

        document.querySelectorAll(".nav-btn")
            .forEach(b => b.classList.remove("active"));

        btn.classList.add("active");

        currentModule = btn.dataset.module;

        $("moduleTitle").textContent =
            btn.textContent + " Visualizer";

        $("moduleDescription").textContent =
            descriptions[currentModule];

        renderModule();

    });

});


// =====================================
// COMMON FUNCTIONS
// =====================================

function card(title, controls, display, extra = "") {

    $("moduleContent").innerHTML = `
        <div class="module-card">
            <h3>${title}</h3>

            <div class="controls">${controls}</div>

            ${display}

            ${extra}
        </div>
    `;

}

function message(text) {

    const el = $("status");

    if (el) el.textContent = text;

}

function parseNumbers(id) {

    const values = $(id).value.split(",").map(x => Number(x.trim()));

    if (
        !values.length ||
        values.length > 50 ||
        values.some(x => !Number.isFinite(x))
    ) {
        alert("Enter 1 to 50 valid numbers.");
        return null;
    }

    return values;

}

function displayBars(arr, active = [], sorted = false) {

    const max = Math.max(...arr.map(Math.abs), 1);

    $("bars").innerHTML = arr.map((value, i) => `

        <div class="bar ${active.includes(i) ? "active" : ""} ${sorted ? "sorted" : ""}"
             style="height:${Math.max(8, Math.abs(value) / max * 95)}%"
             title="${value}">
            ${value}
        </div>

    `).join("");

}


// =====================================
// MODULE ROUTER
// =====================================

function renderModule() {

    switch (currentModule) {

        case "sorting":
            sortingUI();
            break;

        case "searching":
            searchingUI();
            break;

        case "array":
            arrayUI();
            break;

        case "linkedlist":
            linkedListUI();
            break;

        case "stack":
            stackUI();
            break;

        case "queue":
            queueUI();
            break;

        case "graph":
            graphUI();
            break;

        case "tree":
            treeUI();
            break;

        case "avl":
            avlUI();
            break;

    }

}


// =====================================
// SORTING
// =====================================

function sortingUI() {

    card("Sorting Visualizer", `

        <input id="sortInput" value="${arrayData.join(", ")}">

        <select id="sortAlgorithm">
            <option value="bubble">Bubble Sort</option>
            <option value="selection">Selection Sort</option>
            <option value="insertion">Insertion Sort</option>
            <option value="merge">Merge Sort</option>
            <option value="quick">Quick Sort</option>
        </select>

        <button class="action-btn" id="sortBtn">Sort Array</button>

        <button class="secondary-btn" id="randomBtn">Random Array</button>

    `, `

        <div class="visualization">
            <div id="bars"></div>
        </div>

        <p class="status" id="status">Ready to sort.</p>

        <div class="stats">
            <div class="stat-box">Comparisons: <strong id="comparisons">0</strong></div>
            <div class="stat-box">Swaps: <strong id="swaps">0</strong></div>
            <div class="stat-box">Time: <strong id="time">0 ms</strong></div>
        </div>

    `);

    displayBars(arrayData);

    $("randomBtn").onclick = () => {

        arrayData = Array.from(
            { length: 8 },
            () => Math.floor(Math.random() * 90) + 1
        );

        $("sortInput").value = arrayData.join(", ");

        displayBars(arrayData);

    };

    $("sortBtn").onclick = sortArray;

}


async function sortArray() {

    const arr = parseNumbers("sortInput");

    if (!arr) return;

    busy = true;

    try {

        const response = await fetch("/api/sort", {

            method: "POST",

            headers: { "Content-Type": "application/json" },

            body: JSON.stringify({
                data: arr,
                algorithm: $("sortAlgorithm").value
            })

        });

        const result = await response.json();

        if (!response.ok) throw new Error(result.error);

        for (const step of result.steps) {

            displayBars(step.array, step.active || []);

            message(step.action);

            await sleep(250);

        }

        arrayData = result.sorted;

        displayBars(arrayData, [], true);

        $("comparisons").textContent = result.comparisons;
        $("swaps").textContent = result.swaps;
        $("time").textContent = result.execution_time + " ms";

        message("Sorting completed successfully!");

    }

    catch (e) {
        alert(e.message);
    }

    finally {
        busy = false;
    }

}


// =====================================
// SEARCHING
// =====================================

function searchingUI() {

    card("Searching Visualizer", `

        <input id="searchArray" value="45, 12, 78, 23, 9, 56">

        <input id="target" type="number" placeholder="Target value">

        <select id="searchAlgorithm">
            <option value="linear">Linear Search</option>
            <option value="binary">Binary Search</option>
        </select>

        <button class="action-btn" id="searchBtn">Search</button>

    `, `

        <div class="visualization">
            <div id="bars"></div>
        </div>

        <p class="status" id="status">Enter target to search.</p>

        <div class="stats">
            <div class="stat-box">Comparisons: <strong id="comparisons">0</strong></div>
            <div class="stat-box">Result: <strong id="result">None</strong></div>
        </div>

    `);

    const initial = parseNumbers("searchArray") || [];

    displayBars(initial);

    $("searchBtn").onclick = searchArray;

}


async function searchArray() {

    const arr = parseNumbers("searchArray");

    const target = Number($("target").value);

    if (!arr || $("target").value === "" || !Number.isFinite(target)) return;

    busy = true;

    try {

        const response = await fetch("/api/search", {

            method: "POST",

            headers: { "Content-Type": "application/json" },

            body: JSON.stringify({
                data: arr,
                target,
                algorithm: $("searchAlgorithm").value
            })

        });

        const result = await response.json();

        if (!response.ok) throw new Error(result.error);

        for (const step of result.steps) {

            displayBars(step.array, step.active);

            message(step.action);

            await sleep(500);

        }

        $("comparisons").textContent = result.comparisons;

        $("result").textContent = result.found
            ? "Found at index " + result.index
            : "Not Found";

        message(result.found ? "Element found!" : "Element not found.");

    }

    catch (e) {
        alert(e.message);
    }

    finally {
        busy = false;
    }

}


// =====================================
// ARRAY
// =====================================

function arrayUI() {

    card("Array Operations", `

        <input id="arrayValue" type="number" placeholder="Value">

        <input id="arrayIndex" type="number" placeholder="Index">

        <button class="action-btn" id="insertArray">Insert</button>

        <button class="action-btn" id="deleteArray">Delete</button>

        <button class="action-btn" id="updateArray">Update</button>

        <button class="secondary-btn" id="accessArray">Access</button>

        <button class="secondary-btn" id="traverseArray">Traverse</button>

    `, `

        <div class="array-display" id="arrayDisplay"></div>

        <p class="status" id="status">Array initialized.</p>

    `);

    renderArray();

    $("insertArray").onclick = () => {

        const value = getValue("arrayValue");
        const index = getIndex();

        if (value === null || index === null) return;

        if (arrayData.length >= 50 || index > arrayData.length) {
            message("Invalid index or array limit reached.");
            return;
        }

        arrayData.splice(index, 0, value);

        renderArray();
        message("Element inserted.");

    };

    $("deleteArray").onclick = () => {

        const index = getIndex();

        if (index === null || index >= arrayData.length) {
            message("Invalid index.");
            return;
        }

        arrayData.splice(index, 1);

        renderArray();
        message("Element deleted.");

    };

    $("updateArray").onclick = () => {

        const value = getValue("arrayValue");
        const index = getIndex();

        if (value === null || index === null) return;

        if (index >= arrayData.length) {
            message("Invalid index.");
            return;
        }

        arrayData[index] = value;

        renderArray();
        message("Element updated.");

    };

    $("accessArray").onclick = () => {

        const index = getIndex();

        if (index === null || index >= arrayData.length) {
            message("Invalid index.");
            return;
        }

        message("Value at index " + index + " = " + arrayData[index]);

    };

    $("traverseArray").onclick = () => {

        message("Array: " + arrayData.join(" → "));

    };

}


function renderArray() {

    $("arrayDisplay").innerHTML = arrayData.map(
        (v, i) => `<div class="item">${v}<br><small>${i}</small></div>`
    ).join("");

}


// =====================================
// COMMON INPUT HELPERS
// =====================================

function getValue(id) {

    const input = $(id);

    if (input.value.trim() === "") {
        alert("Enter a value.");
        return null;
    }

    const value = Number(input.value);

    if (!Number.isFinite(value)) {
        alert("Invalid value.");
        return null;
    }

    return value;

}

function getIndex() {

    const value = $("arrayIndex").value;

    if (value.trim() === "" || !Number.isInteger(Number(value)) || Number(value) < 0) {
        alert("Enter a valid non-negative index.");
        return null;
    }

    return Number(value);

}


// =====================================
// LINKED LIST
// =====================================

function linkedListUI() {

    card("Linked List Operations", `

        <input id="listValue" type="number" placeholder="Value">

        <button class="action-btn" id="listInsert">Insert End</button>

        <button class="secondary-btn" id="listStart">Insert Start</button>

        <button class="danger-btn" id="listDelete">Delete Value</button>

        <button class="secondary-btn" id="listSearch">Search</button>

        <button class="secondary-btn" id="listTraverse">Traverse</button>

    `, `

        <div class="list-display" id="listDisplay"></div>

        <p class="status" id="status">Linked list initialized.</p>

    `);

    renderList();

    $("listInsert").onclick = () => {

        const v = getValue("listValue");

        if (v === null) return;

        if (linkedList.length >= 50) {
            message("Linked list limit reached.");
            return;
        }

        linkedList.push(v);

        renderList();
        message("Node inserted at end.");

    };

    $("listStart").onclick = () => {

        const v = getValue("listValue");

        if (v === null) return;

        if (linkedList.length >= 50) {
            message("Linked list limit reached.");
            return;
        }

        linkedList.unshift(v);

        renderList();
        message("Node inserted at start.");

    };

    $("listDelete").onclick = () => {

        const v = getValue("listValue");

        if (v === null) return;

        const i = linkedList.indexOf(v);

        if (i === -1) {
            message("Value not found.");
            return;
        }

        linkedList.splice(i, 1);

        renderList();
        message("Node deleted.");

    };

    $("listSearch").onclick = () => {

        const v = getValue("listValue");

        if (v === null) return;

        const i = linkedList.indexOf(v);

        message(i >= 0 ? "Found at position " + i : "Not found.");

    };

    $("listTraverse").onclick = () => {

        message(linkedList.length
            ? linkedList.join(" → ") + " → NULL"
            : "List is empty.");

    };

}


function renderList() {

    $("listDisplay").innerHTML = linkedList.length
        ? linkedList.map((v, i) =>
            `<div class="node">${v}</div>${i < linkedList.length - 1 ? "→" : "→ NULL"}`
          ).join("")
        : "HEAD → NULL";

}


// =====================================
// STACK
// =====================================

function stackUI() {

    card("Stack Operations (LIFO)", `

        <input id="stackValue" type="number" placeholder="Value">

        <button class="action-btn" id="push">Push</button>

        <button class="danger-btn" id="pop">Pop</button>

        <button class="secondary-btn" id="peek">Peek</button>

        <button class="secondary-btn" id="stackEmpty">Is Empty</button>

        <button class="secondary-btn" id="stackDisplay">Display</button>

    `, `

        <div class="stack-display" id="stackDisplayArea"></div>

        <p class="status" id="status">Stack initialized.</p>

    `);

    renderStack();

    $("push").onclick = () => {

        const v = getValue("stackValue");

        if (v === null) return;

        if (stackData.length >= 50) {
            message("Stack overflow!");
            return;
        }

        stackData.push(v);

        renderStack();
        message("Pushed: " + v);

    };

    $("pop").onclick = () => {

        if (!stackData.length) {
            message("Stack Underflow!");
            return;
        }

        message("Popped: " + stackData.pop());

        renderStack();

    };

    $("peek").onclick = () => {

        message(stackData.length
            ? "Top element: " + stackData[stackData.length - 1]
            : "Stack is empty.");

    };

    $("stackEmpty").onclick = () => {

        message(stackData.length === 0
            ? "Stack is empty."
            : "Stack is not empty.");

    };

    $("stackDisplay").onclick = () => {

        message("Stack: " + stackData.join(" → "));

    };

}


function renderStack() {

    $("stackDisplayArea").innerHTML = stackData.length
        ? stackData.map(v => `<div class="item">${v}</div>`).join("")
        : "Stack is empty";

}


// =====================================
// QUEUE
// =====================================

function queueUI() {

    card("Queue Operations (FIFO)", `

        <input id="queueValue" type="number" placeholder="Value">

        <button class="action-btn" id="enqueue">Enqueue</button>

        <button class="danger-btn" id="dequeue">Dequeue</button>

        <button class="secondary-btn" id="front">Front</button>

        <button class="secondary-btn" id="queueEmpty">Is Empty</button>

        <button class="secondary-btn" id="queueDisplayBtn">Display</button>

    `, `

        <div class="queue-display" id="queueDisplay"></div>

        <p class="status" id="status">Queue initialized.</p>

    `);

    renderQueue();

    $("enqueue").onclick = () => {

        const v = getValue("queueValue");

        if (v === null) return;

        if (queueData.length >= 50) {
            message("Queue limit reached.");
            return;
        }

        queueData.push(v);

        renderQueue();
        message("Enqueued: " + v);

    };

    $("dequeue").onclick = () => {

        if (!queueData.length) {
            message("Queue Underflow!");
            return;
        }

        message("Dequeued: " + queueData.shift());

        renderQueue();

    };

    $("front").onclick = () => {

        message(queueData.length
            ? "Front element: " + queueData[0]
            : "Queue is empty.");

    };

    $("queueEmpty").onclick = () => {

        message(queueData.length === 0
            ? "Queue is empty."
            : "Queue is not empty.");

    };

    $("queueDisplayBtn").onclick = () => {

        message("Queue: " + queueData.join(" → "));

    };

}


function renderQueue() {

    $("queueDisplay").innerHTML = queueData.length
        ? queueData.map(v => `<div class="item">${v}</div>`).join("")
        : "Queue is empty";

}


// =====================================
// GRAPH
// =====================================

function graphUI() {

    card("Graph Algorithms", `

        <input id="graphNodesInput" placeholder="Nodes: A,B,C,D" value="A,B,C,D">

        <input id="graphEdgesInput" placeholder="Edges: A-B-4,B-C-3,C-D-2" value="A-B-4,B-C-3,C-D-2,A-D-5">

        <button class="action-btn" id="createGraph">Create Graph</button>

        <button class="secondary-btn" id="bfs">BFS</button>

        <button class="secondary-btn" id="dfs">DFS</button>

        <button class="secondary-btn" id="spanning">Spanning Tree</button>

        <button class="secondary-btn" id="mst">Minimum Spanning Tree</button>

    `, `

        <div class="graph-display" id="graphDisplay"></div>

        <p class="status" id="status">Create a graph to begin.</p>

    `);

    $("createGraph").onclick = createGraph;

    $("bfs").onclick = () => graphTraversal("bfs");

    $("dfs").onclick = () => graphTraversal("dfs");

    $("spanning").onclick = () => graphSpanning(false);

    $("mst").onclick = () => graphSpanning(true);

    createGraph();

}


function createGraph() {

    graphNodes = $("graphNodesInput").value
        .split(",")
        .map(x => x.trim())
        .filter(Boolean);

    graphEdges = [];

    if (!graphNodes.length || graphNodes.length > 20 ||
        new Set(graphNodes).size !== graphNodes.length) {
        message("Enter 1–20 unique nodes.");
        return;
    }

    const input = $("graphEdgesInput").value.trim();

    if (input) {

        for (const part of input.split(",")) {

            const p = part.trim().split("-");

            if (p.length !== 3 ||
                !graphNodes.includes(p[0]) ||
                !graphNodes.includes(p[1]) ||
                !Number.isFinite(Number(p[2])) ||
                Number(p[2]) < 0) {

                message("Invalid edge. Use A-B-4 format.");
                return;
            }

            graphEdges.push({
                u: p[0],
                v: p[1],
                w: Number(p[2])
            });

        }

    }

    drawGraph(graphEdges);

    message("Graph created.");

}


function drawGraph(edges) {

    const box = $("graphDisplay");

    const n = graphNodes.length;

    if (!n) {
        box.innerHTML = "No graph.";
        return;
    }

    const positions = {};

    graphNodes.forEach((node, i) => {

        const angle = 2 * Math.PI * i / n - Math.PI / 2;

        positions[node] = {
            x: 250 + 180 * Math.cos(angle),
            y: 150 + 110 * Math.sin(angle)
        };

    });

    let svg = `<svg viewBox="0 0 500 300">`;

    edges.forEach(e => {

        const a = positions[e.u];
        const b = positions[e.v];

        svg += `
            <line x1="${a.x}" y1="${a.y}"
                  x2="${b.x}" y2="${b.y}"/>

            <text x="${(a.x+b.x)/2}"
                  y="${(a.y+b.y)/2 - 5}">
                ${e.w}
            </text>
        `;

    });

    graphNodes.forEach(node => {

        const p = positions[node];

        svg += `
            <circle cx="${p.x}" cy="${p.y}" r="19"/>
            <text x="${p.x}" y="${p.y + 5}">${node}</text>
        `;

    });

    svg += "</svg>";

    box.innerHTML = svg;

}


function adjacency() {

    const adj = {};

    graphNodes.forEach(n => adj[n] = []);

    graphEdges.forEach(e => {

        adj[e.u].push(e.v);
        adj[e.v].push(e.u);

    });

    return adj;

}


function graphTraversal(type) {

    if (!graphNodes.length) return;

    const adj = adjacency();

    const start = graphNodes[0];

    const visited = new Set();
    const order = [];

    if (type === "bfs") {

        const queue = [start];

        visited.add(start);

        while (queue.length) {

            const node = queue.shift();

            order.push(node);

            for (const next of adj[node]) {

                if (!visited.has(next)) {

                    visited.add(next);
                    queue.push(next);

                }

            }

        }

    } else {

        function dfs(node) {

            visited.add(node);
            order.push(node);

            for (const next of adj[node]) {

                if (!visited.has(next)) {
                    dfs(next);
                }

            }

        }

        dfs(start);

    }

    message(type.toUpperCase() + " Traversal: " + order.join(" → "));

}


function graphSpanning(minimum) {

    if (!graphNodes.length) return;

    let edges = [...graphEdges];

    if (minimum) {

        edges.sort((a, b) => a.w - b.w);

    }

    const parent = {};

    graphNodes.forEach(n => parent[n] = n);

    function find(x) {

        if (parent[x] !== x) {
            parent[x] = find(parent[x]);
        }

        return parent[x];

    }

    const result = [];

    for (const e of edges) {

        const a = find(e.u);
        const b = find(e.v);

        if (a !== b) {

            parent[a] = b;
            result.push(e);

        }

        if (result.length === graphNodes.length - 1) break;

    }

    const connected = graphNodes.every(n => find(n) === find(graphNodes[0]));

    if (!connected) {
        message("Graph is disconnected. No spanning tree exists.");
        drawGraph([]);
        return;
    }

    drawGraph(result);

    const total = result.reduce((s, e) => s + e.w, 0);

    message(
        (minimum ? "Minimum Spanning Tree (Kruskal)" : "Spanning Tree")
        + ": " + result.map(e => `${e.u}-${e.v}`).join(", ")
        + " | Total weight: " + total
    );

}


// =====================================
// BINARY SEARCH TREE
// =====================================

function bstInsert(root, value) {

    if (!root) return { value, left: null, right: null };

    if (value < root.value) {
        root.left = bstInsert(root.left, value);
    }

    else if (value > root.value) {
        root.right = bstInsert(root.right, value);
    }

    return root;

}


function bstDelete(root, value) {

    if (!root) return null;

    if (value < root.value) {
        root.left = bstDelete(root.left, value);
    }

    else if (value > root.value) {
        root.right = bstDelete(root.right, value);
    }

    else {

        if (!root.left) return root.right;
        if (!root.right) return root.left;

        let successor = root.right;

        while (successor.left) {
            successor = successor.left;
        }

        root.value = successor.value;

        root.right = bstDelete(root.right, successor.value);

    }

    return root;

}


function treeUI() {

    card("Binary Search Tree", `

        <input id="treeValue" type="number" placeholder="Value">

        <button class="action-btn" id="treeInsert">Insert</button>

        <button class="danger-btn" id="treeDelete">Delete</button>

        <button class="secondary-btn" id="treeSearch">Search</button>

        <button class="secondary-btn" id="inorder">Inorder</button>

        <button class="secondary-btn" id="preorder">Preorder</button>

        <button class="secondary-btn" id="postorder">Postorder</button>

    `, `

        <div class="tree-display" id="treeDisplay"></div>

        <p class="status" id="status">Binary Search Tree initialized.</p>

    `);

    drawTree(binaryRoot);

    $("treeInsert").onclick = () => {

        const v = getValue("treeValue");

        if (v === null) return;

        binaryRoot = bstInsert(binaryRoot, v);

        drawTree(binaryRoot);
        message("Inserted: " + v);

    };

    $("treeDelete").onclick = () => {

        const v = getValue("treeValue");

        if (v === null) return;

        binaryRoot = bstDelete(binaryRoot, v);

        drawTree(binaryRoot);
        message("Delete operation completed.");

    };

    $("treeSearch").onclick = () => {

        const v = getValue("treeValue");

        if (v === null) return;

        let node = binaryRoot;

        while (node && node.value !== v) {
            node = v < node.value ? node.left : node.right;
        }

        message(node ? "Value found!" : "Value not found.");

    };

    $("inorder").onclick = () => {
        message("Inorder: " + traversal(binaryRoot, "in"));
    };

    $("preorder").onclick = () => {
        message("Preorder: " + traversal(binaryRoot, "pre"));
    };

    $("postorder").onclick = () => {
        message("Postorder: " + traversal(binaryRoot, "post"));
    };

}


function traversal(root, type, arr = []) {

    if (!root) return arr;

    if (type === "pre") arr.push(root.value);

    traversal(root.left, type, arr);

    if (type === "in") arr.push(root.value);

    traversal(root.right, type, arr);

    if (type === "post") arr.push(root.value);

    return arr;

}


// =====================================
// AVL TREE
// =====================================

function height(node) {

    return node ? node.height : 0;

}


function updateHeight(node) {

    node.height = 1 + Math.max(height(node.left), height(node.right));

}


function rotateRight(y) {

    const x = y.left;
    const t = x.right;

    x.right = y;
    y.left = t;

    updateHeight(y);
    updateHeight(x);

    return x;

}


function rotateLeft(x) {

    const y = x.right;
    const t = y.left;

    y.left = x;
    x.right = t;

    updateHeight(x);
    updateHeight(y);

    return y;

}


function avlInsert(root, value) {

    if (!root) {

        return {
            value,
            left: null,
            right: null,
            height: 1
        };

    }

    if (value < root.value) {
        root.left = avlInsert(root.left, value);
    }

    else if (value > root.value) {
        root.right = avlInsert(root.right, value);
    }

    else {
        return root;
    }

    updateHeight(root);

    const balance = height(root.left) - height(root.right);

    // LL
    if (balance > 1 && value < root.left.value) {
        return rotateRight(root);
    }

    // RR
    if (balance < -1 && value > root.right.value) {
        return rotateLeft(root);
    }

    // LR
    if (balance > 1 && value > root.left.value) {
        root.left = rotateLeft(root.left);
        return rotateRight(root);
    }

    // RL
    if (balance < -1 && value < root.right.value) {
        root.right = rotateRight(root.right);
        return rotateLeft(root);
    }

    return root;

}


function avlUI() {

    card("AVL Tree Operations", `

        <input id="avlValue" type="number" placeholder="Value">

        <button class="action-btn" id="avlInsert">Insert</button>

        <button class="secondary-btn" id="avlSearch">Search</button>

        <button class="secondary-btn" id="avlInorder">Inorder</button>

        <button class="secondary-btn" id="avlPreorder">Preorder</button>

        <button class="secondary-btn" id="avlPostorder">Postorder</button>

    `, `

        <div class="tree-display" id="avlDisplay"></div>

        <p class="status" id="status">AVL Tree initialized.</p>

    `);

    drawTree(avlRoot, "avlDisplay");

    $("avlInsert").onclick = () => {

        const v = getValue("avlValue");

        if (v === null) return;

        avlRoot = avlInsert(avlRoot, v);

        drawTree(avlRoot, "avlDisplay");

        message("AVL insertion and balancing completed.");

    };

    $("avlSearch").onclick = () => {

        const v = getValue("avlValue");

        if (v === null) return;

        let node = avlRoot;

        while (node && node.value !== v) {
            node = v < node.value ? node.left : node.right;
        }

        message(node ? "Value found!" : "Value not found.");

    };

    $("avlInorder").onclick = () => {
        message("Inorder: " + traversal(avlRoot, "in"));
    };

    $("avlPreorder").onclick = () => {
        message("Preorder: " + traversal(avlRoot, "pre"));
    };

    $("avlPostorder").onclick = () => {
        message("Postorder: " + traversal(avlRoot, "post"));
    };

}


// =====================================
// TREE VISUALIZATION
// =====================================

function drawTree(root, id = "treeDisplay") {

    const box = $(id);

    if (!box) return;

    if (!root) {
        box.innerHTML = "Tree is empty.";
        return;
    }

    let nodes = [];
    let edges = [];

    function collect(node, x, y, dx) {

        if (!node) return;

        nodes.push({
            value: node.value,
            x,
            y
        });

        if (node.left) {

            edges.push({
                x1: x,
                y1: y,
                x2: x - dx,
                y2: y + 75
            });

            collect(node.left, x - dx, y + 75, dx / 2);

        }

        if (node.right) {

            edges.push({
                x1: x,
                y1: y,
                x2: x + dx,
                y2: y + 75
            });

            collect(node.right, x + dx, y + 75, dx / 2);

        }

    }

    collect(root, 500, 35, 200);

    let svg = `<svg viewBox="0 0 1000 400">`;

    edges.forEach(e => {

        svg += `
            <line x1="${e.x1}" y1="${e.y1}"
                  x2="${e.x2}" y2="${e.y2}"/>
        `;

    });

    nodes.forEach(n => {

        svg += `
            <circle cx="${n.x}" cy="${n.y}" r="20"/>
            <text x="${n.x}" y="${n.y + 5}">
                ${n.value}
            </text>
        `;

    });

    svg += "</svg>";

    box.innerHTML = svg;

}


// =====================================
// START APPLICATION
// =====================================

renderModule();