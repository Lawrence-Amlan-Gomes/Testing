import express from 'express';
import cors from 'cors';
import { greetHandler } from './routes/greet';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/greet', greetHandler);

export default app;
