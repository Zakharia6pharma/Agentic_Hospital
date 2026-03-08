import { Router } from 'express';

export function createColloquiumRoutes(data) {
    const router = Router();

    router.get('/:employeeId', (req, res) => {
        const employee = data.employees.find(e => e.id === req.params.employeeId);
        if (!employee) return res.status(404).json({ error: 'Employee not found' });

        const summary = data.generateColloquiumSummary(employee, data.agents, data.tasks);
        res.json(summary);
    });

    return router;
}
