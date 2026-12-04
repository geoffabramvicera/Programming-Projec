const express = require('express');

const app = express();
const PORT = 3000;

// Allows Express to read JSON request bodies
app.use(express.json());

// Temporary storage for our todos
let todos = [
    { id: 1, title: 'Learn JavaScript', completed: false },
    { id: 2, title: 'Learn Node.js', completed: false }
];

let nextId = 3;


// GET /todos
// Retrieve all todos
app.get('/todos', (req, res) => {
    res.json(todos);
});


// GET /todos/:id
// Retrieve one todo using its ID
app.get('/todos/:id', (req, res) => {
    const id = Number(req.params.id);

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
app.post('/todos', (req, res) => {
    const { title } = req.body;

    if (!title) {
        return res.status(400).json({
            error: 'Title is required'
        });
    }

    const newTodo = {
        id: nextId++,
        title: title,
        completed: false
    };

    todos.push(newTodo);

    res.status(201).json(newTodo);
});


// PUT /todos/:id
// Update an existing todo
app.put('/todos/:id', (req, res) => {
    const id = Number(req.params.id);

    const todoIndex = todos.findIndex(todo => todo.id === id);

    if (todoIndex === -1) {
        return res.status(404).json({
            error: 'Todo not found'
        });
    }

    const { title, completed } = req.body;

    if (typeof title !== 'string' || typeof completed !== 'boolean') {
        return res.status(400).json({
            error: 'Title and completed are required'
        });
    }

    todos[todoIndex] = {
        id: id,
        title: title,
        completed: completed
    };

    res.json(todos[todoIndex]);
});


// DELETE /todos/:id
// Delete an existing todo
app.delete('/todos/:id', (req, res) => {
    const id = Number(req.params.id);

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


// Start the server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});