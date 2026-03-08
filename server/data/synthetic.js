// Synthetic data generator for HUG-Agentic-OS MVP
// Generates realistic hospital data: services, employees, agents, medications, tasks

const SERVICES = [
    { id: 'pharmacie', name: 'Pharmacie', floor: 0, color: '#22d3ee', icon: '💊', description: 'Gestion des médicaments et interactions' },
    { id: 'urgences', name: 'Urgences', floor: 0, color: '#ef4444', icon: '🚨', description: 'Service d\'accueil des urgences' },
    { id: 'chirurgie', name: 'Chirurgie', floor: 1, color: '#a855f7', icon: '🔬', description: 'Bloc opératoire et chirurgie' },
    { id: 'pediatrie', name: 'Pédiatrie', floor: 1, color: '#f59e0b', icon: '👶', description: 'Soins pédiatriques' },
    { id: 'oncologie', name: 'Oncologie', floor: 2, color: '#10b981', icon: '🧬', description: 'Traitement des cancers' },
    { id: 'cardiologie', name: 'Cardiologie', floor: 2, color: '#f43f5e', icon: '❤️', description: 'Soins cardiovasculaires' },
    { id: 'neurologie', name: 'Neurologie', floor: 3, color: '#6366f1', icon: '🧠', description: 'Système nerveux et cerveau' }
];

const ROLES = [
    { id: 'pharmacien', name: 'Pharmacien(ne)', icon: '💊' },
    { id: 'infirmier', name: 'Infirmier(ère)', icon: '🩺' },
    { id: 'medecin', name: 'Médecin', icon: '👨‍⚕️' },
    { id: 'aide_soignant', name: 'Aide-soignant(e)', icon: '🤲' },
    { id: 'technicien_labo', name: 'Technicien(ne) labo', icon: '🔬' }
];

const FIRST_NAMES = ['Marie', 'Jean', 'Sophie', 'Pierre', 'Claire', 'Luc', 'Émilie', 'Thomas', 'Isabelle', 'Nicolas', 'Laure', 'François', 'Nathalie', 'Marc', 'Céline', 'Antoine', 'Julie', 'Philippe', 'Camille', 'David', 'Léa', 'Sébastien', 'Valérie', 'Olivier', 'Aurélie', 'Christophe', 'Sandrine', 'Laurent', 'Caroline', 'Frédéric', 'Mélanie', 'Éric', 'Stéphanie', 'Guillaume', 'Patricia', 'Maxime', 'Véronique', 'Raphaël', 'Catherine', 'Julien'];
const LAST_NAMES = ['Müller', 'Bonnet', 'Dupont', 'Favre', 'Rochat', 'Martin', 'Blanc', 'Morel', 'Girard', 'Perrin', 'Roux', 'Bernard', 'Weber', 'Chevalier', 'Dumont', 'Fournier', 'Leroy', 'Moreau', 'Simon', 'Laurent', 'Gauthier', 'Garcia', 'Petit', 'André', 'Mercier', 'Schmid', 'Richard', 'Besson', 'Arnaud', 'Picard', 'Fontaine', 'Lemaire', 'Hubert', 'Renard', 'Fischer', 'Barbier', 'Tessier', 'Collet', 'Marchand', 'Vidal'];

