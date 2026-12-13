import { Locale } from '../translations';

export interface AffiliateRegulationTranslationSet {
  regulationBtn: string;
  viewFullRegulation: string;
  payoutNoticeTitle: string;
  payoutNoticeDesc: string;
  loginAcceptancePrefix: string;
  loginAcceptanceLink: string;
  commissionTrialHoldBadge: string;
  commissionEligibleBadge: string;
  commissionForfeitedBadge: string;
  availableAfterLabel: string;
  inTrialStatLabel: string;
  eligibleStatLabel: string;
  payEligibleBtn: string;
  trialHoldHint: string;
  forfeitedHint: string;

  regModalBadge: string;
  regModalTitle: string;
  regModalSubtitle: string;
  regLastUpdated: string;
  regCloseBtn: string;
  regUnderstoodBtn: string;

  sec1Title: string;
  sec1Body: string;
  sec2Title: string;
  sec2Body: string;
  sec3Title: string;
  sec3Body: string;
  sec4Title: string;
  sec4Intro: string;
  sec4Bullet1: string;
  sec4Bullet2: string;
  sec4Bullet3: string;
  sec5Title: string;
  sec5Body: string;
  sec6Title: string;
  sec6Body: string;
  sec7Title: string;
  sec7Body: string;
}

const ptPT: AffiliateRegulationTranslationSet = {
  regulationBtn: 'Regulamento',
  viewFullRegulation: 'Consultar Regulamento Completo',
  payoutNoticeTitle: 'Regra de Pagamento: Validação Após Período Experimental (3 Dias)',
  payoutNoticeDesc:
    'O cliente pode adquirir um plano pago (Anual ou Mensal) e, caso não fique satisfeito, cancelar e solicitar o estorno manual dentro de 3 dias corridos. Passado o prazo de 3 dias, o cliente deixa de poder pedir estorno e a comissão do afiliado é libertada para pagamento (desde que a compra seja válida e sem fraude).',
  loginAcceptancePrefix: 'Ao aceder ou utilizar o Portal de Afiliados Átrios, concorda integralmente com o',
  loginAcceptanceLink: 'Regulamento de Afiliados & Política Anti-Fraude',
  commissionTrialHoldBadge: 'Em Período Experimental (3d)',
  commissionEligibleBadge: 'Liberada p/ Pagamento',
  commissionForfeitedBadge: 'Anulada (Desistência / Fraude)',
  availableAfterLabel: 'Libera em',
  inTrialStatLabel: 'Em Validação (3d)',
  eligibleStatLabel: 'Liberada p/ Pagar',
  payEligibleBtn: 'Pagar Comissões Liberadas',
  trialHoldHint: 'Aguarda término do período experimental de 3 dias',
  forfeitedHint: 'Cancelada/estornada no período experimental ou bloqueada',

  regModalBadge: 'Normas Oficiais & Anti-Fraude',
  regModalTitle: 'Regulamento do Programa de Afiliados Átrios',
  regModalSubtitle: 'Condições de Pagamento, Período Experimental de 3 Dias e Prevenção Contra Burlas',
  regLastUpdated: 'Obrigatório para todos os afiliados (Pessoa Física e Lojas/Empresas).',
  regCloseBtn: 'Fechar',
  regUnderstoodBtn: 'Li e Aceito o Regulamento',

  sec1Title: '1. Elegibilidade das Vendas & Comissões',
  sec1Body:
    'Apenas novas subscrições reais e efetivamente liquidadas nos planos pagos (Premium Mensal ou Premium Anual), realizadas através do código único, ligação direta ou QR Code do afiliado, geram direito a comissão segundo a percentagem atribuída na conta. Registos no Plano Grátis, testes gratuitos ou cupões com 100% de desconto não geram comissão.',
  sec2Title: '2. Período Experimental de 3 Dias & Direito a Estorno',
  sec2Body:
    'Todas as compras de planos pagos ficam sujeitas a um período experimental de 3 (três) dias corridos a contar da data e hora do pagamento efetivo. Durante estes 3 dias, o cliente pode experimentar a plataforma e, se não gostar, cancelar a subscrição e solicitar o estorno manual do valor pago. Passado o prazo de 3 dias, não será mais possível solicitar estorno e a comissão passa a ficar liberada para pagamento ao afiliado.',
  sec3Title: '3. Desistências, Cancelamentos, Reembolsos & Estornos (Chargebacks)',
  sec3Body:
    'Caso o utilizador indicado desista dentro dos 3 dias experimentais, cancele a subscrição, solicite estorno manual dentro do prazo ou abra disputa/estorno bancário (chargeback), a indicação perde imediatamente a validade e nenhuma comissão será devida ou paga ao afiliado. Se uma comissão já paga vier a sofrer estorno ou fraude posterior, o valor será deduzido automaticamente do saldo futuro do afiliado.',
  sec4Title: '4. Tolerância Zero Contra Burlas & Fraudes nas Comissões',
  sec4Intro:
    'É estritamente proibida qualquer prática destinada a simular vendas ou obter comissões de forma ilícita, nomeadamente:',
  sec4Bullet1:
    'Auto-indicação (Self-Referral): usar o próprio código, link ou QR Code para criar contas próprias, de empresas relacionadas, sócios, familiares diretos ou com dados coincidentes (email, telefone, NIF/CPF/CNPJ ou cartão de pagamento).',
  sec4Bullet2:
    'Contas falsas, fantasmas ou rotativas: criação artificial de contas, uso de cartões virtuais descartáveis, assinaturas combinadas com cancelamento programado ou manipulação para tentar extrair comissões sem uso real.',
  sec4Bullet3:
    'Tráfego enganoso, spam ou divisão ilícita: prometer retorno financeiro/cashback não autorizado pela Átrios, fazer spam ou utilizar anúncios pagos com a marca "Átrios" / "AtriosBuild" para desviar pesquisas diretas.',
  sec5Title: '5. Auditoria, Retenção Preventiva & Encerramento Definitivo',
  sec5Body:
    'A Administração Master reserva-se o direito absoluto de auditar todas as vendas e registos antes da liberação de qualquer pagamento. Detetando indícios de fraude, taxa anómala de desistências no período experimental de 3 dias ou violação deste regulamento, a Átrios poderá reter preventivamente ou anular todas as comissões pendentes e suspender ou encerrar definitivamente a conta do afiliado, sem direito a indemnização.',
  sec6Title: '6. Forma de Pagamento & Responsabilidade Fiscal',
  sec6Body:
    'As comissões aprovadas e já libertadas após o período experimental de 3 dias são pagas pela equipa Master para os dados de recebimento registados (IBAN, MB Way, PIX ou transferência). É da inteira responsabilidade do afiliado manter os dados bancários corretos e cumprir as obrigações fiscais aplicáveis no seu país.',
  sec7Title: '7. Aceitação Integral & Alterações',
  sec7Body:
    'O acesso ao Portal de Afiliados e a utilização ou divulgação do código único ou QR Code constituem aceitação plena, irrevogável e vinculativa de todas as regras aqui descritas. A Átrios poderá atualizar este regulamento sempre que necessário para reforçar a segurança e integridade do programa.'
};

