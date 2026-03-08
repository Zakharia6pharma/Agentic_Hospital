// Colloquium — End-of-Day Summary Page
import { api } from '../utils/api.js';
import { tts } from '../utils/tts.js';

export async function renderColloquium(container, state) {
    container.innerHTML = `
    <div class="animate-in">
      <div class="page-header">
        <div>
          <h1>📋 Colloque de Fin de Journée</h1>
          <p class="page-subtitle">Résumé des activités et planification du lendemain via distillation de mémoire</p>
        </div>
      </div>

      <!-- TTS Controls -->
      <div class="tts-controls">
        <button class="tts-btn" id="tts-play-btn">▶</button>
        <div class="tts-info">
          <div class="tts-title">Résumé Vocal</div>
          <div class="tts-status" id="tts-status">Prêt — Appuyez pour écouter le résumé</div>
        </div>
        <button class="btn btn-secondary" id="tts-stop-btn" style="font-size:var(--font-xs);">⏹ Stop</button>
      </div>

      <div id="colloquium-content">
        <div class="shimmer" style="height:400px;border-radius:var(--radius-lg);"></div>
      </div>
    </div>
  `;

    if (!state.currentUser) return;

    try {
        const summary = await api.getColloquium(state.currentUser.id);

        document.getElementById('colloquium-content').innerHTML = `
      <div class="colloquium-layout">
        <div class="colloquium-main">
          <!-- Highlights -->
          <div class="colloquium-section">
            <h3>📊 Points Clés de la Journée</h3>
            ${summary.highlights.map(h => `
              <div class="colloquium-highlight">${h}</div>
            `).join('')}
          </div>

          <!-- Critical Events -->
          ${summary.criticalEvents.length > 0 ? `
            <div class="colloquium-section" style="border-color:rgba(239,68,68,0.3);">
              <h3>🚨 Événements Critiques</h3>
              ${summary.criticalEvents.map(e => `
                <div class="colloquium-highlight" style="background:rgba(239,68,68,0.08);border-left:3px solid var(--status-error);padding-left:var(--space-md);">
                  ${e}
                </div>
              `).join('')}
            </div>
          ` : ''}

          <!-- Tomorrow Plan -->
          <div class="colloquium-section">
            <h3>📅 Plan pour Demain</h3>
            ${summary.tomorrowPlan.map(item => `
              <div class="tomorrow-item">
                <span class="tomorrow-check">→</span>
                <span>${item}</span>
              </div>
            `).join('')}
          </div>

          <!-- Agent Summary Table -->
          <div class="colloquium-section">
            <h3>🤖 Résumé des Agents</h3>
            <div class="agent-summary-list">
              ${summary.agentsSummary.map(a => `
                <div class="agent-summary-item">
                  <span style="font-weight:600;">${a.name}</span>
                  <span class="status-badge ${a.status}" style="font-size:10px;padding:2px 8px;">
                    <span class="status-dot"></span>
                    ${a.status}
                  </span>
                  <span>${a.tasksCompleted} tâches</span>
                  <span>${a.efficiency}%</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="colloquium-sidebar">
          <div class="colloquium-metric">
            <div class="colloquium-metric-value" style="color:var(--accent-blue);">${summary.totalTasksCompleted}</div>
            <div class="colloquium-metric-label">Tâches Complétées</div>
          </div>
          <div class="colloquium-metric">
            <div class="colloquium-metric-value" style="color:var(--accent-teal);">${summary.totalTimeSaved}<span style="font-size:var(--font-sm);">min</span></div>
            <div class="colloquium-metric-label">Temps Économisé</div>
          </div>
          <div class="colloquium-metric">
            <div class="colloquium-metric-value" style="color:${summary.overallEfficiency > 75 ? 'var(--status-active)' : 'var(--accent-amber)'};">${summary.overallEfficiency}%</div>
            <div class="colloquium-metric-label">Efficacité Globale</div>
          </div>
          <div class="colloquium-metric">
            <div class="colloquium-metric-value">${summary.agentsSummary.length}</div>
            <div class="colloquium-metric-label">Agents Gérés</div>
          </div>
        </div>
      </div>
    `;

        // TTS
        const fullText = [
            `Colloque de fin de journée pour ${summary.employeeName}.`,
            ...summary.highlights,
            summary.criticalEvents.length > 0 ? 'Événements critiques : ' + summary.criticalEvents.join('. ') : '',
            'Plan pour demain :',
            ...summary.tomorrowPlan
        ].filter(Boolean).join(' ');

        tts.onStateChange = (s) => {
            const statusEl = document.getElementById('tts-status');
            const btnEl = document.getElementById('tts-play-btn');
            if (!statusEl || !btnEl) return;
            if (s === 'playing') { statusEl.textContent = '🔊 Lecture en cours...'; btnEl.textContent = '⏸'; }
            else if (s === 'paused') { statusEl.textContent = '⏸ En pause'; btnEl.textContent = '▶'; }
            else { statusEl.textContent = 'Prêt — Appuyez pour écouter'; btnEl.textContent = '▶'; }
        };

        document.getElementById('tts-play-btn').addEventListener('click', () => {
            if (tts.state === 'stopped') tts.speak(fullText);
            else tts.toggle();
        });

        document.getElementById('tts-stop-btn').addEventListener('click', () => tts.stop());

    } catch (err) {
        console.error('Colloquium error:', err);
        document.getElementById('colloquium-content').innerHTML = '<p style="color:var(--status-error);padding:16px;">Erreur de chargement du colloque</p>';
    }
}
