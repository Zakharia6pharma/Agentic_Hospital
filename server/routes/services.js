import { Router } from 'express';

export function createServiceRoutes(data) {
    const router = Router();

    router.get('/', (req, res) => {
        res.json({ services: data.services });
    });

    router.get('/:id', (req, res) => {
        const service = data.services.find(s => s.id === req.params.id);
        if (!service) return res.status(404).json({ error: 'Service not found' });

        const employees = data.employees.filter(e => e.service === service.id);
        const agents = data.agents.filter(a => a.service === service.id);

        res.json({ ...service, employees, agents });
    });

    return router;
}
