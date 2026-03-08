// Leaderboard Page
import { api } from '../utils/api.js';

export async function renderLeaderboard(container, state) {
    container.innerHTML = `
    <div class="animate-in">
      <div class="page-header">
        <div>
          <h1>🏆 Classement Quotidien</h1>
          <p class="page-subtitle">Performance des employés basée sur l'efficacité de leurs agents</p>
        </div>
        <div id="leaderboard-date" style="font-size:var(--font-sm);color:var(--text-secondary);"></div>
      </div>

      <!-- Podium -->
      <div id="podium" class="leaderboard-podium"></div>

      <!-- Full rankings -->
      <div class="glass-card">
        <div class="leaderboard-header">
          <span>#</span>
          <span>Employé</span>
          <span style="text-align:center;">Score</span>
          <span style="text-align:center;">Tâches</span>
          <span style="text-align:center;">Temps Éco.</span>
          <span style="text-align:center;">Efficacité</span>
        </div>
        <div id="leaderboard-list" class="leaderboard-list"></div>
      </div>
    </div>
  `;

    try {
        const { date, rankings } = await api.getLeaderboard(30);
        document.getElementById('leaderboard-date').textContent = new Date(date).toLocaleDateString('fr-CH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

        // Podium (top 3)
        const medals = ['🥇', '🥈', '🥉'];
        if (rankings.length >= 3) {
            document.getElementById('podium').innerHTML = [rankings[1], rankings[0], rankings[2]].map((r, idx) => {
                const place = idx === 0 ? 2 : idx === 1 ? 1 : 3;
                return `
          <div class="podium-place podium-${place}">
            <div class="podium-rank">${medals[place - 1]}</div>
            <div class="podium-avatar">${r.roleIcon}</div>
            <div class="podium-name">${r.employeeName}</div>
            <div class="podium-role">${r.role} — ${r.service}</div>
            <div class="podium-score">${r.score}</div>
            <div class="podium-score-label">points</div>
          </div>
        `;
            }).join('');
        }

        // Full list (skip top 3)
        document.getElementById('leaderboard-list').innerHTML = rankings.slice(3).map((r, i) => `
      <div class="leaderboard-row">
        <span class="leaderboard-rank">${i + 4}</span>
        <div class="leaderboard-user">
          <span class="leaderboard-user-icon">${r.roleIcon}</span>
          <div>
            <div class="leaderboard-user-name">${r.employeeName}</div>
            <div class="leaderboard-user-role">${r.role} — ${r.service}</div>
          </div>
        </div>
        <span class="leaderboard-value" style="font-weight:700;color:var(--accent-blue);">${r.score}</span>
        <span class="leaderboard-value">${r.tasksCompleted}</span>
        <span class="leaderboard-value">${r.timeSaved} min</span>
        <span class="leaderboard-value">${r.efficiency}%</span>
      </div>
    `).join('');

    } catch (err) {
        console.error('Leaderboard error:', err);
        container.innerHTML += '<p style="color:var(--status-error);padding:16px;">Erreur de chargement</p>';
    }
}