const ptBR: AffiliateRegulationTranslationSet = {
  ...ptPT,
  payoutNoticeTitle: 'Regra de Pagamento: Liberação Após Período Experimental (3 Dias)',
  payoutNoticeDesc:
    'O cliente pode comprar um plano pago (Anual ou Mensal) e, caso não goste, cancelar a compra e solicitar o estorno manual dentro de 3 dias corridos. Passado o prazo de 3 dias, o cliente não poderá mais solicitar estorno e a comissão do afiliado é liberada para pagamento.',
  loginAcceptancePrefix: 'Ao acessar ou utilizar o Portal de Afiliados Átrios, você concorda integralmente com o',
  loginAcceptanceLink: 'Regulamento de Afiliados & Política Antifraude',
  commissionTrialHoldBadge: 'Em Período Experimental (3d)',
  commissionEligibleBadge: 'Liberada p/ Pagamento',
  commissionForfeitedBadge: 'Cancelada (Desistência / Fraude)',
  availableAfterLabel: 'Libera em',
  inTrialStatLabel: 'Em Validação (3d)',
  eligibleStatLabel: 'Liberada p/ Pagar',
  payEligibleBtn: 'Pagar Comissões Liberadas',
  trialHoldHint: 'Aguarda término do período experimental de 3 dias',
  forfeitedHint: 'Cancelada/estornada no período experimental ou bloqueada',
  regModalSubtitle: 'Condições de Pagamento, Período Experimental de 3 Dias e Prevenção Contra Fraudes',
  sec1Body:
    'Apenas novas assinaturas reais e efetivamente pagas nos planos pagos (Premium Mensal ou Premium Anual), realizadas por meio do código único, link direto ou QR Code do afiliado, geram direito a comissão conforme o percentual definido na conta. Cadastros no Plano Grátis, testes gratuitos ou cupons de 100% de desconto não geram comissão.',
  sec2Title: '2. Período Experimental de 3 Dias & Direito a Estorno',
  sec2Body:
    'Todas as compras de planos pagos passam por um período experimental obrigatório de 3 (três) dias corridos a contar da confirmação do pagamento. Dentro desses 3 dias, caso não goste do app, o cliente pode cancelar e solicitar o estorno manual do valor. Passado o prazo de 3 dias, não poderá mais solicitar estorno e a comissão é liberada para pagamento ao afiliado.',
  sec3Body:
    'Caso o usuário indicado desista dentro dos 3 dias experimentais, cancele a assinatura, peça estorno manual dentro do prazo ou abra contestação/estorno (chargeback), a indicação perde a elegibilidade e nenhuma comissão será devida ou paga ao afiliado. Se um estorno ocorrer após o pagamento de comissão, o valor será descontado automaticamente do saldo futuro do afiliado.',
  sec4Title: '4. Tolerância Zero Contra Burlas & Fraudes nas Comissões',
  sec4Intro:
    'É estritamente proibida qualquer prática destinada a simular vendas ou obter comissões de forma indevida, incluindo:',
  sec4Bullet1:
    'Autoindicação (Self-Referral): usar o próprio código, link ou QR Code para criar contas próprias, de empresas ligadas, sócios, familiares diretos ou com dados coincidentes (e-mail, telefone, CPF/CNPJ ou cartão).',
  sec4Bullet2:
    'Contas falsas, fantasmas ou rotativas: criação artificial de contas, uso de cartões virtuais descartáveis, assinaturas combinadas com cancelamento programado ou manipulação para tentar extrair comissões sem uso legítimo.',
  sec5Body:
    'A Administração Master reserva-se o direito de auditar todas as vendas e cadastros antes de liberar qualquer pagamento. Em caso de indícios de fraude, taxa anormal de cancelamentos no período experimental de 3 dias ou descumprimento deste regulamento, a Átrios poderá reter ou cancelar todas as comissões envolvidas e suspender ou encerrar definitivamente a conta do afiliado, sem direito a indenização.',
  sec6Body:
    'As comissões aprovadas e liberadas após o período experimental de 3 dias são pagas pela equipe Master nos dados cadastrados (PIX, IBAN, transferência bancária etc.). É responsabilidade exclusiva do afiliado manter os dados de recebimento corretos e cumprir suas obrigações fiscais.',
  sec7Body:
    'O acesso ao Portal de Afiliados e a divulgação do código único ou QR Code implicam leitura e aceitação integral e irrevogável deste regulamento, que poderá ser atualizado pela Átrios a qualquer momento para proteger a integridade da plataforma.'
};

const enUS: AffiliateRegulationTranslationSet = {
  regulationBtn: 'Program Rules',
  viewFullRegulation: 'Read Full Program Rules',
  payoutNoticeTitle: 'Payout Rule: Released After 3-Day Experimental Period',
  payoutNoticeDesc:
    'Customers who purchase a paid plan (Annual or Monthly) have 3 calendar days to cancel and request a manual refund if dissatisfied. Once the 3-day period expires, refunds are no longer eligible and the affiliate commission is released for payout (subject to valid, non-fraudulent payment).',
  loginAcceptancePrefix: 'By signing in or participating in the Átrios Affiliate Program, you fully agree to the',
  loginAcceptanceLink: 'Official Affiliate Rules & Anti-Fraud Policy',
  commissionTrialHoldBadge: 'In Experimental Hold (3d)',
  commissionEligibleBadge: 'Eligible for Payout',
  commissionForfeitedBadge: 'Forfeited (Trial Cancel / Fraud)',
  availableAfterLabel: 'Releases on',
  inTrialStatLabel: 'In Trial Hold (3d)',
  eligibleStatLabel: 'Eligible to Pay',
  payEligibleBtn: 'Pay Eligible Commissions',
  trialHoldHint: 'Awaiting completion of 3-day experimental period',
  forfeitedHint: 'Cancelled/refunded during 3-day period or blocked',

  regModalBadge: 'Official Rules & Anti-Fraud',
  regModalTitle: 'Átrios Affiliate Program Regulations',
  regModalSubtitle: 'Commission Payout Terms, 3-Day Experimental Hold & Anti-Fraud Protection',
  regLastUpdated: 'Binding for all affiliates (Individuals and Stores/Companies).',
  regCloseBtn: 'Close',
  regUnderstoodBtn: 'I Understand & Accept',

  sec1Title: '1. Eligible Sales & Commissions',
  sec1Body:
    'Only new, genuine, fully settled paid subscriptions (Monthly or Annual Premium) completed using the affiliate’s unique code, direct link, or QR Code earn commission at the assigned rate. Free Plan signups, zero-cost trials, or 100% discount coupons do not generate commission.',
  sec2Title: '2. Mandatory 3-Day Experimental & Refund Period',
  sec2Body:
    'Every paid subscription purchase includes a mandatory 3 (three) calendar-day experimental period from payment confirmation. Within these 3 days, customers may cancel and request a manual refund if they are not satisfied. After 3 days, refund requests are no longer accepted and the commission is released for affiliate payout.',
  sec3Title: '3. Dropouts, Cancellations, Refunds & Chargebacks',
  sec3Body:
    'If a referred customer cancels within the 3-day experimental period, receives a manual refund within the 3-day window, fails payment, or files a chargeback/dispute, the referral loses eligibility and zero commission is owed or paid. If a chargeback or refund occurs after a payout, that amount will be deducted automatically from future affiliate balances.',
  sec4Title: '4. Zero-Tolerance Policy Against Commission Fraud',
  sec4Intro:
    'Any attempt to artificially generate sales or manipulate commission payouts is strictly prohibited, including:',
  sec4Bullet1:
    'Self-Referrals: using your own code, link, or QR Code to register your own business, related entities, partners, immediate family, or matching identifiers (email, phone, Tax ID, or payment card).',
  sec4Bullet2:
    'Fake, Ghost, or Cycling Accounts: mass synthetic registrations, disposable virtual cards, pre-arranged signups with planned cancellation, or coordinated misuse without legitimate customer usage.',
  sec4Bullet3:
    'Misleading Traffic, Spam & Unauthorized Cashback: offering unauthorized commission kickbacks, spamming, or running paid search ads bidding on "Átrios" / "AtriosBuild" brand terms.',
  sec5Title: '5. Audit, Preventive Hold & Permanent Termination',
  sec5Body:
    'Master Administration reserves the unrestricted right to audit every referral prior to payout approval. In the event of suspected fraud, abnormal 3-day experimental cancellation spikes, or breach of these rules, Átrios may immediately withhold and forfeit all related commissions and permanently suspend or terminate the affiliate account without compensation.',
  sec6Title: '6. Payout Method & Tax Responsibility',
  sec6Body:
    'Cleared commissions past the 3-day experimental period are paid by Master Administration to the registered payout details (IBAN, bank transfer, etc.). Affiliates are solely responsible for maintaining accurate payout details and complying with local tax laws.',
  sec7Title: '7. Full Acceptance & Updates',
  sec7Body:
    'Accessing the Affiliate Portal or sharing an affiliate code or QR Code constitutes full, binding acceptance of these regulations. Átrios may update these rules at any time to protect platform integrity.'
};

