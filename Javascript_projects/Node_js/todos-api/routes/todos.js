const express = require('express');

const router = express.Router();

let todos = [
    { id: 1, title: 'Learn JavaScript', completed: false },
    { id: 2, title: 'Learn Node.js', completed: false }
];

let nextId = 3;

// Convert the :id URL parameter into a positive integer.
// Returns null when the value is not a valid ID.
function parseTodoId(rawId) {
    // Only digits are allowed: "12" is valid, but "abc", "0x10" and "1.5" are not
    if (!/^\d+$/.test(rawId)) {
        return null;
    }

    const id = Number(rawId);

    // Reject 0, negative numbers, and numbers too large to compare safely
    if (!Number.isSafeInteger(id) || id < 1) {
        return null;
    }

    return id;
}


// GET /todos
// Retrieve all todos
router.get('/', (req, res) => {
    res.json(todos);
});


// GET /todos/:id
// Retrieve one todo using its ID
router.get('/:id', (req, res) => {
    const id = parseTodoId(req.params.id);

    if (id === null) {
        return res.status(400).json({
            error: 'Todo id must be a positive integer'
        });
    }

    const todo = todos.find(todo => todo.id === id);

    if (!todo) {
        return res.status(404).json({
            error: 'Todo not found'
        });
    }

    res.json(todo);
});


// POST /todos
// Create a new todo
router.post('/', (req, res) => {
    const { title } = req.body || {};

    if (typeof title !== 'string' || title.trim() === '') {
        return res.status(400).json({
            error: 'Title must be a non-empty string'
        });
    }

    const newTodo = {
        id: nextId++,
        title: title.trim(),
        completed: false
    };

    todos.push(newTodo);

    res.status(201).json(newTodo);
});


// PUT /todos/:id
// Update an existing todo
router.put('/:id', (req, res) => {
    const id = parseTodoId(req.params.id);

    if (id === null) {
        return res.status(400).json({
            error: 'Todo id must be a positive integer'
        });
    }

    const todoIndex = todos.findIndex(todo => todo.id === id);

    if (todoIndex === -1) {
        return res.status(404).json({
            error: 'Todo not found'
        });
    }

    // req.body is undefined when the request has no JSON body,
    // so fall back to an empty object before destructuring.
    const { title, completed } = req.body || {};

    // Existing type check (unchanged)
    if (typeof title !== 'string' || typeof completed !== 'boolean') {
        return res.status(400).json({
            error: 'Title and completed are required'
        });
    }

    // New: reject empty and whitespace-only titles
    if (title.trim() === '') {
        return res.status(400).json({
            error: 'Title must not be empty'
        });
    }

    todos[todoIndex] = {
        id: id,
        title: title.trim(),
        completed: completed
    };

    res.json(todos[todoIndex]);
});


// DELETE /todos/:id
// Delete an existing todo
router.delete('/:id', (req, res) => {
    const id = parseTodoId(req.params.id);

    if (id === null) {
        return res.status(400).json({
            error: 'Todo id must be a positive integer'
        });
    }

    const todoIndex = todos.findIndex(todo => todo.id === id);

    if (todoIndex === -1) {
        return res.status(404).json({
            error: 'Todo not found'
        });
    }

    const deletedTodo = todos.splice(todoIndex, 1)[0];

    res.json({
        message: 'Todo deleted successfully',
        todo: deletedTodo
    });
});


module.exports = router;
