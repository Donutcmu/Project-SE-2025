import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 3000;

import router from './router';

// ... (imports)

app.use(cors());
app.use(express.json());

app.use('/api', router);

import type { Request, Response } from 'express';

// Health Check
app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok' });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
