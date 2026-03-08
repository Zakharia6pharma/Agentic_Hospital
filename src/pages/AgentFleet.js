// Agent Fleet Page
import { api } from '../utils/api.js';

let currentFilter = 'all';

export async function renderAgentFleet(container, state) {
    container.innerHTML = `
    <div class="animate-in">
      <div class="page-header">
        <div>
          <h1>🤖 Flotte d'Agents</h1>
          <p class="page-subtitle">Gestion et monitoring de vos agents IA</p>
        </div>
        <button class="btn btn-primary" id="create-agent-btn">+ Nouvel Agent</button>
      </div>

      <div class="agent-filters" id="agent-filters">
        <button class="filter-chip active" data-filter="all">Tous</button>
        <button class="filter-chip" data-filter="active">🟢 Actifs</button>
        <button class="filter-chip" data-filter="idle">🔵 Inactifs</button>
        <button class="filter-chip" data-filter="sleeping">⚪ Dormants</button>
        <button class="filter-chip" data-filter="error">🔴 Erreur</button>
      </div>

      <!-- Quota overview -->
      <div class="glass-card" style="margin-bottom: var(--space-lg); padding: var(--space-md) var(--space-lg);">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:var(--space-md);">
          <div>
            <span style="font-size:var(--font-xs);color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.5px;">Quota Agents</span>
            <div style="font-size:var(--font-lg);font-weight:700;" id="quota-agents">—</div>
          </div>
          <div>
            <span style="font-size:var(--font-xs);color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.5px;">Tokens Utilisés</span>
            <div style="font-size:var(--font-lg);font-weight:700;" id="quota-tokens">—</div>
          </div>
          <div>
            <span style="font-size:var(--font-xs);color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.5px;">Budget Jour</span>
            <div style="font-size:var(--font-lg);font-weight:700;" id="quota-budget">—</div>
          </div>
          <div style="flex:1;max-width:300px;">
            <span style="font-size:var(--font-xs);color:var(--text-tertiary);">Utilisation du quota</span>
            <div class="progress-bar" style="margin-top:6px;height:8px;">
              <div class="progress-fill" id="quota-bar" style="width:0%"></div>
            </div>
          </div>
        </div>
      </div>

      <div id="agent-grid" class="agent-grid">
        <div class="shimmer" style="height:180px;border-radius:var(--radius-lg);"></div>
        <div class="shimmer" style="height:180px;border-radius:var(--radius-lg);"></div>
        <div class="shimmer" style="height:180px;border-radius:var(--radius-lg);"></div>
      </div>
    </div>

    <!-- Agent detail overlay (hidden) -->
    <div id="agent-detail-overlay" class="agent-detail-overlay" style="display:none;"></div>
  `;

    // Setup filters
    document.querySelectorAll('.filter-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            currentFilter = chip.dataset.filter;
            loadAgents(state);
        });
    });

    // Load data
    loadAgents(state);
    loadQuota(state);

    // Create agent button
    document.getElementById('create-agent-btn').addEventListener('click', () => {
        createAgentModal(state);
    });
}