const esES: AffiliateRegulationTranslationSet = {
  regulationBtn: 'Reglamento',
  viewFullRegulation: 'Consultar Reglamento Completo',
  payoutNoticeTitle: 'Regla de Pago: Liberación Tras Período Experimental (3 Días)',
  payoutNoticeDesc:
    'El cliente puede contratar un plan de pago (Anual o Mensual) y, si no le convence, cancelar y solicitar el reembolso manual dentro de los 3 días naturales. Pasado ese plazo de 3 días, ya no podrá solicitar devolución y la comisión se libera para pago.',
  loginAcceptancePrefix: 'Al acceder o participar en el Programa de Afiliados Átrios, acepta íntegramente el',
  loginAcceptanceLink: 'Reglamento de Afiliados y Política Antifraude',
  commissionTrialHoldBadge: 'En Período Experimental (3d)',
  commissionEligibleBadge: 'Liberada p/ Pago',
  commissionForfeitedBadge: 'Anulada (Baja / Fraude)',
  availableAfterLabel: 'Se libera el',
  inTrialStatLabel: 'En Validación (3d)',
  eligibleStatLabel: 'Liberada p/ Pagar',
  payEligibleBtn: 'Pagar Comisiones Liberadas',
  trialHoldHint: 'Esperando fin del período experimental de 3 días',
  forfeitedHint: 'Cancelada/reembolsada en período experimental o bloqueada',

  regModalBadge: 'Normas Oficiales y Antifraude',
  regModalTitle: 'Reglamento del Programa de Afiliados Átrios',
  regModalSubtitle: 'Condiciones de Pago, Período Experimental de 3 Días y Prevención contra Fraudes',
  regLastUpdated: 'Obligatorio para todos los afiliados (Personas y Tiendas/Empresas).',
  regCloseBtn: 'Cerrar',
  regUnderstoodBtn: 'He Leído y Acepto el Reglamento',

  sec1Title: '1. Elegibilidad de Ventas y Comisiones',
  sec1Body:
    'Solo las nuevas suscripciones reales y liquidadas en planes de pago (Premium Mensual o Anual) mediante código único, enlace o QR Code del afiliado generan comisión. Registros en Plan Gratis, pruebas gratuitas o cupones del 100% no generan comisión.',
  sec2Title: '2. Período Experimental de 3 Días y Derecho a Devolución',
  sec2Body:
    'Todas las compras de planes de pago tienen un período experimental obligatorio de 3 (tres) días naturales desde la confirmación del pago. Dentro de esos 3 días, el cliente puede cancelar y solicitar el reembolso manual. Pasados 3 días ya no podrá pedir reembolso y la comisión queda liberada para el afiliado.',
  sec3Title: '3. Desistimientos, Cancelaciones, Reembolsos y Contracargos',
  sec3Body:
    'Si el cliente cancela o solicita reembolso manual dentro de los 3 días experimentales, falla el cobro o presenta contracargo (chargeback), la comisión queda anulada y no será pagada. Si ocurre un contracargo tras un pago, se deducirá del saldo futuro del afiliado.',
  sec4Title: '4. Tolerancia Cero contra Fraudes y Burlas en Comisiones',
  sec4Intro:
    'Queda estrictamente prohibida cualquier manipulación para obtener comisiones indebidas, incluyendo:',
  sec4Bullet1:
    'Auto-referidos: usar su propio código o QR para cuentas propias, empresas vinculadas, socios, familiares o datos coincidentes (email, teléfono, NIF/CIF o tarjeta).',
  sec4Bullet2:
    'Cuentas falsas o ficticias: creación masiva artificial, tarjetas virtuales desechables o altas pactadas con cancelación posterior.',
  sec4Bullet3:
    'Tráfico engañoso, spam o cashback ilícito: ofrecer reparto de comisiones no autorizado, spam o pujas en anuncios con la marca "Átrios" / "AtriosBuild".',
  sec5Title: '5. Auditoría, Retención Preventiva y Cierre por Fraude',
  sec5Body:
    'La administración Master se reserva el derecho de auditar cada venta antes de aprobar pagos. Ante indicios de fraude o tasas anómalas de bajas en el período experimental de 3 días, Átrios podrá retener o anular todas las comisiones pendientes y cerrar la cuenta sin indemnización.',
  sec6Title: '6. Pagos y Obligaciones Fiscales',
  sec6Body:
    'Las comisiones liberadas tras los 3 días experimentales se abonan según los datos registrados por el afiliado (IBAN/transferencia), siendo su exclusiva responsabilidad mantenerlos actualizados y cumplir sus obligaciones fiscales.',
  sec7Title: '7. Aceptación y Modificaciones',
  sec7Body:
    'El acceso al portal y uso del código o QR Code implica la aceptación total de este reglamento, que podrá actualizarse para proteger la plataforma.'
};

