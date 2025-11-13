import { Router, Request, Response, NextFunction } from 'express';
import { query } from '../db';

type TodoRow = {
  id: number;
  text: string;
  completed: boolean;
};

const router = Router();

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const { rows } = await query<TodoRow>('SELECT id, text, completed FROM todos ORDER BY id DESC');
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { text } = req.body as { text?: unknown };

    if (typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text is required and must be a non-empty string.' });
    }

    const trimmedText = text.trim();

    const { rows } = await query<TodoRow>(
      'INSERT INTO todos (text, completed) VALUES ($1, $2) RETURNING id, text, completed',
      [trimmedText, false]
    );

    return res.status(201).json(rows[0]);
  } catch (error) {
    return next(error);
  }
});

router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { completed } = req.body as { completed?: unknown };

    const todoId = Number(id);
    if (!Number.isInteger(todoId) || todoId <= 0) {
      return res.status(400).json({ error: 'Invalid todo id.' });
    }

    if (typeof completed !== 'boolean') {
      return res.status(400).json({ error: 'Completed flag must be provided as a boolean.' });
    }

    const { rows } = await query<TodoRow>(
      'UPDATE todos SET completed = $1 WHERE id = $2 RETURNING id, text, completed',
      [completed, todoId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Todo not found.' });
    }

    return res.json(rows[0]);
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const todoId = Number(id);
    if (!Number.isInteger(todoId) || todoId <= 0) {
      return res.status(400).json({ error: 'Invalid todo id.' });
    }

    const { rows } = await query<TodoRow>('DELETE FROM todos WHERE id = $1 RETURNING id, text, completed', [todoId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Todo not found.' });
    }

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

export default router;

