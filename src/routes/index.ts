
import { Router } from 'express';

const router = Router();

router.get('/', (req: any, res: any) => {
    res.status(200).send({
        message: 'Welcome to the Report Service API!',
    });
});

export default router;