const frFR: AffiliateRegulationTranslationSet = {
  regulationBtn: 'Règlement',
  viewFullRegulation: 'Consulter le Règlement Complet',
  payoutNoticeTitle: 'Règle de Paiement : Validation Après Période d’Essai (3 Jours)',
  payoutNoticeDesc:
    'Le client peut souscrire un forfait payant (Annuel ou Mensuel) et annuler avec remboursement manuel sous 3 jours calendaires s’il n’est pas satisfait. Passé 3 jours, aucun remboursement n’est possible et la commission est débloquée.',
  loginAcceptancePrefix: 'En accédant au Portail Affiliés Átrios, vous acceptez pleinement le',
  loginAcceptanceLink: 'Règlement Officiel des Affiliés & Politique Anti-Fraude',
  commissionTrialHoldBadge: 'En Période d’Essai (3j)',
  commissionEligibleBadge: 'Éligible au Paiement',
  commissionForfeitedBadge: 'Annulée (Désistement / Fraude)',
  availableAfterLabel: 'Libérée le',
  inTrialStatLabel: 'En Validation (3j)',
  eligibleStatLabel: 'Prête à Payer',
  payEligibleBtn: 'Payer les Commissions Éligibles',
  trialHoldHint: 'En attente de la fin de la période d’essai de 3 jours',
  forfeitedHint: 'Annulée/remboursée durant les 3 jours ou bloquée',

  regModalBadge: 'Règlement Officiel & Anti-Fraude',
  regModalTitle: 'Règlement du Programme d’Affiliation Átrios',
  regModalSubtitle: 'Conditions de Versement, Période d’Essai de 3 Jours et Prévention Contre la Fraude',
  regLastUpdated: 'Applicable à tous les affiliés (Particuliers et Magasins/Entreprises).',
  regCloseBtn: 'Fermer',
  regUnderstoodBtn: 'J’ai Lu et J’accepte le Règlement',

  sec1Title: '1. Éligibilité des Ventes & Commissions',
  sec1Body:
    'Seuls les nouveaux abonnements payants réels et encaissés (Mensuel ou Annuel) via votre code unique, lien ou QR Code génèrent une commission. Les comptes Gratuits, essais gratuits ou codes promo à 100 % ne génèrent aucune commission.',
  sec2Title: '2. Période d’Essai de 3 Jours & Droit au Remboursement',
  sec2Body:
    'Chaque achat d’abonnement payant inclut une période d’essai obligatoire de 3 (trois) jours calendaires après confirmation du paiement. Durant ces 3 jours, le client peut annuler et demander un remboursement manuel. Passé ce délai de 3 jours, aucun remboursement n’est accordé et la commission est libérée.',
  sec3Title: '3. Désistements, Annulations, Remboursements & Rétrofacturations',
  sec3Body:
    'Si le client annule ou demande un remboursement manuel durant les 3 jours d’essai, échoue au paiement ou initie une contestation bancaire (chargeback), aucune commission n’est due ni versée. Tout litige postérieur au paiement sera déduit des futurs soldes.',
  sec4Title: '4. Tolérance Zéro Contre la Fraude aux Commissions',
  sec4Intro:
    'Toute tentative de fraude ou manipulation visant à percevoir des commissions indues est strictement interdite, notamment :',
  sec4Bullet1:
    'Auto-parrainage : utiliser son propre code ou QR Code pour soi-même, ses sociétés liées, associés, proches ou coordonnées identiques.',
  sec4Bullet2:
    'Comptes fictifs ou cartes jetables : créations artificielles, cartes virtuelles éphémères ou abonnements suivis d’annulations planifiées.',
  sec4Bullet3:
    'Trafic trompeur, spam ou rétrocession illicite : partage non autorisé de commission, spam ou publicités sur les marques « Átrios » / « AtriosBuild ».',
  sec5Title: '5. Audit, Rétention Préventive & Résiliation',
  sec5Body:
    'L’administration Master se réserve le droit d’auditer toute vente avant paiement. En cas de suspicion de fraude ou d’annulations anormales sur la période de 3 jours, les commissions seront annulées et le compte définitivement clôturé sans indemnité.',
  sec6Title: '6. Modalités de Versement & Obligations Fiscales',
  sec6Body:
    'Les commissions validées après les 3 jours d’essai sont versées sur les coordonnées enregistrées (IBAN/virement). L’affilié est seul responsable de l’exactitude de ses données et de ses obligations fiscales.',
  sec7Title: '7. Acceptation & Mises à Jour',
  sec7Body:
    'L’utilisation du portail, du code unique ou du QR Code vaut acceptation pleine et entière du présent règlement.'
};

const itIT: AffiliateRegulationTranslationSet = {
  regulationBtn: 'Regolamento',
  viewFullRegulation: 'Consulta Regolamento Completo',
  payoutNoticeTitle: 'Regola Pagamenti: Sblocco Dopo Periodo Sperimentale (3 Giorni)',
  payoutNoticeDesc:
    'Il cliente può acquistare un piano a pagamento (Annuale o Mensile) e chiedere il rimborso manuale entro 3 giorni di calendario in caso di insoddisfazione. Trascorsi 3 giorni non è più possibile richiedere il rimborso e la commissione viene sbloccata.',
  loginAcceptancePrefix: 'Accedendo al Portale Affiliati Átrios accetti integralmente il',
  loginAcceptanceLink: 'Regolamento Affiliati & Politica Antifrode',
  commissionTrialHoldBadge: 'In Periodo Sperimentale (3gg)',
  commissionEligibleBadge: 'Idonea al Pagamento',
  commissionForfeitedBadge: 'Annullata (Recesso / Frode)',
  availableAfterLabel: 'Sblocco il',
  inTrialStatLabel: 'In Verifica (3gg)',
  eligibleStatLabel: 'Pronta da Pagare',
  payEligibleBtn: 'Paga Commissioni Sbloccate',
  trialHoldHint: 'In attesa del termine del periodo sperimentale di 3 giorni',
  forfeitedHint: 'Annullata/rimborsata entro 3 giorni o bloccata',

  regModalBadge: 'Regolamento Ufficiale & Antifrode',
  regModalTitle: 'Regolamento del Programma Affiliati Átrios',
  regModalSubtitle: 'Termini di Pagamento, Periodo Sperimentale di 3 Giorni e Prevenzione Frodi',
  regLastUpdated: 'Vincolante per tutti gli affiliati (Privati e Negozi/Aziende).',
  regCloseBtn: 'Chiudi',
  regUnderstoodBtn: 'Ho Letto e Accetto il Regolamento',

  sec1Title: '1. Idoneità alle Vendite & Commissioni',
  sec1Body:
    'Solo i nuovi abbonamenti reali e saldati ai piani a pagamento (Mensile o Annuale) tramite codice univoco, link o QR Code dell’affiliato generano commissione. Piani Gratuiti, prove gratuite o coupon al 100% non generano commissioni.',
  sec2Title: '2. Periodo Sperimentale di 3 Giorni & Diritto al Rimborso',
  sec2Body:
    'Ogni acquisto di un piano a pagamento prevede un periodo sperimentale obbligatorio di 3 (tre) giorni di calendario dalla conferma del pagamento. Entro questi 3 giorni il cliente può disdire e richiedere il rimborso manuale. Trascorsi i 3 giorni non sarà più possibile chiedere il rimborso e la commissione sarà sbloccata.',
  sec3Title: '3. Recessi, Cancellazioni, Rimborsi & Chargeback',
  sec3Body:
    'Se il cliente disdice o chiede il rimborso manuale entro i 3 giorni sperimentali, fallisce il pagamento o avvia un chargeback, la vendita decade e nessuna commissione sarà dovuta. Eventuali storni successivi saranno detratti dai saldi futuri.',
  sec4Title: '4. Tolleranza Zero Contro Frodi e Abusi',
  sec4Intro:
    'È severamente vietato simulare vendite o manipolare commissioni, tra cui:',
  sec4Bullet1:
    'Auto-referral: utilizzare il proprio codice o QR Code per account propri, aziende collegate, soci, familiari o dati coincidenti.',
  sec4Bullet2:
    'Account fittizi o carte usa e getta: registrazioni artificiali, carte virtuali temporanee o disdette concordate.',
  sec4Bullet3:
    'Traffico ingannevole, spam o cashback illecito: condivisione non autorizzata di commissioni, spam o annunci su parole chiave "Átrios" / "AtriosBuild".',
  sec5Title: '5. Controlli, Blocco Preventivo & Chiusura Account',
  sec5Body:
    'L’amministrazione Master può verificare ogni segnalazione prima di pagare. In caso di sospetta frode o picchi anomali di disdette entro i 3 giorni sperimentali, le commissioni saranno annullate e l’account chiuso senza indennizzo.',
  sec6Title: '6. Pagamenti & Responsabilità Fiscale',
  sec6Body:
    'Le commissioni sbloccate dopo i 3 giorni vengono versate sui dati indicati dall’affiliato (IBAN/bonifico), responsabile della correttezza dei dati e degli adempimenti fiscali.',
  sec7Title: '7. Accettazione Integrale',
  sec7Body:
    'L’accesso al portale e la condivisione di codice o QR Code comportano l’accettazione vincolante di questo regolamento.'
};

