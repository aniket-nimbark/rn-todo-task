import app from './app';
import { initialize } from './db';

const PORT = process.env.PORT || 4000;

const start = async (): Promise<void> => {
  try {
    await initialize();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server', error);
    process.exit(1);
  }
};

void start();

