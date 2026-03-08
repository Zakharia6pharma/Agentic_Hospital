// HUG-Agentic-OS — In-Browser API Simulator (No Node.js Backend Required)
import { generateAllData } from '../../server/data/synthetic.js';

// Initialize in-memory database
console.log('🏥 Initializing In-Browser Synthetic Data...');
const data = generateAllData();
window.__HUG_DATA__ = data;
console.log(`✅ Loaded: ${data.services.length} services, ${data.employees.length} employees, ${data.agents.length} agents`);

// Simulated network delay
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
    // Stats
    getStats: async () => {
        await delay(100);
        const activeAgents = data.agents.filter(a => a.status === 'active').length;
        const completedTasks = data.tasks.filter(t => t.status === 'completed').length;
        const totalTimeSaved = data.tasks.filter(t => t.status === 'completed').reduce((s, t) => s + t.timeSaved, 0);
        const avgEfficiency = Math.round(data.agents.reduce((s, a) => s + a.efficiency, 0) / data.agents.length);

        return {
            totalAgents: data.agents.length,
            activeAgents,
            idleAgents: data.agents.filter(a => a.status === 'idle').length,
            sleepingAgents: data.agents.filter(a => a.status === 'sleeping').length,
            errorAgents: data.agents.filter(a => a.status === 'error').length,
            totalEmployees: data.employees.length,
            totalServices: data.services.length,
            totalTasks: data.tasks.length,
            completedTasks,
            completionRate: Math.round((completedTasks / data.tasks.length) * 100),
            totalTimeSaved,
            avgEfficiency,
            totalTokensUsed: data.agents.reduce((s, a) => s + a.tokensUsed, 0),
            totalCost: parseFloat(data.agents.reduce((s, a) => s + a.costToday, 0).toFixed(2))
        };
    },

    getHealth: async () => ({ status: 'ok', mode: 'frontend-only' }),

    // Services
    getServices: async () => { await delay(100); return { services: data.services }; },
    getService: async (id) => {
        await delay(100);
        const service = data.services.find(s => s.id === id);
        if (!service) throw new Error('Not found');
        return {
            ...service,
            employees: data.employees.filter(e => e.service === id),
            agents: data.agents.filter(a => a.service === id)
        };
    },

    // Employees
    getEmployees: async (params = {}) => {
        await delay(200);
        let employees = [...data.employees];
        if (params.service) employees = employees.filter(e => e.service === params.service);
        if (params.role) employees = employees.filter(e => e.role === params.role);
        return { total: employees.length, employees };
    },

    getEmployee: async (id) => {
        await delay(100);
        const employee = data.employees.find(e => e.id === id);
        if (!employee) throw new Error('Not found');
        return { ...employee, agents: data.agents.filter(a => a.employeeId === id) };
    },

    login: async (employeeId) => {
        await delay(400);
        const employee = data.employees.find(e => e.id === employeeId);
        if (!employee) throw new Error('Not found');
        return {
            token: 'mock-jwt',
            employee: { ...employee, agentCount: data.agents.filter(a => a.employeeId === employee.id).length }
        };
    },

    // Agents
    getAgents: async (params = {}) => {
        await delay(200);
        let agents = [...data.agents];
        if (params.service) agents = agents.filter(a => a.service === params.service);
        if (params.status && params.status !== 'all') agents = agents.filter(a => a.status === params.status);
        if (params.employeeId) agents = agents.filter(a => a.employeeId === params.employeeId);
        return { total: agents.length, agents };
    },

    getAgent: async (id) => {
        await delay(100);
        const agent = data.agents.find(a => a.id === id);
        if (!agent) throw new Error('Not found');
        return agent;
    },

    createAgent: async ({ employeeId, type }) => {
        await delay(600);
        const employee = data.employees.find(e => e.id === employeeId);
        if (!employee) throw new Error('Employee not found');

        const newAgent = {
            id: Math.random().toString(36).substring(2, 10),
            name: `Agent #${Math.floor(Math.random() * 900) + 100}`,
            type: type || 'documentation',
            typeName: 'Nouvel Agent',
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
            logs: [{ timestamp: new Date().toISOString(), level: 'info', message: 'Agent initialisé' }]
        };
        data.agents.push(newAgent);
        return newAgent;
    },

    // Leaderboard
    getLeaderboard: async (limit = 20) => {
        await delay(200);
        return {
            date: new Date().toISOString().split('T')[0],
            rankings: data.leaderboard.slice(0, limit)
        };
    },

    // Colloquium
    getColloquium: async (employeeId) => {
        await delay(500);
        const employee = data.employees.find(e => e.id === employeeId);
        if (!employee) throw new Error('Not found');
        return data.generateColloquiumSummary(employee, data.agents, data.tasks);
    },

    // Pharmacy
    checkInteraction: async (drug1, drug2) => {
        await delay(500);
        const d1 = drug1.toLowerCase();
        const d2 = drug2.toLowerCase();
        const interaction = data.drugInteractions.find(
            i => (i.drug1 === d1 && i.drug2 === d2) || (i.drug1 === d2 && i.drug2 === d1)
        );
        const med1 = data.medications.find(m => m.id === d1 || m.name.toLowerCase() === d1);
        const med2 = data.medications.find(m => m.id === d2 || m.name.toLowerCase() === d2);

        const reactTrace = [
            { step: 1, type: 'thought', content: `Vérification d'interaction entre ${med1?.name} et ${med2?.name}. Consultation de la base RAG.` },
            { step: 2, type: 'action', content: `[RAG] Recherche : "${med1?.name}" + "${med2?.name}"` },
            { step: 3, type: 'observation', content: interaction ? `⚠️ Interaction ${interaction.severity.toUpperCase()}. ${interaction.description}` : `✅ Aucune interaction connue.` },
            { step: 4, type: 'thought', content: interaction ? 'Interaction détectée, vérification des stocks.' : 'Pas d\'interaction, vérification des stocks.' },
            { step: 5, type: 'action', content: `[API Stock] Vérification pour ${med1?.name} et ${med2?.name}` },
            { step: 6, type: 'observation', content: `Stock ${med1?.name}: ${med1?.stock}. Stock ${med2?.name}: ${med2?.stock}.` },
            { step: 7, type: 'result', content: interaction ? `🚨 ALERTE: ${interaction.recommendation}` : '✅ PRESCRIPTION VALIDÉE' }
        ];

        return {
            hasInteraction: !!interaction,
            interaction,
            drug1: med1,
            drug2: med2,
            reactTrace,
            humanApprovalRequired: interaction ? interaction.severity === 'grave' : false
        };
    },

    getStock: async () => { await delay(100); return { medications: data.medications }; },

    verifyInsurance: async (medicationId, insuranceId) => {
        await delay(400);
        const medication = data.medications.find(m => m.id === medicationId);
        const insurance = data.insuranceProviders.find(i => i.id === insuranceId);
        const covered = Math.random() > (1 - insurance.coverage);
        return {
            medication: medication.name,
            insurance: insurance.name,
            covered,
            estimatedCost: covered ? 15.50 : 85.00,
            message: covered ? 'Couvert par l\'assurance' : 'Non couvert'
        };
    },

    getInsurances: async () => { await delay(100); return { providers: data.insuranceProviders }; }
};
