import { Router } from 'express';

export function createAgentRoutes(data) {
    const router = Router();

    // List all agents with optional filters
    router.get('/', (req, res) => {
        let agents = [...data.agents];

        if (req.query.service) agents = agents.filter(a => a.service === req.query.service);
        if (req.query.status) agents = agents.filter(a => a.status === req.query.status);
        if (req.query.employeeId) agents = agents.filter(a => a.employeeId === req.query.employeeId);
        if (req.query.type) agents = agents.filter(a => a.type === req.query.type);

        res.json({
            total: agents.length,
            agents: agents.map(({ logs, ...rest }) => rest)
        });
    });

    // Get agent by id with full detail
    router.get('/:id', (req, res) => {
        const agent = data.agents.find(a => a.id === req.params.id);
        if (!agent) return res.status(404).json({ error: 'Agent not found' });
        res.json(agent);
    });

    // Create a new agent
    router.post('/', (req, res) => {
        const { employeeId, type } = req.body;
        const employee = data.employees.find(e => e.id === employeeId);
        if (!employee) return res.status(404).json({ error: 'Employee not found' });

        const empAgents = data.agents.filter(a => a.employeeId === employeeId);
        if (empAgents.length >= employee.quota.maxAgents) {
            return res.status(400).json({ error: 'Agent quota exceeded' });
        }

        const newAgent = {
            id: Math.random().toString(36).substring(2, 10),
            name: `${type || 'Agent'} #${Math.floor(Math.random() * 900) + 100}`,
            type: type || 'documentation',
            typeName: type || 'Documentation Clinique',
            typeDescription: 'Agent créé par l\'utilisateur',
            employeeId: employee.id,
            employeeName: employee.fullName,
            service: employee.service,
            serviceName: employee.serviceName,
            status: 'idle',
            tasksCompleted: 0,
            tasksToday: 0,
            avgResponseTime: 0,
            efficiency: 0,
            tokensUsed: 0,
            costToday: 0,
            lastActive: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            logs: [{ timestamp: new Date().toISOString(), level: 'info', message: 'Agent créé et initialisé' }]
        };

        data.agents.push(newAgent);
        res.status(201).json(newAgent);
    });

    return router;
}