const AGENT_TYPES = [
    { id: 'verification_medicaments', name: 'Vérification Médicaments', description: 'Vérifie les interactions médicamenteuses et contre-indications', services: ['pharmacie'] },
    { id: 'gestion_stock', name: 'Gestion des Stocks', description: 'Surveille les niveaux de stock et déclenche les commandes', services: ['pharmacie'] },
    { id: 'couverture_assurance', name: 'Couverture Assurance', description: 'Valide la prise en charge par l\'assurance maladie', services: ['pharmacie'] },
    { id: 'triage', name: 'Triage Patient', description: 'Aide au triage et priorisation des patients', services: ['urgences'] },
    { id: 'monitoring_vital', name: 'Monitoring Signes Vitaux', description: 'Surveille les constantes et alerte en cas d\'anomalie', services: ['urgences', 'cardiologie', 'neurologie'] },
    { id: 'planification_chirurgie', name: 'Planification Chirurgie', description: 'Optimise le planning du bloc opératoire', services: ['chirurgie'] },
    { id: 'suivi_post_op', name: 'Suivi Post-Opératoire', description: 'Suit la récupération post-chirurgicale', services: ['chirurgie'] },
    { id: 'dosage_pediatrique', name: 'Dosage Pédiatrique', description: 'Calcule les dosages adaptés à l\'âge et au poids', services: ['pediatrie'] },
    { id: 'protocole_chimio', name: 'Protocole Chimiothérapie', description: 'Gère les protocoles de chimiothérapie', services: ['oncologie'] },
    { id: 'analyse_ecg', name: 'Analyse ECG', description: 'Analyse et interprète les électrocardiogrammes', services: ['cardiologie'] },
    { id: 'analyse_imagerie', name: 'Analyse Imagerie', description: 'Aide à l\'interprétation des IRM et scanners', services: ['neurologie'] },
    { id: 'planification_soins', name: 'Planification des Soins', description: 'Organise le planning des soins infirmiers', services: ['pediatrie', 'oncologie', 'cardiologie', 'neurologie'] },
    { id: 'documentation', name: 'Documentation Clinique', description: 'Aide à la rédaction des rapports cliniques', services: ['pharmacie', 'urgences', 'chirurgie', 'pediatrie', 'oncologie', 'cardiologie', 'neurologie'] },
    { id: 'analyse_labo', name: 'Analyse Laboratoire', description: 'Interprète les résultats de laboratoire', services: ['pharmacie', 'urgences', 'oncologie'] }
];

const MEDICATIONS = [
    { id: 'paracetamol', name: 'Paracétamol', category: 'Antalgique', stock: 2450, unit: 'comprimés', stockMax: 3000 },
    { id: 'ibuprofene', name: 'Ibuprofène', category: 'Anti-inflammatoire', stock: 1800, unit: 'comprimés', stockMax: 2500 },
    { id: 'amoxicilline', name: 'Amoxicilline', category: 'Antibiotique', stock: 890, unit: 'gélules', stockMax: 1500 },
    { id: 'metformine', name: 'Metformine', category: 'Antidiabétique', stock: 1200, unit: 'comprimés', stockMax: 2000 },
    { id: 'omeprazole', name: 'Oméprazole', category: 'IPP', stock: 650, unit: 'gélules', stockMax: 1000 },
    { id: 'warfarine', name: 'Warfarine', category: 'Anticoagulant', stock: 340, unit: 'comprimés', stockMax: 500 },
    { id: 'lisinopril', name: 'Lisinopril', category: 'Antihypertenseur', stock: 780, unit: 'comprimés', stockMax: 1200 },
    { id: 'atorvastatine', name: 'Atorvastatine', category: 'Statine', stock: 920, unit: 'comprimés', stockMax: 1500 },
    { id: 'morphine', name: 'Morphine', category: 'Opioïde', stock: 120, unit: 'ampoules', stockMax: 200 },
    { id: 'insuline', name: 'Insuline Glargine', category: 'Insuline', stock: 85, unit: 'stylos', stockMax: 150 },
    { id: 'clopidogrel', name: 'Clopidogrel', category: 'Antiplaquettaire', stock: 430, unit: 'comprimés', stockMax: 700 },
    { id: 'diazepam', name: 'Diazépam', category: 'Benzodiazépine', stock: 210, unit: 'comprimés', stockMax: 400 },
    { id: 'ciprofloxacine', name: 'Ciprofloxacine', category: 'Antibiotique', stock: 560, unit: 'comprimés', stockMax: 800 },
    { id: 'prednisolone', name: 'Prednisolone', category: 'Corticostéroïde', stock: 380, unit: 'comprimés', stockMax: 600 },
    { id: 'furosemide', name: 'Furosémide', category: 'Diurétique', stock: 670, unit: 'comprimés', stockMax: 1000 }
];

