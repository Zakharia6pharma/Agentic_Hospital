import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { generateAllData } from './data/synthetic.js';
import { setupWebSocket } from './websocket.js';
import { createAgentRoutes } from './routes/agents.js';
import { createEmployeeRoutes } from './routes/employees.js';
import { createServiceRoutes } from './routes/services.js';
import { createLeaderboardRoutes } from './routes/leaderboard.js';
import { createColloquiumRoutes } from './routes/colloquium.js';
import { createPharmacyRoutes } from './routes/pharmacy.js';

const app = express();
const server = createServer(app);
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Generate synthetic data
console.log('🏥 Generating synthetic data for HUG-Agentic-OS...');
const data = generateAllData();
console.log(`✅ Generated: ${data.services.length} services, ${data.employees.length} employees, ${data.agents.length} agents, ${data.tasks.length} tasks`);

// Store data globally for routes
app.locals.data = data;

// API Routes
app.use('/api/agents', createAgentRoutes(data));
app.use('/api/employees', createEmployeeRoutes(data));
app.use('/api/services', createServiceRoutes(data));
app.use('/api/leaderboard', createLeaderboardRoutes(data));
app.use('/api/colloquium', createColloquiumRoutes(data));
app.use('/api/pharmacy', createPharmacyRoutes(data));

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        platform: 'HUG-Agentic-OS',
        version: '1.0.0-mvp',
        services: data.services.length,
        employees: data.employees.length,
        agents: data.agents.length
    });
});

// Global stats endpoint
app.get('/api/stats', (req, res) => {
    const activeAgents = data.agents.filter(a => a.status === 'active').length;
    const totalTasks = data.tasks.length;
    const completedTasks = data.tasks.filter(t => t.status === 'completed').length;
    const totalTimeSaved = data.tasks.filter(t => t.status === 'completed').reduce((s, t) => s + t.timeSaved, 0);
    const avgEfficiency = Math.round(data.agents.reduce((s, a) => s + a.efficiency, 0) / data.agents.length);

    res.json({
        totalAgents: data.agents.length,
        activeAgents,
        idleAgents: data.agents.filter(a => a.status === 'idle').length,
        sleepingAgents: data.agents.filter(a => a.status === 'sleeping').length,
        errorAgents: data.agents.filter(a => a.status === 'error').length,
        totalEmployees: data.employees.length,
        totalServices: data.services.length,
        totalTasks,
        completedTasks,
        completionRate: Math.round((completedTasks / totalTasks) * 100),
        totalTimeSaved,
        avgEfficiency,
        totalTokensUsed: data.agents.reduce((s, a) => s + a.tokensUsed, 0),
        totalCost: parseFloat(data.agents.reduce((s, a) => s + a.costToday, 0).toFixed(2))
    });
});

// WebSocket
setupWebSocket(server, data);

server.listen(PORT, () => {
    console.log(`\n🚀 HUG-Agentic-OS Backend running on http://localhost:${PORT}`);
    console.log(`📡 WebSocket available on ws://localhost:${PORT}`);
    console.log(`💊 API endpoints:`);
    console.log(`   GET  /api/health`);
    console.log(`   GET  /api/stats`);
    console.log(`   GET  /api/services`);
    console.log(`   GET  /api/employees`);
    console.log(`   GET  /api/agents`);
    console.log(`   GET  /api/leaderboard`);
    console.log(`   GET  /api/colloquium/:employeeId`);
    console.log(`   POST /api/pharmacy/check-interaction`);
    console.log(`   GET  /api/pharmacy/stock`);
    console.log('');
});
