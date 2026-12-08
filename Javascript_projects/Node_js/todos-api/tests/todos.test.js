const { describe, it, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../server');

// node:test runs tests one at a time by default. That matters here because
// every test shares the same in-memory todos array.

// Every todo created by a test is recorded here and deleted afterwards,
// so the tests do not leave data behind.
const createdIds = [];

// Create a todo through the API and remember its id for cleanup.
async function createTodo(title = 'Test todo') {
    const res = await request(app)
        .post('/todos')
        .send({ title });

    assert.equal(res.status, 201);

    createdIds.push(res.body.id);
    return res.body;
}

after(async () => {
    for (const id of createdIds) {
        await request(app).delete(`/todos/${id}`);
    }
});


describe('GET /todos', () => {
    it('returns the list of todos', async () => {
        const res = await request(app).get('/todos');

        assert.equal(res.status, 200);
        assert.ok(Array.isArray(res.body));
        assert.ok(res.body.length >= 2);

        for (const todo of res.body) {
            assert.equal(typeof todo.id, 'number');
            assert.equal(typeof todo.title, 'string');
            assert.equal(typeof todo.completed, 'boolean');
        }
    });
});


describe('GET /todos/:id', () => {
    it('returns one todo by id', async () => {
        const res = await request(app).get('/todos/1');

        assert.equal(res.status, 200);
        assert.equal(res.body.id, 1);
    });

    it('returns 404 for a valid id that does not exist', async () => {
        const res = await request(app).get('/todos/999999');

        assert.equal(res.status, 404);
        assert.deepEqual(res.body, { error: 'Todo not found' });
    });

    for (const badId of ['abc', '0x10', '1.5', '0']) {
        it(`returns 400 for invalid id "${badId}"`, async () => {
            const res = await request(app).get(`/todos/${badId}`);

            assert.equal(res.status, 400);
            assert.deepEqual(res.body, { error: 'Todo id must be a positive integer' });
        });
    }
});


describe('POST /todos', () => {
    it('creates a todo and trims the title', async () => {
        const res = await request(app)
            .post('/todos')
            .send({ title: '  Learn testing  ' });

        assert.equal(res.status, 201);
        assert.equal(res.body.title, 'Learn testing');
        assert.equal(res.body.completed, false);
        assert.equal(typeof res.body.id, 'number');

        createdIds.push(res.body.id);
    });

    it('returns 400 when the body is missing', async () => {
        const res = await request(app).post('/todos');

        assert.equal(res.status, 400);
    });

    it('returns 400 when title is missing', async () => {
        const res = await request(app).post('/todos').send({});

        assert.equal(res.status, 400);
        assert.deepEqual(res.body, { error: 'Title must be a non-empty string' });
    });

    it('returns 400 when title is not a string', async () => {
        const res = await request(app).post('/todos').send({ title: 123 });

        assert.equal(res.status, 400);
    });

    it('returns 400 when title is only whitespace', async () => {
        const res = await request(app).post('/todos').send({ title: '   ' });

        assert.equal(res.status, 400);
    });

    it('returns 400 for malformed JSON', async () => {
        const res = await request(app)
            .post('/todos')
            .set('Content-Type', 'application/json')
            .send('{"title":');

        assert.equal(res.status, 400);
        assert.deepEqual(res.body, { error: 'Invalid JSON body' });
    });
});


describe('PUT /todos/:id', () => {
    it('replaces an existing todo', async () => {
        const todo = await createTodo('Before update');

        const res = await request(app)
            .put(`/todos/${todo.id}`)
            .send({ title: '  After update  ', completed: true });

        assert.equal(res.status, 200);
        assert.equal(res.body.id, todo.id);
        assert.equal(res.body.title, 'After update');
        assert.equal(res.body.completed, true);
    });

    it('returns 400 when the body is missing', async () => {
        const todo = await createTodo('No body test');

        const res = await request(app).put(`/todos/${todo.id}`);

        assert.equal(res.status, 400);
    });

    it('returns 400 when completed is missing', async () => {
        const todo = await createTodo('Missing completed');

        const res = await request(app)
            .put(`/todos/${todo.id}`)
            .send({ title: 'Still here' });

        assert.equal(res.status, 400);
    });

    it('returns 400 when completed is not a boolean', async () => {
        const todo = await createTodo('Bad completed');

        const res = await request(app)
            .put(`/todos/${todo.id}`)
            .send({ title: 'Still here', completed: 'yes' });

        assert.equal(res.status, 400);
    });

    it('returns 400 when title is not a string', async () => {
        const todo = await createTodo('Bad title');

        const res = await request(app)
            .put(`/todos/${todo.id}`)
            .send({ title: 123, completed: true });

        assert.equal(res.status, 400);
    });

    it('returns 400 when title is empty or whitespace', async () => {
        const todo = await createTodo('Empty title');

        for (const title of ['', '   ']) {
            const res = await request(app)
                .put(`/todos/${todo.id}`)
                .send({ title, completed: false });

            assert.equal(res.status, 400);
            assert.deepEqual(res.body, { error: 'Title must not be empty' });
        }
    });

    it('returns 400 for an invalid id', async () => {
        const res = await request(app)
            .put('/todos/abc')
            .send({ title: 'Valid title', completed: false });

        assert.equal(res.status, 400);
    });

    it('returns 404 for a valid id that does not exist', async () => {
        const res = await request(app)
            .put('/todos/999999')
            .send({ title: 'Valid title', completed: false });

        assert.equal(res.status, 404);
        assert.deepEqual(res.body, { error: 'Todo not found' });
    });
});


describe('DELETE /todos/:id', () => {
    it('deletes an existing todo', async () => {
        const todo = await createTodo('Delete me');

        const res = await request(app).delete(`/todos/${todo.id}`);

        assert.equal(res.status, 200);
        assert.equal(res.body.message, 'Todo deleted successfully');
        assert.equal(res.body.todo.id, todo.id);

        const check = await request(app).get(`/todos/${todo.id}`);
        assert.equal(check.status, 404);
    });

    it('returns 404 for a valid id that does not exist', async () => {
        const res = await request(app).delete('/todos/999999');

        assert.equal(res.status, 404);
    });

    it('returns 400 for an invalid id', async () => {
        const res = await request(app).delete('/todos/abc');

        assert.equal(res.status, 400);
    });
});


describe('Unknown routes', () => {
    it('returns a JSON 404', async () => {
        const res = await request(app).get('/does-not-exist');

        assert.equal(res.status, 404);
        assert.deepEqual(res.body, { error: 'Route not found' });
    });
});