const DRUG_INTERACTIONS = [
    { drug1: 'warfarine', drug2: 'ibuprofene', severity: 'grave', description: 'Risque hémorragique majeur. L\'ibuprofène potentialise l\'effet anticoagulant de la warfarine.', recommendation: 'Association CONTRE-INDIQUÉE. Utiliser le paracétamol comme alternative antalgique.' },
    { drug1: 'warfarine', drug2: 'amoxicilline', severity: 'modérée', description: 'L\'amoxicilline peut augmenter l\'INR et le risque de saignement.', recommendation: 'Surveillance renforcée de l\'INR. Ajuster la dose de warfarine si nécessaire.' },
    { drug1: 'metformine', drug2: 'ciprofloxacine', severity: 'modérée', description: 'Risque d\'hypoglycémie ou d\'hyperglycémie par modification du métabolisme du glucose.', recommendation: 'Surveillance glycémique renforcée pendant le traitement antibiotique.' },
    { drug1: 'lisinopril', drug2: 'ibuprofene', severity: 'modérée', description: 'Les AINS réduisent l\'effet antihypertenseur et augmentent le risque d\'insuffisance rénale.', recommendation: 'Éviter l\'usage prolongé d\'AINS. Surveiller la pression artérielle et la fonction rénale.' },
    { drug1: 'clopidogrel', drug2: 'omeprazole', severity: 'modérée', description: 'L\'oméprazole réduit l\'activation du clopidogrel par inhibition du CYP2C19.', recommendation: 'Remplacer l\'oméprazole par le pantoprazole qui a moins d\'interaction.' },
    { drug1: 'morphine', drug2: 'diazepam', severity: 'grave', description: 'Dépression respiratoire additive potentiellement fatale.', recommendation: 'Association à éviter. Si nécessaire, réduire les doses et monitorer la respiration en continu.' },
    { drug1: 'warfarine', drug2: 'atorvastatine', severity: 'modérée', description: 'L\'atorvastatine peut augmenter l\'effet anticoagulant de la warfarine.', recommendation: 'Contrôle INR à l\'initiation et lors des changements de dose.' },
    { drug1: 'furosemide', drug2: 'lisinopril', severity: 'légère', description: 'Risque d\'hypotension orthostatique à l\'initiation.', recommendation: 'Débuter à faible dose. Surveiller la pression artérielle en position debout.' },
    { drug1: 'insuline', drug2: 'prednisolone', severity: 'grave', description: 'Les corticostéroïdes augmentent la glycémie et contrecarrent l\'effet de l\'insuline.', recommendation: 'Augmentation fréquente de la dose d\'insuline nécessaire. Surveillance glycémique rapprochée.' },
    { drug1: 'diazepam', drug2: 'omeprazole', severity: 'légère', description: 'L\'oméprazole peut ralentir le métabolisme du diazépam.', recommendation: 'Surveiller la sédation. Envisager de réduire la dose de diazépam.' }
];

const INSURANCE_PROVIDERS = [
    { id: 'css', name: 'CSS Assurance', coverage: 0.92 },
    { id: 'swica', name: 'SWICA', coverage: 0.88 },
    { id: 'helsana', name: 'Helsana', coverage: 0.90 },
    { id: 'groupe_mutuel', name: 'Groupe Mutuel', coverage: 0.85 },
    { id: 'concordia', name: 'Concordia', coverage: 0.87 },
    { id: 'visana', name: 'Visana', coverage: 0.91 },
    { id: 'sanitas', name: 'Sanitas', coverage: 0.89 },
    { id: 'assura', name: 'Assura', coverage: 0.83 }
];

function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function generateId() {
    return Math.random().toString(36).substring(2, 10);
}

