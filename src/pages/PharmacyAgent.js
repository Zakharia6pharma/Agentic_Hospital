// Pharmacy Agent Page — ReAct Pattern Demo
import { api } from '../utils/api.js';

export async function renderPharmacyAgent(container, state) {
    const { medications } = await api.getStock();
    const { providers } = await api.getInsurances();

    container.innerHTML = `
    <div class="animate-in">
      <div class="page-header">
        <div>
          <h1>💊 Agent Pharmacie — ReAct</h1>
          <p class="page-subtitle">Vérification d'interactions médicamenteuses avec raisonnement transparent</p>
        </div>
      </div>

      <div class="pharmacy-layout">
        <!-- Left: Form -->
        <div>
          <div class="glass-card">
            <h3 style="margin-bottom:var(--space-lg);font-size:var(--font-md);">🔍 Vérification d'Interaction</h3>
            <div class="pharmacy-form">
              <div class="form-group">
                <label>Médicament 1</label>
                <select id="drug1" class="select-input">
                  <option value="">— Sélectionner —</option>
                  ${medications.map(m => `<option value="${m.id}">${m.name} (${m.category})</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label>Médicament 2</label>
                <select id="drug2" class="select-input">
                  <option value="">— Sélectionner —</option>
                  ${medications.map(m => `<option value="${m.id}">${m.name} (${m.category})</option>`).join('')}
                </select>
              </div>
              <button class="btn btn-primary" id="check-interaction-btn" style="align-self:flex-start;">
                🧠 Lancer l'Analyse ReAct
              </button>
            </div>
          </div>

          <!-- Insurance verification -->
          <div class="glass-card" style="margin-top:var(--space-lg);">
            <h3 style="margin-bottom:var(--space-lg);font-size:var(--font-md);">🏦 Vérification Couverture Assurance</h3>
            <div class="pharmacy-form">
              <div class="form-group">
                <label>Médicament</label>
                <select id="ins-medication" class="select-input">
                  ${medications.map(m => `<option value="${m.id}">${m.name}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label>Assurance</label>
                <select id="ins-provider" class="select-input">
                  ${providers.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
                </select>
              </div>
              <button class="btn btn-secondary" id="check-insurance-btn" style="align-self:flex-start;">
                Vérifier la Couverture
              </button>
              <div id="insurance-result"></div>
            </div>
          </div>
        </div>

        <!-- Right: ReAct Trace -->
        <div>
          <div class="glass-card" id="react-trace-panel">
            <h3 style="margin-bottom:var(--space-md);font-size:var(--font-md);">🧠 Trace ReAct (Reason + Action)</h3>
            <p style="font-size:var(--font-sm);color:var(--text-tertiary);margin-bottom:var(--space-lg);">
              Sélectionnez deux médicaments et lancez l'analyse pour voir le raisonnement de l'agent.
            </p>
            <div id="react-trace" class="react-trace"></div>
          </div>
        </div>
      </div>

      <!-- Stock Section -->
      <div class="stock-section">
        <div class="glass-card" style="margin-top:var(--space-xl);">
          <h3 style="margin-bottom:var(--space-lg);font-size:var(--font-md);">📦 État des Stocks</h3>
          <table class="data-table">
            <thead>
              <tr>
                <th>Médicament</th>
                <th>Catégorie</th>
                <th>Stock</th>
                <th>Niveau</th>
              </tr>
            </thead>
            <tbody>
              ${medications.map(m => {
        const percent = Math.round((m.stock / m.stockMax) * 100);
        const level = percent > 60 ? '' : percent > 30 ? 'warning' : 'danger';
        return `
                  <tr>
                    <td style="font-weight:600;">${m.name}</td>
                    <td style="color:var(--text-secondary);">${m.category}</td>
                    <td>${m.stock} / ${m.stockMax} ${m.unit}</td>
                    <td>
                      <div class="stock-bar">
                        <div class="progress-bar" style="width:120px;">
                          <div class="progress-fill ${level}" style="width:${percent}%"></div>
                        </div>
                        <span class="stock-percent">${percent}%</span>
                      </div>
                    </td>
                  </tr>
                `;
    }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

    // Check interaction handler
    document.getElementById('check-interaction-btn').addEventListener('click', async () => {
        const drug1 = document.getElementById('drug1').value;
        const drug2 = document.getElementById('drug2').value;
        if (!drug1 || !drug2) return alert('Sélectionnez deux médicaments');
        if (drug1 === drug2) return alert('Sélectionnez deux médicaments différents');

        const traceDiv = document.getElementById('react-trace');
        traceDiv.innerHTML = '<div style="color:var(--text-tertiary);font-size:var(--font-sm);">Analyse en cours...</div>';

        try {
            const result = await api.checkInteraction(drug1, drug2);

            // Animate trace steps one by one
            traceDiv.innerHTML = '';
            for (let i = 0; i < result.reactTrace.length; i++) {
                const step = result.reactTrace[i];
                await new Promise(resolve => setTimeout(resolve, 400));
                const el = document.createElement('div');
                el.className = `react-step ${step.type}`;
                el.style.animationDelay = `${i * 0.1}s`;
                el.innerHTML = `
          <span class="react-step-type">${step.type}</span>
          <span class="react-step-content">${step.content}</span>
        `;
                traceDiv.appendChild(el);
                traceDiv.scrollTop = traceDiv.scrollHeight;
            }

            // Human approval notice
            if (result.humanApprovalRequired) {
                const notice = document.createElement('div');
                notice.style.cssText = 'margin-top:var(--space-md);padding:var(--space-md);background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.3);border-radius:var(--radius-md);';
                notice.innerHTML = `
          <div style="font-weight:700;color:#ef4444;font-size:var(--font-sm);">⚠️ Validation Humaine Requise (Human-in-the-Loop)</div>
          <p style="font-size:var(--font-xs);color:var(--text-secondary);margin-top:4px;">Cette interaction est classée GRAVE. Un pharmacien doit valider manuellement avant de procéder.</p>
          <div style="margin-top:var(--space-sm);display:flex;gap:var(--space-sm);">
            <button class="btn btn-danger" style="font-size:var(--font-xs);">❌ Rejeter</button>
            <button class="btn btn-primary" style="font-size:var(--font-xs);">✅ Approuver avec réserve</button>
          </div>
        `;
                traceDiv.appendChild(notice);
            }

        } catch (err) {
            traceDiv.innerHTML = '<p style="color:var(--status-error);">Erreur lors de l\'analyse</p>';
        }
    });

    // Insurance check handler
    document.getElementById('check-insurance-btn').addEventListener('click', async () => {
        const medicationId = document.getElementById('ins-medication').value;
        const insuranceId = document.getElementById('ins-provider').value;

        try {
            const result = await api.verifyInsurance(medicationId, insuranceId);
            document.getElementById('insurance-result').innerHTML = `
        <div style="margin-top:var(--space-md);padding:var(--space-md);background:${result.covered ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)'};border:1px solid ${result.covered ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'};border-radius:var(--radius-md);">
          <div style="font-weight:700;color:${result.covered ? 'var(--status-active)' : 'var(--status-error)'};font-size:var(--font-sm);">
            ${result.covered ? '✅ Couvert' : '❌ Non couvert'}
          </div>
          <p style="font-size:var(--font-xs);color:var(--text-secondary);margin-top:4px;">
            ${result.message}
          </p>
          <p style="font-size:var(--font-xs);color:var(--text-tertiary);margin-top:2px;">
            Coût estimé patient: ${result.estimatedCost} CHF
          </p>
        </div>
      `;
        } catch (err) {
            document.getElementById('insurance-result').innerHTML = '<p style="color:var(--status-error);">Erreur</p>';
        }
    });
}