const ruRU: AffiliateRegulationTranslationSet = {
  regulationBtn: 'Регламент',
  viewFullRegulation: 'Открыть полный регламент',
  payoutNoticeTitle: 'Правило выплат: после 3-дневного пробного периода',
  payoutNoticeDesc:
    'Клиент может оплатить подписку (Годовую или Месячную) и в течение 3 календарных дней отменить покупку и запросить ручной возврат средств. По истечении 3 дней возврат невозможен, а комиссия партнёра разблокируется.',
  loginAcceptancePrefix: 'Входя в партнёрский портал Átrios, вы полностью принимаете',
  loginAcceptanceLink: 'Регламент партнёрской программы и политику защиты от мошенничества',
  commissionTrialHoldBadge: 'Пробный период (3д)',
  commissionEligibleBadge: 'Готова к выплате',
  commissionForfeitedBadge: 'Аннулирована (Отмена / Нарушение)',
  availableAfterLabel: 'Доступна с',
  inTrialStatLabel: 'На проверке (3д)',
  eligibleStatLabel: 'К выплате',
  payEligibleBtn: 'Выплатить подтверждённые',
  trialHoldHint: 'Ожидает завершения 3-дневного пробного периода',
  forfeitedHint: 'Отменена/возвращена в 3-дневный срок или заблокирована',

  regModalBadge: 'Официальные правила и защита от мошенничества',
  regModalTitle: 'Регламент партнёрской программы Átrios',
  regModalSubtitle: 'Условия выплат, 3-дневный пробный период и защита от накрутки комиссий',
  regLastUpdated: 'Обязателен для всех партнёров (физлиц и магазинов).',
  regCloseBtn: 'Закрыть',
  regUnderstoodBtn: 'Прочитано и принято',

  sec1Title: '1. Условия начисления комиссий',
  sec1Body:
    'Комиссия начисляется только за реальные оплаченные подписки (Месячный или Годовой Premium), оформленные по уникальному коду, ссылке или QR-коду партнёра. Бесплатный тариф, бесплатные тесты и купоны со скидкой 100% комиссию не дают.',
  sec2Title: '2. Пробный период 3 дня и право на возврат',
  sec2Body:
    'Каждая продажа проходит обязательный 3-дневный пробный период с момента оплаты. В течение этих 3 календарных дней клиент может отказаться от подписки и запросить ручной возврат средств. По истечении 3 дней возврат средств больше не предоставляется, а комиссия становится доступной к выплате.',
  sec3Title: '3. Отказы, отмены, возвраты и чарджбэки',
  sec3Body:
    'Если клиент отменяет подписку или получает возврат в 3-дневный срок, оплата не проходит или оформляется чарджбэк, комиссия аннулируется. Если возврат произошёл после выплаты, сумма удерживается из будущих начислений.',
  sec4Title: '4. Запрет на мошенничество и накрутку (Нулевая терпимость)',
  sec4Intro: 'Категорически запрещены любые попытки недобросовестного получения комиссий:',
  sec4Bullet1: 'Саморефералы: регистрация собственных аккаунтов, связанных компаний, родственников или совпадение email, телефона, налогового номера или карты.',
  sec4Bullet2: 'Фиктивные аккаунты и одноразовые карты: массовые искусственные регистрации, временные карты или договорные отмены.',
  sec4Bullet3: 'Спам и вводящая в заблуждение реклама: несанкционированный кэшбэк, спам или контекстная реклама на бренд «Átrios» / «AtriosBuild».',
  sec5Title: '5. Проверка, удержание и блокировка аккаунта',
  sec5Body:
    'Администрация Master вправе проверять любую продажу до выплаты. При выявлении нарушений или аномальных отмен все комиссии аннулируются, а аккаунт партнёра блокируется без компенсации.',
  sec6Title: '6. Выплаты и налоги',
  sec6Body:
    'Подтверждённые комиссии выплачиваются по указанным реквизитам. Партнёр сам отвечает за корректность реквизитов и соблюдение налогового законодательства.',
  sec7Title: '7. Согласие с правилами',
  sec7Body:
    'Использование портала, кода или QR-кода означает полное согласие с настоящим регламентом.'
};

const hiIN: AffiliateRegulationTranslationSet = {
  regulationBtn: 'नियमावली',
  viewFullRegulation: 'पूर्ण एफिलिएट नियमावली देखें',
  payoutNoticeTitle: 'भुगतान नियम: 3-दिन की परीक्षण अवधि के बाद जारी',
  payoutNoticeDesc:
    'ग्राहक पेड प्लान (वार्षिक या मासिक) खरीदने के बाद 3 कैलेंडर दिनों के भीतर संतुष्ट न होने पर सदस्यता रद्द कर मैनुअल रिफंड मांग सकते हैं। 3 दिन बीतने के बाद रिफंड का अनुरोध नहीं किया जा सकता और एफिलिएट कमीशन भुगतान के लिए जारी हो जाता है।',
  loginAcceptancePrefix: 'Átrios एफिलिएट पोर्टल का उपयोग करके आप पूर्णतः सहमत हैं:',
  loginAcceptanceLink: 'आधिकारिक एफिलिएट नियम और धोखाधड़ी-रोधी नीति',
  commissionTrialHoldBadge: 'परीक्षण अवधि में (3 दिन)',
  commissionEligibleBadge: 'भुगतान के लिए पात्र',
  commissionForfeitedBadge: 'रद्द (परीक्षण में रद्द / धोखाधड़ी)',
  availableAfterLabel: 'जारी होने की तिथि',
  inTrialStatLabel: 'सत्यापन में (3 दिन)',
  eligibleStatLabel: 'भुगतान हेतु तैयार',
  payEligibleBtn: 'पात्र कमीशन भुगतान करें',
  trialHoldHint: '3-दिन की परीक्षण अवधि पूरी होने की प्रतीक्षा में',
  forfeitedHint: '3-दिन में रद्द/रिफंड या अवरुद्ध',

  regModalBadge: 'आधिकारिक नियम व एंटी-फ्रॉड',
  regModalTitle: 'Átrios एफिलिएट प्रोग्राम नियमावली',
  regModalSubtitle: 'कमीशन भुगतान नियम, 3-दिन की परीक्षण अवधि और धोखाधड़ी रोकथाम नीति',
  regLastUpdated: 'सभी एफिलिएट (व्यक्तिगत और स्टोर) के लिए अनिवार्य।',
  regCloseBtn: 'बंद करें',
  regUnderstoodBtn: 'मैं समझ गया और सहमत हूँ',

  sec1Title: '1. बिक्री और कमीशन की पात्रता',
  sec1Body:
    'केवल आपके अनूठे कोड, लिंक या QR कोड से की गई वास्तविक भुगतान सदस्यता (मासिक या वार्षिक प्रीमियम) पर ही कमीशन मिलता है। फ्री प्लान, मुफ्त ट्रायल या 100% छूट कूपन पर कोई कमीशन नहीं है।',
  sec2Title: '2. अनिवार्य 3-दिन की परीक्षण व रिफंड अवधि',
  sec2Body:
    'प्रत्येक पेड बिक्री भुगतान की पुष्टि से 3 कैलेंडर दिनों की परीक्षण अवधि में रहती है। इन 3 दिनों के भीतर ग्राहक पसंद न आने पर रद्द कर मैनुअल रिफंड ले सकते हैं। 3 दिन की अवधि समाप्त होने के बाद कोई रिफंड संभव नहीं है और कमीशन जारी कर दिया जाता है।',
  sec3Title: '3. रद्दीकरण, रिफंड और चार्जबैक',
  sec3Body:
    'यदि ग्राहक 3-दिन की परीक्षण अवधि में सदस्यता रद्द करता है या रिफंड मांगता है, भुगतान विफल होता है या चार्जबैक करता है, तो कोई कमीशन देय नहीं होगा। भुगतान के बाद रिफंड होने पर राशि भविष्य के कमीशन से काट ली जाएगी।',
  sec4Title: '4. धोखाधड़ी के विरुद्ध शून्य सहनशीलता',
  sec4Intro: 'कमीशन में हेरफेर या अनुचित लाभ लेने का कोई भी प्रयास सख्त वर्जित है:',
  sec4Bullet1: 'स्व-रेफरल (Self-Referral): अपने स्वयं के कोड का उपयोग अपने खाते, संबंधित कंपनी, साझेदार या समान ईमेल/फोन/टैक्स ID से करना।',
  sec4Bullet2: 'फर्जी या अस्थायी खाते: नकली पंजीकरण, डिस्पोजेबल वर्चुअल कार्ड या पूर्व-नियोजित रद्दीकरण।',
  sec4Bullet3: 'भ्रामक ट्रैफिक व स्पैम: अनधिकृत कैशबैक, स्पैम या "Átrios" ब्रांड पर पेड विज्ञापन।',
  sec5Title: '5. ऑडिट, रोक और स्थायी निलंबन',
  sec5Body:
    'Master प्रशासन भुगतान से पहले किसी भी बिक्री की जांच कर सकता है। धोखाधड़ी या नियमों के उल्लंघन पर सभी लंबित कमीशन रद्द कर खाता स्थायी रूप से बंद किया जा सकता है।',
  sec6Title: '6. भुगतान और कर दायित्व',
  sec6Body:
    'पात्र कमीशन आपके पंजीकृत बैंक विवरण पर भेजा जाता है। सही विवरण और स्थानीय कर अनुपालन एफिलिएट की जिम्मेदारी है।',
  sec7Title: '7. पूर्ण स्वीकृति',
  sec7Body:
    'पोर्टल, कोड या QR कोड का उपयोग इस नियमावली की पूर्ण स्वीकृति माना जाएगा।'
};

