import { WebSocketServer } from 'ws';

export function setupWebSocket(server, data) {
    const wss = new WebSocketServer({ server, path: '/ws' });
    const clients = new Set();

    wss.on('connection', (ws) => {
        clients.add(ws);
        console.log(`📡 WebSocket client connected (${clients.size} total)`);

        ws.on('close', () => {
            clients.delete(ws);
            console.log(`📡 WebSocket client disconnected (${clients.size} total)`);
        });
    });

    // Simulate agent state changes every 3-5 seconds
    function simulateAgentActivity() {
        const agent = data.agents[Math.floor(Math.random() * data.agents.length)];
        const oldStatus = agent.status;
        const transitions = {
            active: ['idle', 'sleeping', 'error'],
            idle: ['active', 'sleeping'],
            sleeping: ['active', 'idle'],
            error: ['active', 'idle']
        };
        const possibleStates = transitions[agent.status];

        // Weight towards active/idle
        const weights = possibleStates.map(s => {
            if (s === 'active') return 0.5;
            if (s === 'idle') return 0.3;
            if (s === 'sleeping') return 0.15;
            return 0.05;
        });
        const totalWeight = weights.reduce((a, b) => a + b, 0);
        let r = Math.random() * totalWeight;
        let newStatus = possibleStates[0];
        for (let i = 0; i < possibleStates.length; i++) {
            r -= weights[i];
            if (r <= 0) { newStatus = possibleStates[i]; break; }
        }

        agent.status = newStatus;
        agent.lastActive = new Date().toISOString();

        // Occasionally complete a task
        if (newStatus === 'active' && Math.random() > 0.6) {
            agent.tasksToday++;
            agent.tasksCompleted++;
        }

        // Update service stats
        const service = data.services.find(s => s.id === agent.service);
        if (service) {
            const serviceAgents = data.agents.filter(a => a.service === service.id);
            service.activeAgents = serviceAgents.filter(a => a.status === 'active').length;
            service.idleAgents = serviceAgents.filter(a => a.status === 'idle').length;
            service.sleepingAgents = serviceAgents.filter(a => a.status === 'sleeping').length;
            service.errorAgents = serviceAgents.filter(a => a.status === 'error').length;
        }

        const message = JSON.stringify({
            type: 'agent_update',
            data: {
                agentId: agent.id,
                agentName: agent.name,
                service: agent.service,
                oldStatus,
                newStatus,
                lastActive: agent.lastActive,
                tasksToday: agent.tasksToday
            }
        });

        for (const client of clients) {
            if (client.readyState === 1) {
                client.send(message);
            }
        }

        const delay = 2000 + Math.random() * 3000;
        setTimeout(simulateAgentActivity, delay);
    }

    // Start simulation after 2s
    setTimeout(simulateAgentActivity, 2000);

    return wss;
}
