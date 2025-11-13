import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import todosRouter from './routes/todos';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.use('/todos', todosRouter);

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status((err as { status?: number }).status || 500).json({ error: err.message || 'Internal server error' });
});

export default app;