const bnBD: AffiliateRegulationTranslationSet = {
  regulationBtn: 'নিয়মাবলী',
  viewFullRegulation: 'সম্পূর্ণ অ্যাফিলিয়েট নিয়মাবলী দেখুন',
  payoutNoticeTitle: 'পেমেন্ট নিয়ম: ৩ দিনের ট্রায়াল সময় শেষে মুক্তি',
  payoutNoticeDesc:
    'গ্রাহক পেইড প্ল্যান (বার্ষিক বা মাসিক) কেনার পর পছন্দ না হলে ৩ দিনের মধ্যে বাতিল করে ম্যানুয়াল রিফান্ড চাইতে পারবেন। ৩ দিন পার হয়ে গেলে আর রিফান্ড পাওয়া যাবে না এবং অ্যাফিলিয়েট কমিশন পরিশোধের জন্য মুক্ত করা হবে।',
  loginAcceptancePrefix: 'Átrios অ্যাফিলিয়েট পোর্টাল ব্যবহার করে আপনি সম্পূর্ণরূপে সম্মত হচ্ছেন:',
  loginAcceptanceLink: 'অফিশিয়াল অ্যাফিলিয়েট নিয়মাবলী ও প্রতারণা-বিরোধী নীতি',
  commissionTrialHoldBadge: 'পরীক্ষামূলক সময়ে (৩ দিন)',
  commissionEligibleBadge: 'পেমেন্টের জন্য উপযুক্ত',
  commissionForfeitedBadge: 'বাতিল (ট্রায়াল বাতিল / প্রতারণা)',
  availableAfterLabel: 'মুক্তি পাবে',
  inTrialStatLabel: 'যাচাইয়ের অধীন (৩ দিন)',
  eligibleStatLabel: 'পরিশোধযোগ্য',
  payEligibleBtn: 'উপযুক্ত কমিশন পরিশোধ করুন',
  trialHoldHint: '৩ দিনের ট্রায়াল সময়কাল শেষ হওয়ার অপেক্ষায়',
  forfeitedHint: '৩ দিনের মধ্যে বাতিল/রিফান্ড বা ব্লক করা হয়েছে',

  regModalBadge: 'অফিশিয়াল নিয়ম ও অ্যান্টি-ফ্রড',
  regModalTitle: 'Átrios অ্যাফিলিয়েট প্রোগ্রাম নীতিমালা',
  regModalSubtitle: 'কমিশন পরিশোধের শর্ত, ৩ দিনের ট্রায়াল সময়কাল ও প্রতারণা প্রতিরোধ',
  regLastUpdated: 'সকল অ্যাফিলিয়েটের (ব্যক্তিগত ও দোকান) জন্য বাধ্যতামূলক।',
  regCloseBtn: 'বন্ধ করুন',
  regUnderstoodBtn: 'পড়েছি ও সম্মত আছি',

  sec1Title: '১. বিক্রয় ও কমিশনের যোগ্যতা',
  sec1Body:
    'শুধুমাত্র আপনার ইউনিক কোড, লিংক বা QR কোডের মাধ্যমে সম্পন্ন হওয়া আসল পেইড সাবস্ক্রিপশন (মাসিক বা বার্ষিক) কমিশন পাবে। ফ্রি প্ল্যান, ফ্রি ট্রায়াল বা ১০০% ডিসকাউন্ট কুপনে কোনো কমিশন প্রযোজ্য নয়।',
  sec2Title: '২. বাধ্যতামূলক ৩ দিনের পরীক্ষামূলক ও রিফান্ড সময়কাল',
  sec2Body:
    'প্রতিটি পেইড বিক্রয় পেমেন্ট নিশ্চিত হওয়ার পর ৩ (তিন) দিন পরীক্ষামূলক সময়কালে থাকে। এই ৩ দিনের মধ্যে গ্রাহক অসন্তুষ্ট হলে বাতিল করে ম্যানুয়াল রিফান্ড নিতে পারবেন। ৩ দিন অতিক্রম করলে আর রিফান্ড চাওয়া যাবে না এবং কমিশন পরিশোধের জন্য মুক্ত হবে।',
  sec3Title: '৩. বাতিল, রিফান্ড ও চার্জব্যাক',
  sec3Body:
    'গ্রাহক ৩ দিনের পরীক্ষামূলক সময়ে সাবস্ক্রিপশন বাতিল করলে বা রিফান্ড নিলে, পেমেন্ট ব্যর্থ হলে বা চার্জব্যাক করলে কমিশন বাতিল হবে। পেমেন্টের পর রিফান্ড হলে তা ভবিষ্যৎ কমিশন থেকে সমন্বয় করা হবে।',
  sec4Title: '৪. কমিশন প্রতারণার বিরুদ্ধে জিরো টলারেন্স',
  sec4Intro: 'অবৈধভাবে কমিশন অর্জনের যেকোনো চেষ্টা সম্পূর্ণ নিষিদ্ধ:',
  sec4Bullet1: 'সেলফ-রেফারেল: নিজের কোড বা QR দিয়ে নিজের, সংশ্লিষ্ট প্রতিষ্ঠানের বা একই ইমেইল/ফোন/কার্ডে অ্যাকাউন্ট খোলা।',
  sec4Bullet2: 'ভুয়া অ্যাকাউন্ট ও ভার্চুয়াল কার্ড: কৃত্রিম রেজিস্ট্রেশন, ডিসপোজেবল কার্ড বা পরিকল্পিত বাতিল।',
  sec4Bullet3: 'স্প্যাম ও বিভ্রান্তিকর প্রচার: অননুমোদিত ক্যাশব্যাক, স্প্যাম বা "Átrios" ব্র্যান্ডে বিজ্ঞাপন।',
  sec5Title: '৫. অডিট, স্থগিতাদেশ ও অ্যাকাউন্ট বন্ধ',
  sec5Body:
    'Master প্রশাসন পেমেন্টের আগে যেকোনো বিক্রয় যাচাই করতে পারবে। প্রতারণা বা নিয়ম ভঙ্গ প্রমাণিত হলে বকেয়া কমিশন বাতিল ও অ্যাকাউন্ট স্থায়ীভাবে বন্ধ করা হবে।',
  sec6Title: '৬. পরিশোধ পদ্ধতি ও কর দায়িত্ব',
  sec6Body:
    'যোগ্য কমিশন আপনার দেওয়া ব্যাংক/পেমেন্ট তথ্যে পরিশোধ করা হয়। সঠিক তথ্য ও স্থানীয় কর দায়িত্ব অ্যাফিলিয়েটের।',
  sec7Title: '৭. পূর্ণ সম্মতি',
  sec7Body:
    'পোর্টাল, কোড বা QR কোড ব্যবহার করার মাধ্যমে আপনি এই নীতিমালায় সম্পূর্ণ সম্মত হচ্ছেন।'
};