async function loadAgents(state) {
    try {
        const params = {};
        if (state.currentUser) params.employeeId = state.currentUser.id;
        if (currentFilter !== 'all') params.status = currentFilter;

        const { agents } = await api.getAgents(params);
        const grid = document.getElementById('agent-grid');

        if (agents.length === 0) {
            grid.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:var(--space-2xl);color:var(--text-tertiary);">
          <p style="font-size:2rem;margin-bottom:var(--space-md);">🤖</p>
          <p>Aucun agent trouvé</p>
        </div>
      `;
            return;
        }

        grid.innerHTML = agents.map(agent => `
      <div class="agent-card" data-id="${agent.id}">
        <div class="agent-card-header">
          <div>
            <div class="agent-card-name">${agent.name}</div>
            <div class="agent-card-type">${agent.typeName}</div>
          </div>
          <span class="status-badge ${agent.status}">
            <span class="status-dot"></span>
            ${agent.status}
          </span>
        </div>
        <p style="font-size:var(--font-xs);color:var(--text-tertiary);margin-bottom:var(--space-sm);">${agent.serviceName}</p>
        <div class="agent-card-stats">
          <div class="agent-stat">
            <div class="agent-stat-value">${agent.tasksToday}</div>
            <div class="agent-stat-label">Tâches</div>
          </div>
          <div class="agent-stat">
            <div class="agent-stat-value">${agent.efficiency}%</div>
            <div class="agent-stat-label">Efficacité</div>
          </div>
          <div class="agent-stat">
            <div class="agent-stat-value">${agent.avgResponseTime}s</div>
            <div class="agent-stat-label">Temps moy.</div>
          </div>
        </div>
        <div style="margin-top:var(--space-sm);">
          <div class="progress-bar">
            <div class="progress-fill ${agent.efficiency < 50 ? 'danger' : agent.efficiency < 75 ? 'warning' : ''}" style="width:${agent.efficiency}%"></div>
          </div>
        </div>
      </div>
    `).join('');

        // Click to detail
        grid.querySelectorAll('.agent-card').forEach(card => {
            card.addEventListener('click', () => showAgentDetail(card.dataset.id));
        });

    } catch (err) {
        console.error('Load agents error:', err);
    }
}

async function loadQuota(state) {
    if (!state.currentUser) return;
    const user = state.currentUser;
    const usedPercent = Math.round((user.quota.usedTokensToday / user.quota.maxTokensPerDay) * 100);

    document.getElementById('quota-agents').textContent = `${user.agentCount || 0} / ${user.quota.maxAgents}`;
    document.getElementById('quota-tokens').textContent = `${(user.quota.usedTokensToday / 1000).toFixed(1)}k / ${(user.quota.maxTokensPerDay / 1000).toFixed(0)}k`;
    document.getElementById('quota-budget').textContent = `${user.quota.usedBudgetToday.toFixed(0)} / ${user.quota.budgetPerDay} CHF`;

    const bar = document.getElementById('quota-bar');
    bar.style.width = Math.min(usedPercent, 100) + '%';
    if (usedPercent > 90) bar.classList.add('danger');
    else if (usedPercent > 70) bar.classList.add('warning');
}

async function showAgentDetail(agentId) {
    try {
        const agent = await api.getAgent(agentId);
        const overlay = document.getElementById('agent-detail-overlay');
        overlay.style.display = 'flex';

        overlay.innerHTML = `
      <div class="agent-detail-panel">
        <div class="agent-detail-header">
          <div>
            <h2 style="font-size:var(--font-xl);">${agent.name}</h2>
            <p style="color:var(--text-secondary);font-size:var(--font-sm);">${agent.typeName} — ${agent.serviceName}</p>
          </div>
          <div style="display:flex;align-items:center;gap:var(--space-md);">
            <span class="status-badge ${agent.status}"><span class="status-dot"></span>${agent.status}</span>
            <button class="btn btn-secondary" id="close-detail">✕</button>
          </div>
        </div>

        <p style="color:var(--text-secondary);font-size:var(--font-sm);margin-bottom:var(--space-lg);">${agent.typeDescription}</p>

        <div class="grid-4" style="margin-bottom:var(--space-lg);">
          <div style="text-align:center;">
            <div style="font-size:var(--font-xl);font-weight:700;">${agent.tasksCompleted}</div>
            <div style="font-size:var(--font-xs);color:var(--text-tertiary);">Tâches Total</div>
          </div>
          <div style="text-align:center;">
            <div style="font-size:var(--font-xl);font-weight:700;">${agent.efficiency}%</div>
            <div style="font-size:var(--font-xs);color:var(--text-tertiary);">Efficacité</div>
          </div>
          <div style="text-align:center;">
            <div style="font-size:var(--font-xl);font-weight:700;">${agent.tokensUsed.toLocaleString()}</div>
            <div style="font-size:var(--font-xs);color:var(--text-tertiary);">Tokens</div>
          </div>
          <div style="text-align:center;">
            <div style="font-size:var(--font-xl);font-weight:700;">${agent.costToday} CHF</div>
            <div style="font-size:var(--font-xs);color:var(--text-tertiary);">Coût Jour</div>
          </div>
        </div>

        <h3 style="font-size:var(--font-md);margin-bottom:var(--space-md);">📜 Journal d'Activité</h3>
        <div style="max-height:200px;overflow-y:auto;">
          ${(agent.logs || []).map(log => `
            <div class="agent-log ${log.level}">
              <span class="agent-log-time">${new Date(log.timestamp).toLocaleTimeString('fr-CH')}</span>
              <span class="agent-log-msg">${log.message}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;

        document.getElementById('close-detail').addEventListener('click', () => {
            overlay.style.display = 'none';
        });
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) overlay.style.display = 'none';
        });

    } catch (err) {
        console.error('Agent detail error:', err);
    }
}

function createAgentModal(state) {
    const overlay = document.getElementById('agent-detail-overlay');
    overlay.style.display = 'flex';

    overlay.innerHTML = `
    <div class="agent-detail-panel" style="max-width:450px;">
      <h2 style="margin-bottom:var(--space-lg);">Créer un Agent</h2>
      <div class="form-group">
        <label>Type d'agent</label>
        <select id="new-agent-type" class="select-input">
          <option value="documentation">📄 Documentation Clinique</option>
          <option value="monitoring_vital">🫀 Monitoring Signes Vitaux</option>
          <option value="planification_soins">📋 Planification des Soins</option>
          <option value="analyse_labo">🔬 Analyse Laboratoire</option>
        </select>
      </div>
      <div style="display:flex;gap:var(--space-sm);margin-top:var(--space-lg);">
        <button class="btn btn-primary" id="confirm-create">Créer l'Agent</button>
        <button class="btn btn-secondary" id="cancel-create">Annuler</button>
      </div>
    </div>
  `;

    document.getElementById('cancel-create').addEventListener('click', () => {
        overlay.style.display = 'none';
    });

    document.getElementById('confirm-create').addEventListener('click', async () => {
        const type = document.getElementById('new-agent-type').value;
        try {
            await api.createAgent({ employeeId: state.currentUser.id, type });
            overlay.style.display = 'none';
            loadAgents(state);
        } catch (err) {
            alert('Erreur: Quota dépassé ou erreur serveur');
        }
    });
}
