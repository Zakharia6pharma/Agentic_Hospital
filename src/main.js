// HUG-Agentic-OS — Main Application
import { api } from './utils/api.js';
import { renderDashboard } from './pages/Dashboard.js';
import { renderAgentFleet } from './pages/AgentFleet.js';
import { renderHospital3D } from './pages/Hospital3D.js';
import { renderLeaderboard } from './pages/Leaderboard.js';
import { renderColloquium } from './pages/Colloquium.js';
import { renderPharmacyAgent } from './pages/PharmacyAgent.js';

// Global state
const state = {
    currentUser: null,
    currentPage: 'dashboard',
    ws: null,
    activityLog: []
};

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', init);

async function init() {
    await loadLoginScreen();
    setupLogout();
    setupNotificationClose();
}

// --- LOGIN ---
async function loadLoginScreen() {
    try {
        const [{ employees }, { services }] = await Promise.all([
            api.getEmployees(),
            api.getServices()
        ]);

        // Populate filters
        const serviceFilter = document.getElementById('login-service-filter');
        const roleFilter = document.getElementById('login-role-filter');

        services.forEach(s => {
            serviceFilter.innerHTML += `<option value="${s.id}">${s.icon} ${s.name}</option>`;
        });

        const roles = [...new Set(employees.map(e => e.role))];
        const roleNames = { pharmacien: 'Pharmacien(ne)', infirmier: 'Infirmier(ère)', medecin: 'Médecin', aide_soignant: 'Aide-soignant(e)', technicien_labo: 'Technicien(ne) labo' };
        roles.forEach(r => {
            roleFilter.innerHTML += `<option value="${r}">${roleNames[r] || r}</option>`;
        });

        // Render employee list
        renderEmployeeList(employees);

        serviceFilter.addEventListener('change', () => filterEmployees(employees));
        roleFilter.addEventListener('change', () => filterEmployees(employees));

    } catch (err) {
        console.error('Failed to load login data:', err);
        document.getElementById('employee-list').innerHTML = '<p style="color: var(--status-error); padding: 16px;">Erreur: Impossible de se connecter au serveur. Assurez-vous que le backend est lancé.</p>';
    }
}

function filterEmployees(allEmployees) {
    const service = document.getElementById('login-service-filter').value;
    const role = document.getElementById('login-role-filter').value;
    let filtered = allEmployees;
    if (service) filtered = filtered.filter(e => e.service === service);
    if (role) filtered = filtered.filter(e => e.role === role);
    renderEmployeeList(filtered);
}

function renderEmployeeList(employees) {
    const container = document.getElementById('employee-list');
    container.innerHTML = employees.map(e => `
    <div class="employee-card" data-id="${e.id}">
      <div class="emp-avatar">${e.roleIcon}</div>
      <div class="emp-info">
        <div class="emp-name">${e.fullName}</div>
        <div class="emp-role">${e.roleName}</div>
      </div>
      <span class="emp-service">${e.serviceName}</span>
    </div>
  `).join('');

    container.querySelectorAll('.employee-card').forEach(card => {
        card.addEventListener('click', () => handleLogin(card.dataset.id));
    });
}

async function handleLogin(employeeId) {
    try {
        const { employee } = await api.login(employeeId);
        state.currentUser = employee;

        // Update sidebar user
        document.getElementById('sidebar-avatar').textContent = employee.roleIcon;
        document.getElementById('sidebar-username').textContent = employee.fullName;
        document.getElementById('sidebar-userrole').textContent = `${employee.roleName} — ${employee.serviceName}`;

        // Switch screens
        document.getElementById('login-screen').classList.remove('active');
        document.getElementById('main-app').classList.add('active');

        // Setup navigation
        setupNavigation();

        // Connect WebSocket
        connectWebSocket();

        // Load default page
        navigateTo('dashboard');

    } catch (err) {
        console.error('Login failed:', err);
        showNotification('Erreur de connexion');
    }
}

// --- NAVIGATION ---
function setupNavigation() {
    document.querySelectorAll('.nav-btn[data-page]').forEach(btn => {
        btn.addEventListener('click', () => {
            navigateTo(btn.dataset.page);
        });
    });
}

function navigateTo(page) {
    state.currentPage = page;

    // Update active nav
    document.querySelectorAll('.nav-btn[data-page]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.page === page);
    });

    // Render page
    const container = document.getElementById('page-container');
    container.innerHTML = '<div class="shimmer" style="height:200px;border-radius:var(--radius-lg);"></div>';

    const renderers = {
        dashboard: renderDashboard,
        agents: renderAgentFleet,
        hospital3d: renderHospital3D,
        pharmacy: renderPharmacyAgent,
        leaderboard: renderLeaderboard,
        colloquium: renderColloquium
    };

    const renderer = renderers[page];
    if (renderer) {
        renderer(container, state);
    }
}

// --- WEBSOCKET ---
function connectWebSocket() {
    const protocol = location.protocol === 'https:' ? 'wss' : 'ws';
    const wsUrl = `${protocol}://${location.hostname}:3001/ws`;

    state.ws = new WebSocket(wsUrl);

    state.ws.onmessage = (event) => {
        try {
            const msg = JSON.parse(event.data);
            if (msg.type === 'agent_update') {
                handleAgentUpdate(msg.data);
            }
        } catch (e) { /* ignore parse errors */ }
    };

    state.ws.onclose = () => {
        setTimeout(connectWebSocket, 3000);
    };

    state.ws.onerror = () => { };
}

function handleAgentUpdate(data) {
    // Add to activity log
    const statusEmoji = { active: '🟢', idle: '🔵', sleeping: '⚪', error: '🔴' };
    state.activityLog.unshift({
        time: new Date().toLocaleTimeString('fr-CH', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        text: `${data.agentName} → ${statusEmoji[data.newStatus] || ''} ${data.newStatus}`,
        service: data.service
    });
    if (state.activityLog.length > 50) state.activityLog.pop();

    // Update activity feed if on dashboard
    if (state.currentPage === 'dashboard') {
        const feed = document.getElementById('activity-feed');
        if (feed) {
            const item = document.createElement('div');
            item.className = 'activity-item';
            item.innerHTML = `
        <span class="activity-time">${state.activityLog[0].time}</span>
        <span>${state.activityLog[0].text}</span>
      `;
            feed.prepend(item);
            if (feed.children.length > 20) feed.removeChild(feed.lastChild);
        }
    }
}

// --- LOGOUT ---
function setupLogout() {
    document.getElementById('logout-btn').addEventListener('click', () => {
        state.currentUser = null;
        if (state.ws) state.ws.close();
        document.getElementById('main-app').classList.remove('active');
        document.getElementById('login-screen').classList.add('active');
    });
}

// --- NOTIFICATIONS ---
export function showNotification(text) {
    const bar = document.getElementById('notification-bar');
    document.getElementById('notification-text').textContent = text;
    bar.classList.remove('hidden');
    setTimeout(() => bar.classList.add('hidden'), 5000);
}

function setupNotificationClose() {
    document.getElementById('notification-close').addEventListener('click', () => {
        document.getElementById('notification-bar').classList.add('hidden');
    });
}

export { state };
