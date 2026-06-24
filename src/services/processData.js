function dfs(node, graph, visited, component) {
    visited.add(node);
    component.push(node);

    const neighbors = graph[node] || [];

    for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
            dfs(neighbor, graph, visited, component);
        }
    }
}

function hasCycleDFS(node, graph, visited, pathVisited) {
    visited.add(node);
    pathVisited.add(node);

    const neighbors = graph[node] || [];

    for (const next of neighbors) {

        if (!visited.has(next)) {

            if (hasCycleDFS(next, graph, visited, pathVisited)) {
                return true;
            }

        } else if (pathVisited.has(next)) {
            return true;
        }
    }

    pathVisited.delete(node);

    return false;
}

function detectCycle(component, graph) {

    const visited = new Set();
    const pathVisited = new Set();

    for (const node of component) {

        if (!visited.has(node)) {

            if (
                hasCycleDFS(
                    node,
                    graph,
                    visited,
                    pathVisited
                )
            ) {
                return true;
            }
        }
    }

    return false;
}

function findComponentRoot(component, childNodes) {

    const roots = [];

    for (const node of component) {
        if (!childNodes.has(node)) {
            roots.push(node);
        }
    }

    if (roots.length > 0) {
        roots.sort();
        return roots[0];
    }

    return [...component].sort()[0];
}

function buildTree(node, graph) {

    const result = {};

    for (const child of (graph[node] || [])) {
        result[child] = buildTree(child, graph);
    }

    return result;
}

function calculateDepth(node, graph) {

    const children = graph[node] || [];

    if (children.length === 0) {
        return 1;
    }

    let maxDepth = 0;

    for (const child of children) {
        maxDepth = Math.max(
            maxDepth,
            calculateDepth(child, graph)
        );
    }

    return 1 + maxDepth;
}

function processData(data) {

    const invalidEntries = [];
    const duplicateEdges = [];

    const pattern = /^[A-Z]->[A-Z]$/;

    const seenEdges = new Set();
    const parentMap = new Map();

    const graph = {};
    const undirected = {};

    const nodes = new Set();
    const childNodes = new Set();

    for (let entry of data) {

        entry = entry.trim();

        if (!pattern.test(entry)) {
            invalidEntries.push(entry);
            continue;
        }

        const [parent, child] = entry.split("->");

        if (parent === child) {
            invalidEntries.push(entry);
            continue;
        }

        if (seenEdges.has(entry)) {

            if (!duplicateEdges.includes(entry)) {
                duplicateEdges.push(entry);
            }

            continue;
        }

        seenEdges.add(entry);

        if (parentMap.has(child)) {
            continue;
        }

        parentMap.set(child, parent);

        if (!graph[parent]) {
            graph[parent] = [];
        }

        if (!graph[child]) {
            graph[child] = [];
        }

        graph[parent].push(child);

        if (!undirected[parent]) {
            undirected[parent] = [];
        }

        if (!undirected[child]) {
            undirected[child] = [];
        }

        undirected[parent].push(child);
        undirected[child].push(parent);

        nodes.add(parent);
        nodes.add(child);

        childNodes.add(child);
    }

    const visited = new Set();
    const components = [];

    for (const node of nodes) {

        if (!visited.has(node)) {

            const component = [];

            dfs(
                node,
                undirected,
                visited,
                component
            );

            component.sort();

            components.push(component);
        }
    }

    const hierarchies = [];

    let totalTrees = 0;
    let totalCycles = 0;

    let largestTreeRoot = "";
    let largestDepth = -1;

    for (const component of components) {

        const root = findComponentRoot(
            component,
            childNodes
        );

        const cycleExists = detectCycle(
            component,
            graph
        );

        if (cycleExists) {

            totalCycles++;

            hierarchies.push({
                root,
                tree: {},
                has_cycle: true
            });

        } else {

            totalTrees++;

            const tree = {};
            tree[root] = buildTree(
                root,
                graph
            );

            const depth = calculateDepth(
                root,
                graph
            );

            if (
                depth > largestDepth ||
                (
                    depth === largestDepth &&
                    (
                        largestTreeRoot === "" ||
                        root < largestTreeRoot
                    )
                )
            ) {
                largestDepth = depth;
                largestTreeRoot = root;
            }

            hierarchies.push({
                root,
                tree,
                depth
            });
        }
    }

    return {
        user_id: "aniket_24042004",
        email_id: "aniket0110.be23@chitkara.edu.in",
        college_roll_number: "2310990110",

        hierarchies,

        invalid_entries: invalidEntries,
        duplicate_edges: duplicateEdges,

        summary: {
            total_trees: totalTrees,
            total_cycles: totalCycles,
            largest_tree_root: largestTreeRoot
        }
    };
}

module.exports = processData;