function generateEmployees() {
    const employees = [];
    const usedNames = new Set();

    const distribution = [
        { service: 'pharmacie', roles: ['pharmacien', 'technicien_labo'], count: 6 },
        { service: 'urgences', roles: ['medecin', 'infirmier', 'aide_soignant'], count: 7 },
        { service: 'chirurgie', roles: ['medecin', 'infirmier', 'aide_soignant'], count: 6 },
        { service: 'pediatrie', roles: ['medecin', 'infirmier', 'aide_soignant'], count: 5 },
        { service: 'oncologie', roles: ['medecin', 'infirmier', 'technicien_labo'], count: 6 },
        { service: 'cardiologie', roles: ['medecin', 'infirmier', 'technicien_labo'], count: 5 },
        { service: 'neurologie', roles: ['medecin', 'infirmier', 'aide_soignant'], count: 5 }
    ];

    for (const dept of distribution) {
        for (let i = 0; i < dept.count; i++) {
            let firstName, lastName, fullName;
            let attempts = 0;
            do {
                firstName = pick(FIRST_NAMES);
                lastName = pick(LAST_NAMES);
                fullName = `${firstName} ${lastName}`;
                attempts++;
            } while (usedNames.has(fullName) && attempts < 100);
            usedNames.add(fullName);

            const role = ROLES.find(r => r.id === pick(dept.roles));
            employees.push({
                id: generateId(),
                firstName,
                lastName,
                fullName,
                role: role.id,
                roleName: role.name,
                roleIcon: role.icon,
                service: dept.service,
                serviceName: SERVICES.find(s => s.id === dept.service).name,
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${firstName}${lastName}`,
                quota: {
                    maxAgents: rand(3, 6),
                    maxTokensPerDay: rand(50000, 200000),
                    budgetPerDay: rand(50, 200),
                    usedTokensToday: 0,
                    usedBudgetToday: 0
                },
                score: rand(600, 1000),
                tasksCompleted: rand(15, 80),
                joinedDate: new Date(2025, rand(0, 11), rand(1, 28)).toISOString()
            });
        }
    }
    return employees;
}

function generateAgents(employees) {
    const agents = [];
    const statuses = ['active', 'idle', 'sleeping', 'error'];
    const statusWeights = [0.45, 0.30, 0.20, 0.05];

    for (const emp of employees) {
        const numAgents = rand(1, emp.quota.maxAgents);
        const serviceId = emp.service;
        const possibleTypes = AGENT_TYPES.filter(t => t.services.includes(serviceId));

        for (let i = 0; i < numAgents; i++) {
            const agentType = pick(possibleTypes);
            const r = Math.random();
            let status, cumulative = 0;
            for (let j = 0; j < statuses.length; j++) {
                cumulative += statusWeights[j];
                if (r <= cumulative) { status = statuses[j]; break; }
            }

            const tasksCompleted = rand(5, 50);
            const avgTime = rand(2, 45);
            const efficiency = Math.min(100, rand(60, 99));
            const tokensUsed = rand(1000, 30000);

            agents.push({
                id: generateId(),
                name: `${agentType.name} #${rand(100, 999)}`,
                type: agentType.id,
                typeName: agentType.name,
                typeDescription: agentType.description,
                employeeId: emp.id,
                employeeName: emp.fullName,
                service: serviceId,
                serviceName: SERVICES.find(s => s.id === serviceId).name,
                status,
                tasksCompleted,
                tasksToday: rand(0, 12),
                avgResponseTime: avgTime,
                efficiency,
                tokensUsed,
                costToday: parseFloat((tokensUsed * 0.002).toFixed(2)),
                lastActive: new Date(Date.now() - rand(0, 3600000)).toISOString(),
                createdAt: new Date(Date.now() - rand(86400000, 2592000000)).toISOString(),
                logs: generateAgentLogs(agentType.name, status)
            });

            emp.quota.usedTokensToday += tokensUsed;
            emp.quota.usedBudgetToday += parseFloat((tokensUsed * 0.002).toFixed(2));
        }
    }
    return agents;
}

