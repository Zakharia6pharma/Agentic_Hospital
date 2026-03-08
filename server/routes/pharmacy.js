import { Router } from 'express';

export function createPharmacyRoutes(data) {
    const router = Router();

    // Check drug interaction — simulated ReAct pattern
    router.post('/check-interaction', (req, res) => {
        const { drug1, drug2 } = req.body;
        if (!drug1 || !drug2) return res.status(400).json({ error: 'drug1 and drug2 required' });

        const d1 = drug1.toLowerCase();
        const d2 = drug2.toLowerCase();

        // Search for interaction
        const interaction = data.drugInteractions.find(
            i => (i.drug1 === d1 && i.drug2 === d2) || (i.drug1 === d2 && i.drug2 === d1)
        );

        const med1 = data.medications.find(m => m.id === d1 || m.name.toLowerCase() === d1);
        const med2 = data.medications.find(m => m.id === d2 || m.name.toLowerCase() === d2);

        // Build ReAct trace
        const reactTrace = [
            {
                step: 1,
                type: 'thought',
                content: `Je dois vérifier l'interaction entre ${med1?.name || drug1} et ${med2?.name || drug2}. Je vais d'abord consulter la base de données d'interactions médicamenteuses.`
            },
            {
                step: 2,
                type: 'action',
                content: `[RAG] Recherche dans la base de connaissances : interactions "${med1?.name || drug1}" + "${med2?.name || drug2}"`
            },
            {
                step: 3,
                type: 'observation',
                content: interaction
                    ? `⚠️ Interaction trouvée ! Sévérité : ${interaction.severity.toUpperCase()}. ${interaction.description}`
                    : `✅ Aucune interaction connue entre ces deux médicaments dans la base de données.`
            },
            {
                step: 4,
                type: 'thought',
                content: interaction
                    ? `L'interaction est de niveau ${interaction.severity}. Je dois vérifier les stocks disponibles et proposer une alternative si nécessaire.`
                    : `Pas d'interaction détectée. Je vais vérifier la disponibilité des deux médicaments en stock.`
            },
            {
                step: 5,
                type: 'action',
                content: `[API Stock] Vérification des niveaux de stock pour ${med1?.name || drug1} et ${med2?.name || drug2}`
            },
            {
                step: 6,
                type: 'observation',
                content: `Stock ${med1?.name || drug1} : ${med1 ? med1.stock + '/' + med1.stockMax + ' ' + med1.unit : 'non trouvé'}. Stock ${med2?.name || drug2} : ${med2 ? med2.stock + '/' + med2.stockMax + ' ' + med2.unit : 'non trouvé'}.`
            },
            {
                step: 7,
                type: 'thought',
                content: interaction
                    ? `Étant donné l'interaction ${interaction.severity}, je dois formuler une recommandation claire et vérifier si la couverture d'assurance couvre une alternative.`
                    : `Les deux médicaments sont disponibles et compatibles. Je peux valider la prescription.`
            },
            {
                step: 8,
                type: 'action',
                content: `[Validation] ${interaction ? 'Génération de l\'alerte et recommandation' : 'Validation de la prescription'}`
            },
            {
                step: 9,
                type: 'result',
                content: interaction
                    ? `🚨 ALERTE INTERACTION ${interaction.severity.toUpperCase()}\n\n${interaction.description}\n\n📋 Recommandation : ${interaction.recommendation}`
                    : `✅ PRESCRIPTION VALIDÉE\n\nAucune interaction détectée entre ${med1?.name || drug1} et ${med2?.name || drug2}. Les deux médicaments sont disponibles en stock.`
            }
        ];

        res.json({
            hasInteraction: !!interaction,
            interaction: interaction || null,
            drug1: med1 || { name: drug1, stock: 'N/A' },
            drug2: med2 || { name: drug2, stock: 'N/A' },
            reactTrace,
            humanApprovalRequired: interaction ? interaction.severity === 'grave' : false,
            timestamp: new Date().toISOString()
        });
    });

    // Get medication stock
    router.get('/stock', (req, res) => {
        res.json({ medications: data.medications });
    });

    // Verify insurance coverage
    router.post('/verify-insurance', (req, res) => {
        const { medicationId, insuranceId } = req.body;
        const medication = data.medications.find(m => m.id === medicationId);
        const insurance = data.insuranceProviders.find(i => i.id === insuranceId);

        if (!medication) return res.status(404).json({ error: 'Medication not found' });
        if (!insurance) return res.status(404).json({ error: 'Insurance provider not found' });

        const covered = Math.random() > (1 - insurance.coverage);
        const coveragePercent = covered ? Math.round(insurance.coverage * 100) : 0;

        res.json({
            medication: medication.name,
            insurance: insurance.name,
            covered,
            coveragePercent,
            estimatedCost: covered
                ? parseFloat((Math.random() * 20 + 5).toFixed(2))
                : parseFloat((Math.random() * 80 + 20).toFixed(2)),
            message: covered
                ? `${medication.name} est couvert à ${coveragePercent}% par ${insurance.name}.`
                : `${medication.name} n'est pas couvert par ${insurance.name}. Le patient devra payer le montant intégral.`
        });
    });

    // List insurance providers
    router.get('/insurances', (req, res) => {
        res.json({ providers: data.insuranceProviders });
    });

    return router;
}
