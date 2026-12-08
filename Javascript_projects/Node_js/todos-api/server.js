const express = require('express');
const todosRouter = require('./routes/todos');

const app = express();
const PORT = process.env.PORT || 3000;

// This must come before your routes
app.use(express.json());

app.use('/todos', todosRouter);


// Unknown routes: return JSON instead of Express's default HTML page
app.use((req, res) => {
    res.status(404).json({
        error: 'Route not found'
    });
});

// Error handler: must be the LAST middleware.
// Express recognizes it by its four parameters (err, req, res, next).
app.use((err, req, res, next) => {
    // express.json() sends this when the body is not valid JSON
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'Invalid JSON body'
        });
    }

    // The body was larger than the 100 kB default limit
    if (err.type === 'entity.too.large') {
        return res.status(413).json({
            error: 'Request body is too large'
        });
    }

    // Log details on the server, but never send them to the client
    console.error(err);

    res.status(500).json({
        error: 'Internal server error'
    });
});


// Start the server only when this file is run directly (`node server.js`).
// When tests import the app, no server is started.
if (require.main === module) {
    const server = app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });

    // Handle startup errors, such as the port already being in use
    server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.error(`Port ${PORT} is already in use.`);
            console.error('Stop the other program or use a different port, e.g. PORT=4000 npm start');
        } else {
            console.error('Server failed to start:', err.message);
        }

        process.exit(1);
    });
}

module.exports = app;