function generateAgentLogs(typeName, status) {
    const logs = [];
    const now = Date.now();
    const actions = [
        `Initialisation du module ${typeName}`,
        'Connexion au DPI via FHIR R4...',
        'Récupération des données patient',
        'Analyse en cours...',
        'Consultation de la base de connaissances RAG',
        'Vérification de conformité LPD',
        'Génération du rapport',
        'Envoi de la notification au soignant',
        'Mise à jour du dossier patient',
        'Tâche terminée avec succès'
    ];

    const count = status === 'active' ? rand(5, 10) : rand(2, 5);
    for (let i = 0; i < count; i++) {
        logs.push({
            timestamp: new Date(now - (count - i) * 60000 * rand(1, 5)).toISOString(),
            level: i === count - 1 && status === 'error' ? 'error' : 'info',
            message: i < actions.length ? actions[i] : pick(actions)
        });
    }
    return logs;
}

function generateTasks(agents) {
    const tasks = [];
    const taskNames = [
        'Vérification interaction médicamenteuse',
        'Mise à jour stock pharmacie',
        'Contrôle couverture assurance',
        'Triage patient urgences',
        'Monitoring constantes vitales',
        'Planification bloc opératoire',
        'Suivi post-opératoire patient',
        'Calcul dosage pédiatrique',
        'Vérification protocole chimiothérapie',
        'Analyse ECG automatisée',
        'Interprétation IRM cérébrale',
        'Rédaction rapport clinique',
        'Analyse résultats laboratoire',
        'Planification soins infirmiers',
        'Alerte anomalie détectée'
    ];

    for (const agent of agents) {
        const numTasks = rand(2, 8);
        for (let i = 0; i < numTasks; i++) {
            const completed = Math.random() > 0.15;
            tasks.push({
                id: generateId(),
                name: pick(taskNames),
                agentId: agent.id,
                agentName: agent.name,
                service: agent.service,
                status: completed ? 'completed' : (Math.random() > 0.5 ? 'in_progress' : 'pending'),
                duration: rand(5, 180),
                timeSaved: rand(10, 120),
                priority: pick(['low', 'medium', 'high', 'critical']),
                createdAt: new Date(Date.now() - rand(0, 86400000)).toISOString(),
                completedAt: completed ? new Date(Date.now() - rand(0, 43200000)).toISOString() : null
            });
        }
    }
    return tasks;
}

function computeLeaderboard(employees, agents, tasks) {
    return employees.map(emp => {
        const empAgents = agents.filter(a => a.employeeId === emp.id);
        const empTasks = tasks.filter(t => empAgents.some(a => a.id === t.agentId));
        const completedTasks = empTasks.filter(t => t.status === 'completed');
        const totalTimeSaved = completedTasks.reduce((sum, t) => sum + t.timeSaved, 0);
        const avgEfficiency = empAgents.length > 0
            ? Math.round(empAgents.reduce((sum, a) => sum + a.efficiency, 0) / empAgents.length)
            : 0;

        const score = Math.round(
            completedTasks.length * 10 +
            totalTimeSaved * 0.5 +
            avgEfficiency * 2
        );

        return {
            employeeId: emp.id,
            employeeName: emp.fullName,
            role: emp.roleName,
            roleIcon: emp.roleIcon,
            service: emp.serviceName,
            serviceId: emp.service,
            avatar: emp.avatar,
            score,
            tasksCompleted: completedTasks.length,
            timeSaved: totalTimeSaved,
            efficiency: avgEfficiency,
            activeAgents: empAgents.filter(a => a.status === 'active').length,
            totalAgents: empAgents.length
        };
    }).sort((a, b) => b.score - a.score);
}