const enGB: AffiliateRegulationTranslationSet = {
  ...enUS,
  regUnderstoodBtn: 'I Have Read & Accept the Rules',
  sec5Body:
    'Master Administration reserves the unrestricted right to audit every referral prior to payout approval. In the event of suspected fraud, abnormal 3-day experimental cancellation spikes, or breach of these rules, Átrios may immediately withhold and forfeit all related commissions and permanently suspend or terminate the affiliate account without compensation.'
};

const deDE: AffiliateRegulationTranslationSet = {
  regulationBtn: 'Teilnahmebedingungen',
  viewFullRegulation: 'Vollständige Bedingungen lesen',
  payoutNoticeTitle: 'Auszahlungsregel: Freigabe nach 3-tägiger Testphase',
  payoutNoticeDesc:
    'Kunden, die einen kostenpflichtigen Tarif (jährlich oder monatlich) buchen, können innerhalb von 3 Kalendertagen kündigen und bei Unzufriedenheit eine manuelle Rückerstattung beantragen. Nach Ablauf dieser 3 Tage ist keine Rückerstattung mehr möglich und die Affiliate-Provision wird zur Auszahlung freigegeben (vorbehaltlich gültiger, nicht betrügerischer Zahlung).',
  loginAcceptancePrefix: 'Mit der Anmeldung oder Teilnahme am Átrios-Partnerprogramm akzeptieren Sie vollständig die',
  loginAcceptanceLink: 'Offiziellen Partnerregeln & Anti-Betrugs-Richtlinie',
  commissionTrialHoldBadge: 'In Testphase (3T)',
  commissionEligibleBadge: 'Auszahlungsbereit',
  commissionForfeitedBadge: 'Verfallen (Storno / Betrug)',
  availableAfterLabel: 'Freigabe am',
  inTrialStatLabel: 'In Prüfung (3T)',
  eligibleStatLabel: 'Auszahlungsbereit',
  payEligibleBtn: 'Freigegebene Provisionen auszahlen',
  trialHoldHint: 'Wartet auf Ablauf der 3-tägigen Testphase',
  forfeitedHint: 'Innerhalb von 3 Tagen storniert/erstattet oder gesperrt',

  regModalBadge: 'Offizielle Regeln & Betrugsschutz',
  regModalTitle: 'Átrios-Partnerprogramm – Teilnahmebedingungen',
  regModalSubtitle: 'Auszahlungsbedingungen, 3-tägige Testphase & Schutz vor Provisionsbetrug',
  regLastUpdated: 'Verbindlich für alle Partner (Privatpersonen und Unternehmen/Fachhändler).',
  regCloseBtn: 'Schließen',
  regUnderstoodBtn: 'Gelesen & Einverstanden',

  sec1Title: '1. Berechtigte Verkäufe & Provisionen',
  sec1Body:
    'Nur neue, echte und vollständig bezahlte Abonnements (Monatlich oder Jährlich Premium), die über den individuellen Code, direkten Link oder QR-Code des Partners abgeschlossen wurden, erzeugen eine Provision. Kostenlose Tarife, Gratis-Tests oder 100%-Rabattgutscheine sind nicht provisionsberechtigt.',
  sec2Title: '2. Verbindliche 3-tägige Test- und Erstattungsfrist',
  sec2Body:
    'Jeder Kauf eines kostenpflichtigen Abonnements umfasst eine verbindliche 3-tägige (drei Kalendertage) Testphase ab Zahlungsbestätigung. Innerhalb dieser 3 Tage können Kunden stornieren und eine manuelle Erstattung beantragen. Nach Ablauf von 3 Tagen sind Erstattungsanträge ausgeschlossen und die Provision wird freigegeben.',
  sec3Title: '3. Widerrufe, Kündigungen, Rückerstattungen & Rückbuchungen',
  sec3Body:
    'Storniert ein vermittelter Kunde innerhalb der 3-tägigen Testphase, erhält eine manuelle Rückerstattung, schlägt die Zahlung fehl oder erfolgt eine Rückbuchung (Chargeback), entfällt jeder Provisionsanspruch. Nachträgliche Rückbuchungen werden mit künftigem Guthaben verrechnet.',
  sec4Title: '4. Null-Toleranz-Politik gegen Provisionsbetrug',
  sec4Intro: 'Jede künstliche Umsatzgenerierung oder Manipulation von Provisionen ist strengstens untersagt, insbesondere:',
  sec4Bullet1: 'Eigenvermittlung (Self-Referral): Nutzung des eigenen Codes oder QR-Codes für eigene Konten, verbundene Unternehmen, Partner, Angehörige oder übereinstimmende Daten (E-Mail, Telefon, Steuernummer oder Karte).',
  sec4Bullet2: 'Schein- oder Wegwerfkonten: massenhafte künstliche Registrierungen, virtuelle Einwegkarten oder vorab abgesprochene Kündigungen.',
  sec4Bullet3: 'Irreführende Werbung, Spam & unerlaubtes Cashback: unerlaubte Provisionsbeteiligung, Spam oder bezahlte Suchanzeigen auf den Markennamen „Átrios“ / „AtriosBuild“.',
  sec5Title: '5. Prüfung, präventive Sperrung & Kündigung',
  sec5Body:
    'Die Master-Administration behält sich das Recht vor, jede Vermittlung vor der Auszahlung zu prüfen. Bei Betrugsverdacht, auffälligen Stornoquoten in der 3-Tage-Frist oder Regelverstößen werden sämtliche Provisionen einbehalten und das Partnerkonto entschädigungslos dauerhaft geschlossen.',
  sec6Title: '6. Auszahlungsmethode & steuerliche Verantwortung',
  sec6Body:
    'Freigegebene Provisionen werden an die hinterlegten Zahlungsdaten (IBAN/Überweisung usw.) ausgezahlt. Der Partner ist allein für korrekte Auszahlungsdaten und die Einhaltung geltender Steuergesetze verantwortlich.',
  sec7Title: '7. Vollständige Akzeptanz & Änderungen',
  sec7Body:
    'Der Zugriff auf das Partnerportal sowie die Weitergabe des Codes oder QR-Codes gelten als uneingeschränkte Annahme dieser Bedingungen. Átrios kann diese Regeln jederzeit zum Schutz der Plattform aktualisieren.'
};

