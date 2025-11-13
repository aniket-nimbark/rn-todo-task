import request from 'supertest';
import app from '../src/app';
import { initialize, clearTodos, closePool } from '../src/db';

describe('Todos API', () => {
  beforeAll(async () => {
    await initialize();
  });

  beforeEach(async () => {
    await clearTodos();
  });

  afterAll(async () => {
    await clearTodos();
    await closePool();
  });

  it('creates a new todo item', async () => {
    const response = await request(app)
      .post('/todos')
      .send({ text: 'Write tests' })
      .expect(201);

    expect(response.body).toEqual(
      expect.objectContaining({
        id: expect.any(Number),
        text: 'Write tests',
        completed: false
      })
    );

    const listResponse = await request(app).get('/todos').expect(200);
    expect(listResponse.body).toHaveLength(1);
    expect(listResponse.body[0].text).toBe('Write tests');
  });

  it('updates an existing todo completed status', async () => {
    const createResponse = await request(app)
      .post('/todos')
      .send({ text: 'Update me' })
      .expect(201);

    const todoId = createResponse.body.id;

    const updateResponse = await request(app)
      .put(`/todos/${todoId}`)
      .send({ completed: true })
      .expect(200);

    expect(updateResponse.body).toEqual(
      expect.objectContaining({
        id: todoId,
        completed: true
      })
    );
  });

  it('deletes an existing todo item', async () => {
    const createResponse = await request(app)
      .post('/todos')
      .send({ text: 'Remove me' })
      .expect(201);

    const todoId = createResponse.body.id;

    await request(app).delete(`/todos/${todoId}`).expect(204);

    const listResponse = await request(app).get('/todos').expect(200);
    expect(listResponse.body).toHaveLength(0);
  });
});

