import { Router } from 'express';

export function createEmployeeRoutes(data) {
    const router = Router();

    router.get('/', (req, res) => {
        let employees = [...data.employees];
        if (req.query.service) employees = employees.filter(e => e.service === req.query.service);
        if (req.query.role) employees = employees.filter(e => e.role === req.query.role);

        res.json({
            total: employees.length,
            employees: employees.map(e => ({
                ...e,
                agentCount: data.agents.filter(a => a.employeeId === e.id).length
            }))
        });
    });

    router.get('/:id', (req, res) => {
        const employee = data.employees.find(e => e.id === req.params.id);
        if (!employee) return res.status(404).json({ error: 'Employee not found' });

        const agents = data.agents.filter(a => a.employeeId === employee.id);
        res.json({ ...employee, agents });
    });

    // Mock login
    router.post('/login', (req, res) => {
        const { employeeId } = req.body;
        const employee = data.employees.find(e => e.id === employeeId);
        if (!employee) return res.status(404).json({ error: 'Employee not found' });

        res.json({
            token: 'mock-jwt-' + employee.id,
            employee: {
                ...employee,
                agentCount: data.agents.filter(a => a.employeeId === employee.id).length
            }
        });
    });

    return router;
}
