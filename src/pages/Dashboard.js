// Dashboard Page
import { api } from '../utils/api.js';
import { drawDonutChart, drawBarChart } from '../utils/charts.js';

export async function renderDashboard(container, state) {
    container.innerHTML = `
    <div class="animate-in">
      <div class="page-header">
        <div>
          <h1>📊 Tableau de Bord</h1>
          <p class="page-subtitle">Vue d'ensemble du système HUG-Agentic-OS</p>
        </div>
        <div style="text-align: right;">
          <span style="font-size: var(--font-xs); color: var(--text-tertiary);">Dernière mise à jour</span>
          <div style="font-size: var(--font-sm); color: var(--text-secondary);" id="dashboard-time"></div>
        </div>
      </div>

      <!-- KPIs -->
      <div class="dashboard-kpis" id="dashboard-kpis">
        <div class="kpi-card shimmer" style="height:120px"></div>
        <div class="kpi-card shimmer" style="height:120px"></div>
        <div class="kpi-card shimmer" style="height:120px"></div>
        <div class="kpi-card shimmer" style="height:120px"></div>
      </div>

      <!-- Main row -->
      <div class="dashboard-row">
        <div class="glass-card">
          <h3 style="margin-bottom:var(--space-md);font-size:var(--font-md);">Services Hospitaliers</h3>
          <div id="service-grid" class="service-grid"></div>
        </div>
        <div class="glass-card">
          <h3 style="margin-bottom:var(--space-md);font-size:var(--font-md);">Activité en Temps Réel</h3>
          <div id="activity-feed" class="activity-feed"></div>
        </div>
      </div>

      <!-- Charts row -->
      <div class="dashboard-row">
        <div class="glass-card">
          <h3 style="margin-bottom:var(--space-md);font-size:var(--font-md);">Agents par Service</h3>
          <canvas id="bar-chart"></canvas>
        </div>
        <div class="glass-card">
          <h3 style="margin-bottom:var(--space-md);font-size:var(--font-md);">Répartition des Statuts</h3>
          <div class="donut-chart-container">
            <canvas id="donut-chart"></canvas>
            <div id="donut-legend" class="donut-chart-legend"></div>
          </div>
        </div>
      </div>
    </div>
  `;

    document.getElementById('dashboard-time').textContent = new Date().toLocaleTimeString('fr-CH');

    try {
        const [stats, { services }] = await Promise.all([
            api.getStats(),
            api.getServices()
        ]);

        // KPIs
        document.getElementById('dashboard-kpis').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-icon">🤖</div>
        <div class="kpi-value">${stats.totalAgents}</div>
        <div class="kpi-label">Agents Total</div>
        <div class="kpi-change positive">▲ ${stats.activeAgents} actifs</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon">✅</div>
        <div class="kpi-value">${stats.completedTasks}</div>
        <div class="kpi-label">Tâches Complétées</div>
        <div class="kpi-change positive">${stats.completionRate}% taux de complétion</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon">⏱️</div>
        <div class="kpi-value">${stats.totalTimeSaved}<span style="font-size:var(--font-sm);font-weight:400;">min</span></div>
        <div class="kpi-label">Temps Soignant Économisé</div>
        <div class="kpi-change positive">≈ ${Math.round(stats.totalTimeSaved / 60)}h aujourd'hui</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon">📈</div>
        <div class="kpi-value">${stats.avgEfficiency}<span style="font-size:var(--font-sm);font-weight:400;">%</span></div>
        <div class="kpi-label">Efficacité Moyenne</div>
        <div class="kpi-change ${stats.avgEfficiency > 75 ? 'positive' : 'negative'}">${stats.avgEfficiency > 75 ? '▲ Excellent' : '▼ À améliorer'}</div>
      </div>
    `;

        // Services grid
        document.getElementById('service-grid').innerHTML = services.map(s => `
      <div class="service-card">
        <div class="service-icon">${s.icon}</div>
        <div class="service-name">${s.name}</div>
        <div class="service-stats">
          <span class="service-stat"><span style="color:var(--status-active)">●</span> ${s.activeAgents}</span>
          <span class="service-stat"><span style="color:var(--status-idle)">●</span> ${s.idleAgents}</span>
          <span class="service-stat"><span style="color:var(--status-sleeping)">●</span> ${s.sleepingAgents}</span>
          <span class="service-stat"><span style="color:var(--status-error)">●</span> ${s.errorAgents}</span>
        </div>
        <div style="margin-top:8px;">
          <div class="progress-bar">
            <div class="progress-fill" style="width:${s.avgEfficiency}%"></div>
          </div>
          <span style="font-size:var(--font-xs);color:var(--text-tertiary)">Efficacité: ${s.avgEfficiency}%</span>
        </div>
        <div class="service-color-bar" style="background:${s.color}"></div>
      </div>
    `).join('');

        // Bar chart
        const barCanvas = document.getElementById('bar-chart');
        if (barCanvas) {
            drawBarChart(barCanvas, services.map(s => ({
                label: s.name.substring(0, 6),
                value: s.agentCount,
                color: s.color
            })), { width: barCanvas.parentElement.offsetWidth - 48, height: 200 });
        }

        // Donut chart
        const donutCanvas = document.getElementById('donut-chart');
        if (donutCanvas) {
            const segments = [
                { label: 'Actifs', value: stats.activeAgents, color: '#22c55e' },
                { label: 'Inactifs', value: stats.idleAgents, color: '#3b82f6' },
                { label: 'Dormants', value: stats.sleepingAgents, color: '#64748b' },
                { label: 'Erreur', value: stats.errorAgents, color: '#ef4444' }
            ];
            drawDonutChart(donutCanvas, segments, { centerText: stats.totalAgents.toString(), centerSub: 'agents' });
            document.getElementById('donut-legend').innerHTML = segments.map(s => `
        <div class="donut-legend-item">
          <div class="donut-legend-color" style="background:${s.color}"></div>
          <span>${s.label}: ${s.value}</span>
        </div>
      `).join('');
        }

        // Populate activity feed from state
        const feed = document.getElementById('activity-feed');
        if (state.activityLog.length === 0) {
            feed.innerHTML = '<div class="activity-item" style="color:var(--text-tertiary)">En attente d\'activité des agents...</div>';
        } else {
            feed.innerHTML = state.activityLog.slice(0, 15).map(a => `
        <div class="activity-item">
          <span class="activity-time">${a.time}</span>
          <span>${a.text}</span>
        </div>
      `).join('');
        }

    } catch (err) {
        console.error('Dashboard error:', err);
        container.innerHTML += '<p style="color:var(--status-error);padding:16px;">Erreur chargement des données</p>';
    }
}