const nlNL: AffiliateRegulationTranslationSet = {
  regulationBtn: 'Voorwaarden',
  viewFullRegulation: 'Volledige voorwaarden lezen',
  payoutNoticeTitle: 'Uitbetalingsregel: vrijgave na proefperiode van 3 dagen',
  payoutNoticeDesc:
    'Klanten die een betaald pakket (Jaar- of Maandabonnement) afsluiten, kunnen binnen 3 kalenderdagen annuleren en een handmatige terugbetaling aanvragen als zij niet tevreden zijn. Na deze 3 dagen is restitutie niet meer mogelijk en wordt de affiliatecommissie vrijgegeven voor uitbetaling (onder voorbehoud van geldige, niet-frauduleuze betaling).',
  loginAcceptancePrefix: 'Door in te loggen of deel te nemen aan het Átrios Affiliateprogramma gaat u volledig akkoord met de',
  loginAcceptanceLink: 'Officiële Affiliatevoorwaarden & Antifraudebeleid',
  commissionTrialHoldBadge: 'In proefperiode (3d)',
  commissionEligibleBadge: 'Vrijgegeven voor uitbetaling',
  commissionForfeitedBadge: 'Vervallen (Annulering / Fraude)',
  availableAfterLabel: 'Beschikbaar op',
  inTrialStatLabel: 'In controle (3d)',
  eligibleStatLabel: 'Klaar om uit te betalen',
  payEligibleBtn: 'Beschikbare commissies uitbetalen',
  trialHoldHint: 'Wacht op voltooiing van proefperiode van 3 dagen',
  forfeitedHint: 'Geannuleerd/terugbetaald binnen 3 dagen of geblokkeerd',

  regModalBadge: 'Officiële regels & antifraude',
  regModalTitle: 'Reglement Átrios Affiliateprogramma',
  regModalSubtitle: 'Uitbetalingsvoorwaarden, 3-daagse proefperiode & fraudepreventie',
  regLastUpdated: 'Bindend voor alle affiliates (Particulieren en Bedrijven/Winkels).',
  regCloseBtn: 'Sluiten',
  regUnderstoodBtn: 'Gelezen & Akkoord',

  sec1Title: '1. In aanmerking komende verkopen & commissies',
  sec1Body:
    'Alleen nieuwe, echte en volledig betaalde abonnementen (Maandelijks of Jaarlijks Premium) die via de unieke code, directe link of QR-code van de affiliate zijn afgesloten, leveren commissie op. Gratis pakketten, gratis proefperiodes of 100%-kortingsbonnen genereren geen commissie.',
  sec2Title: '2. Verplichte proef- en terugbetalingsperiode van 3 dagen',
  sec2Body:
    'Elke aankoop van een betaald abonnement kent een verplichte proefperiode van 3 (drie) kalenderdagen vanaf betalingsbevestiging. Binnen deze 3 dagen kunnen klanten annuleren en handmatige terugbetaling aanvragen. Na 3 dagen is terugbetaling niet meer mogelijk en wordt de commissie vrijgegeven.',
  sec3Title: '3. Annuleringen, terugbetalingen & terugboekingen',
  sec3Body:
    'Als een doorverwezen klant binnen de proefperiode van 3 dagen annuleert of terugbetaling ontvangt, de betaling mislukt of een terugboeking (chargeback) plaatsvindt, vervalt de commissie. Eventuele latere terugboekingen worden automatisch verrekend met toekomstig tegoed.',
  sec4Title: '4. Nultolerantiebeleid tegen commissiefraude',
  sec4Intro: 'Elke poging om kunstmatig verkopen te genereren of commissies te manipuleren is ten strengste verboden, waaronder:',
  sec4Bullet1: 'Zelf-verwijzing: uw eigen code of QR-code gebruiken voor uw eigen account, gelieerde bedrijven, partners, familie of overeenkomende gegevens (e-mail, telefoon, btw-nummer of betaalkaart).',
  sec4Bullet2: 'Nep- of wegwerpaccounts: kunstmatige aanmeldingen, virtuele wegwerpkaarten of vooraf afgesproken annuleringen.',
  sec4Bullet3: 'Misleidend verkeer, spam & ongeoorloofde cashback: ongeoorloofd delen van commissies, spam of betaalde zoekadvertenties op merknamen „Átrios” / „AtriosBuild”.',
  sec5Title: '5. Audit, preventieve inhouding & definitieve beëindiging',
  sec5Body:
    'De Master-administratie behoudt zich het recht voor elke verwijzing vóór uitbetaling te controleren. Bij vermoeden van fraude, afwijkende annuleringspieken of schending van deze regels kan Átrios alle commissies inhouden en het affiliate-account zonder compensatie sluiten.',
  sec6Title: '6. Uitbetalingsmethode & fiscale verantwoordelijkheid',
  sec6Body:
    'Vrijgegeven commissies worden uitbetaald naar de geregistreerde betaalgegevens (IBAN/bankoverschrijving). Affiliates zijn zelf verantwoordelijk voor juiste uitbetalingsgegevens en naleving van de fiscale wetgeving.',
  sec7Title: '7. Volledige aanvaarding & wijzigingen',
  sec7Body:
    'Toegang tot het Affiliateportaal of het delen van een code of QR-code betekent volledige aanvaarding van dit reglement. Átrios kan deze voorwaarden te allen tijde bijwerken om het platform te beschermen.'
};

const regTranslations: Record<Locale, AffiliateRegulationTranslationSet> = {
  'pt-PT': ptPT,
  'pt-BR': ptBR,
  'en-US': enUS,
  'en-GB': enGB,
  'de-DE': deDE,
  'nl-NL': nlNL,
  'es-ES': esES,
  'fr-FR': frFR,
  'it-IT': itIT,
  'ru-RU': ruRU,
  'hi-IN': hiIN,
  'bn-BD': bnBD
};

export function getAffiliateRegulationStrings(locale: string): AffiliateRegulationTranslationSet {
  const key = (locale || 'pt-PT') as Locale;
  if (regTranslations[key]) return regTranslations[key];
  const lower = key.toLowerCase();
  if (lower.startsWith('en-gb') || lower.startsWith('en_gb')) return enGB;
  const short = lower.split('-')[0];
  if (short === 'pt') return ptPT;
  if (short === 'de') return deDE;
  if (short === 'nl') return nlNL;
  if (short === 'es') return esES;
  if (short === 'fr') return frFR;
  if (short === 'it') return itIT;
  if (short === 'ru') return ruRU;
  if (short === 'hi') return hiIN;
  if (short === 'bn') return bnBD;
  return enUS;
}
