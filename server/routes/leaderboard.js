import { Router } from 'express';

export function createLeaderboardRoutes(data) {
    const router = Router();

    router.get('/', (req, res) => {
        const limit = parseInt(req.query.limit) || 20;
        res.json({
            date: new Date().toISOString().split('T')[0],
            rankings: data.leaderboard.slice(0, limit)
        });
    });

    return router;
}