function generateColloquiumSummary(employee, agents, tasks) {
    const empAgents = agents.filter(a => a.employeeId === employee.id);
    const empTasks = tasks.filter(t => empAgents.some(a => a.id === t.agentId));
    const completed = empTasks.filter(t => t.status === 'completed');
    const inProgress = empTasks.filter(t => t.status === 'in_progress');
    const errors = empAgents.filter(a => a.status === 'error');

    const highlights = [
        `${completed.length} tâches complétées aujourd'hui par vos ${empAgents.length} agents.`,
        `Temps soignant économisé : ${completed.reduce((s, t) => s + t.timeSaved, 0)} minutes.`,
        errors.length > 0 ? `⚠️ ${errors.length} agent(s) en erreur nécessitent votre attention.` : '✅ Tous les agents fonctionnent normalement.',
        `Efficacité moyenne : ${empAgents.length > 0 ? Math.round(empAgents.reduce((s, a) => s + a.efficiency, 0) / empAgents.length) : 0}%.`
    ];

    const criticalEvents = [];
    const criticalTasks = empTasks.filter(t => t.priority === 'critical');
    if (criticalTasks.length > 0) {
        criticalEvents.push(`${criticalTasks.length} tâche(s) critique(s) traitée(s) : ${criticalTasks.map(t => t.name).join(', ')}.`);
    }
    if (errors.length > 0) {
        criticalEvents.push(`Agents en erreur : ${errors.map(a => a.name).join(', ')}. Redémarrage recommandé.`);
    }

    const tomorrowPlan = [
        inProgress.length > 0 ? `Finaliser ${inProgress.length} tâche(s) en cours.` : null,
        errors.length > 0 ? `Diagnostiquer et relancer les agents en erreur.` : null,
        `Continuer le monitoring des ${empAgents.filter(a => a.status === 'active').length} agents actifs.`,
        `Objectif : améliorer l'efficacité de 5% (actuellement à ${empAgents.length > 0 ? Math.round(empAgents.reduce((s, a) => s + a.efficiency, 0) / empAgents.length) : 0}%).`,
        'Vérifier les niveaux de quota restants et ajuster si nécessaire.'
    ].filter(Boolean);

    return {
        employeeId: employee.id,
        employeeName: employee.fullName,
        date: new Date().toISOString().split('T')[0],
        highlights,
        criticalEvents,
        tomorrowPlan,
        agentsSummary: empAgents.map(a => ({
            name: a.name,
            status: a.status,
            tasksCompleted: a.tasksToday,
            efficiency: a.efficiency
        })),
        totalTasksCompleted: completed.length,
        totalTimeSaved: completed.reduce((s, t) => s + t.timeSaved, 0),
        overallEfficiency: empAgents.length > 0
            ? Math.round(empAgents.reduce((s, a) => s + a.efficiency, 0) / empAgents.length)
            : 0
    };
}

export function generateAllData() {
    const services = SERVICES.map(s => ({ ...s }));
    const employees = generateEmployees();
    const agents = generateAgents(employees);
    const tasks = generateTasks(agents);
    const leaderboard = computeLeaderboard(employees, agents, tasks);

    // Enrich services with stats
    for (const service of services) {
        const serviceAgents = agents.filter(a => a.service === service.id);
        const serviceEmployees = employees.filter(e => e.service === service.id);
        service.employeeCount = serviceEmployees.length;
        service.agentCount = serviceAgents.length;
        service.activeAgents = serviceAgents.filter(a => a.status === 'active').length;
        service.idleAgents = serviceAgents.filter(a => a.status === 'idle').length;
        service.sleepingAgents = serviceAgents.filter(a => a.status === 'sleeping').length;
        service.errorAgents = serviceAgents.filter(a => a.status === 'error').length;
        service.avgEfficiency = serviceAgents.length > 0
            ? Math.round(serviceAgents.reduce((s, a) => s + a.efficiency, 0) / serviceAgents.length)
            : 0;
    }

    return { services, employees, agents, tasks, leaderboard, medications: MEDICATIONS, drugInteractions: DRUG_INTERACTIONS, insuranceProviders: INSURANCE_PROVIDERS, generateColloquiumSummary };
}
