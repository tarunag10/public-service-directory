export const routes = [
  {
    name: 'Council complaints',
    sector: 'Local government',
    keywords: ['council', 'local authority', 'bins', 'planning', 'parking', 'blue badge', 'homelessness'],
    firstStep: 'Complain to the council first and ask for its final response or stage two decision.',
    evidence: ['complaint reference', 'dates of contact', 'photos', 'letters or emails', 'impact notes'],
    officialUrl: 'https://www.gov.uk/complain-about-your-council',
    nextStep: 'If the council has finished its process or takes too long, check the Local Government and Social Care Ombudsman route.',
  },
  {
    name: 'Local Government and Social Care Ombudsman',
    sector: 'Local government and social care',
    keywords: ['ombudsman', 'lgso', 'council', 'adult social care', 'children services', 'housing allocations'],
    firstStep: 'Use this after the council or care provider has had a chance to answer the complaint.',
    evidence: ['final response letter', 'care assessments', 'care invoices', 'chronology', 'proof of injustice'],
    officialUrl: 'https://www.lgo.org.uk/',
    nextStep: 'Submit the complaint online with a clear timeline and the outcome you want.',
  },
  {
    name: 'Financial Ombudsman Service',
    sector: 'Financial services',
    keywords: ['bank', 'refund', 'credit', 'insurance', 'loan', 'pension', 'mortgage', 'fraud', 'chargeback'],
    firstStep: 'Complain to the firm first; most cases need its final response or eight weeks to pass.',
    evidence: ['final response letter', 'statements', 'policy documents', 'screenshots', 'loss calculation'],
    officialUrl: 'https://www.financial-ombudsman.org.uk/',
    nextStep: 'Raise the case with the ombudsman within the published deadline after the final response.',
    currentNote: 'The Financial Ombudsman says most financial firms should reply within 8 weeks, and the final response normally explains the 6-month referral window.',
  },
  {
    name: 'Rail Ombudsman',
    sector: 'Transport',
    keywords: ['rail', 'train', 'accessibility', 'delay repay', 'ticket', 'station', 'passenger assistance'],
    firstStep: 'Contact the train company first and complete its complaint process.',
    evidence: ['ticket or booking reference', 'delay details', 'accessibility booking', 'operator response'],
    officialUrl: 'https://www.railombudsman.org/en',
    nextStep: 'Escalate when the operator is deadlocked or has not resolved the complaint.',
    currentNote: 'The Rail Ombudsman says to come to it after a deadlock/final response or when the provider has not resolved the complaint within 40 working days.',
  },
  {
    name: 'Ofgem energy complaints',
    sector: 'Energy',
    keywords: ['ofgem', 'energy', 'gas', 'electricity', 'meter', 'prepayment', 'billing', 'supplier'],
    firstStep: 'Complain to your energy supplier first and ask for a deadlock letter if unresolved.',
    evidence: ['account number', 'meter readings', 'bills', 'deadlock letter', 'payment history'],
    officialUrl: 'https://www.ofgem.gov.uk/your-energy-supply/problems-your-energy-supply/complain-about-your-energy-supplier-or-network-operator',
    nextStep: 'Ofgem explains the route; unresolved domestic complaints usually go to the Energy Ombudsman.',
  },
  {
    name: 'Ofcom complaints',
    sector: 'Communications',
    keywords: ['ofcom', 'broadband', 'mobile', 'phone', 'tv', 'postal', 'nuisance calls', 'telecoms'],
    firstStep: 'Complain to the provider or broadcaster first unless reporting harmful or illegal content routes.',
    evidence: ['account number', 'contract', 'provider replies', 'speed tests', 'call logs'],
    officialUrl: 'https://www.ofcom.org.uk/make-a-complaint/',
    nextStep: 'Use Ofcom guidance to identify whether the issue goes to an ADR scheme, Ofcom, or another regulator.',
  },
  {
    name: 'Information Commissioner\'s Office',
    sector: 'Data protection',
    keywords: ['ico', 'data', 'privacy', 'subject access', 'sar', 'foi', 'gdpr', 'breach'],
    firstStep: 'Raise the issue with the organisation first and give it a reasonable chance to respond.',
    evidence: ['request copy', 'response dates', 'identity checks', 'screenshots', 'harm or risk notes'],
    officialUrl: 'https://ico.org.uk/make-a-complaint/',
    nextStep: 'Escalate to the ICO when the organisation does not resolve the data protection concern.',
  },
  {
    name: 'Care Quality Commission',
    sector: 'Health and care',
    keywords: ['cqc', 'care home', 'home care', 'gp', 'hospital safety', 'regulated care', 'inspection'],
    firstStep: 'Complain to the provider for personal redress; tell CQC when the information concerns service quality or safety.',
    evidence: ['care records', 'incident dates', 'provider response', 'photos', 'witness details'],
    officialUrl: 'https://www.cqc.org.uk/give-feedback-on-care',
    nextStep: 'CQC does not resolve individual complaints but uses feedback in regulation and inspection.',
  },
  {
    name: 'University complaints and OIA',
    sector: 'Education',
    keywords: ['university', 'student', 'degree', 'academic appeal', 'complaint', 'oia', 'higher education'],
    firstStep: 'Use the university complaints or appeals process and request a Completion of Procedures letter.',
    evidence: ['completion of procedures letter', 'student handbook', 'emails', 'assessment records', 'timeline'],
    officialUrl: 'https://www.oiahe.org.uk/students/how-to-complain-to-us/',
    nextStep: 'Take eligible complaints to the Office of the Independent Adjudicator within its deadline.',
    currentNote: 'The OIA states students have a maximum of 12 months from the Completion of Procedures Letter date to bring a complaint.',
  },
  {
    name: 'Housing Ombudsman',
    sector: 'Housing',
    keywords: ['housing association', 'social landlord', 'repairs', 'damp', 'mould', 'antisocial behaviour', 'rent'],
    firstStep: 'Complain to the landlord first and complete its complaints process.',
    evidence: ['repair logs', 'photos', 'medical impact notes', 'landlord responses', 'rent account'],
    officialUrl: 'https://www.housing-ombudsman.org.uk/residents/bring-your-complaint-to-the-housing-ombudsman/',
    nextStep: 'Escalate after the landlord final response or when the complaint is delayed beyond the scheme rules.',
    currentNote: 'The Housing Ombudsman says social landlords should acknowledge stage 1 and stage 2 complaints within 5 working days, respond at stage 1 within 10 working days, and respond at stage 2 within 20 working days.',
  },
  {
    name: 'Consumer complaints',
    sector: 'Consumer',
    keywords: ['consumer', 'trader', 'retailer', 'goods', 'services', 'refund', 'faulty', 'citizens advice', 'trading standards'],
    firstStep: 'Ask the trader to put things right and keep the complaint in writing.',
    evidence: ['receipt', 'contract', 'photos', 'delivery tracking', 'messages', 'refund request'],
    officialUrl: 'https://www.citizensadvice.org.uk/consumer/get-more-help/if-you-need-more-help-about-a-consumer-issue/',
    nextStep: 'Citizens Advice can explain consumer rights and pass suitable cases to Trading Standards.',
  },
  {
    name: 'Energy Ombudsman',
    sector: 'Energy',
    keywords: ['energy ombudsman', 'energy supplier', 'gas', 'electricity', 'meter', 'billing', 'deadlock letter'],
    firstStep: 'Complain to your energy supplier first and allow it up to 8 weeks to put things right unless it sends a deadlock letter sooner.',
    evidence: ['account number', 'meter readings', 'bills', 'supplier responses', 'deadlock letter'],
    officialUrl: 'https://www.energyombudsman.org/',
    nextStep: 'Register the dispute with the Energy Ombudsman after the supplier has had 8 weeks or has sent a deadlock letter.',
    currentNote: 'The Energy Ombudsman asks consumers to allow the supplier 8 weeks to resolve the issue unless a deadlock letter arrives sooner.',
  },
  {
    name: 'Legal Ombudsman',
    sector: 'Legal services',
    keywords: ['legal ombudsman', 'solicitor', 'lawyer', 'legal service', 'conveyancer', 'probate', 'legal fees'],
    firstStep: 'Complain to your legal service provider in writing and keep a copy of what you sent and when.',
    evidence: ['complaint to the provider', 'provider final response', 'fee agreement', 'emails and letters', 'timeline'],
    officialUrl: 'https://www.legalombudsman.org.uk/how-to-complain/',
    nextStep: 'Take the complaint to the Legal Ombudsman if the provider has not responded within 8 weeks or you are unhappy with its final response.',
    currentNote: 'The Legal Ombudsman says a legal service provider has up to 8 weeks to put things right before you bring your complaint to it.',
  },
  {
    name: 'The Pensions Ombudsman',
    sector: 'Pensions',
    keywords: ['pensions ombudsman', 'pension', 'retirement', 'annuity', 'pension scheme', 'pension transfer'],
    firstStep: 'Complain to the pension scheme or provider first and keep its response.',
    evidence: ['scheme booklet or policy', 'complaint to the scheme', 'scheme or provider response', 'benefit statements', 'timeline'],
    officialUrl: 'https://www.pensions-ombudsman.org.uk/individuals-landing-page',
    nextStep: 'Use The Pensions Ombudsman when a pension dispute cannot be settled directly.',
  },
  {
    name: 'Parliamentary and Health Service Ombudsman',
    sector: 'Public services',
    keywords: ['nhs', 'phso', 'public service ombudsman', 'government department', 'nhs complaint', 'health service ombudsman'],
    firstStep: 'Complain to the NHS organisation or government department first and ask for its final response.',
    evidence: ['final response letter', 'complaints correspondence', 'dates of contact', 'relevant records or letters', 'outcome you want'],
    officialUrl: 'https://www.ombudsman.org.uk/making-complaint/making-complaint-about-uk-government-service',
    nextStep: 'Use the PHSO complaint checker before sending your complaint to the Parliamentary and Health Service Ombudsman.',
  },
];

export const currentGuidance = [
  {
    title: 'Council complaints usually start locally',
    detail: 'GOV.UK says to complain to the council service provider, then the council complaints officer, before going to the Local Government and Social Care Ombudsman where appropriate.',
    source: 'GOV.UK council complaints',
    url: 'https://www.gov.uk/understand-how-your-council-works/make-a-complaint'
  },
  {
    title: 'Financial complaints have an 8-week marker',
    detail: 'The Financial Ombudsman says firms should respond within 8 weeks at most for many complaints, and final responses normally explain the 6-month referral window.',
    source: 'Financial Ombudsman how to complain',
    url: 'https://www.financial-ombudsman.org.uk/consumers/log-ombudsman-connect/how-to-complain'
  },
  {
    title: 'Student complaints have a 12-month OIA limit',
    detail: 'The OIA says students normally have a maximum of 12 months from the date of the Completion of Procedures Letter to bring a complaint.',
    source: 'OIA time limits',
    url: 'https://www.oiahe.org.uk/about-us/our-scheme/our-rules/guidance-on-the-rules/rule-8/'
  },
  {
    title: 'Rail complaints use 40 working days or deadlock',
    detail: 'The Rail Ombudsman says passengers can complain after a final response/deadlock letter or if the provider has not resolved the complaint within 40 working days.',
    source: 'Rail Ombudsman FAQ',
    url: 'https://www.railombudsman.org/en/faq'
  }
];

export const normalizeText = (value = '') => String(value)
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[’‘]/g, "'")
  .replace(/'/g, '')
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();

const savedPlansKey = 'open-access-uk:saved-action-plans';

export const sectors = [...new Set(routes.map((route) => route.sector))].sort();

const fallbackActionPlan = {
  routeName: 'General escalation preparation',
  sector: 'General',
  firstStep: 'Start with the organisation responsible for the service and ask for its complaint process in writing.',
  evidenceToGather: ['complaint reference', 'timeline of events', 'copies of messages', 'impact notes'],
  escalationPath: 'Use the search terms or sector filter to find the most relevant regulator, ombudsman, or advice route.',
  officialUrl: 'https://www.gov.uk/consumer-protection-rights',
};

function routeScore(route, terms) {
  if (terms.length === 0) return 1;

  const weightedFields = [
    [route.name, 4],
    [route.sector, 3],
    [route.keywords.join(' '), 3],
    [route.evidence.join(' '), 2],
    [route.firstStep, 1],
    [route.nextStep, 1],
    [route.currentNote || '', 1],
  ];

  return terms.reduce((score, term) => {
    const termScore = weightedFields.reduce((total, [value, weight]) => {
      const text = normalizeText(value);
      return text.includes(term) || text.replace(/ /g, '').includes(term.replace(/ /g, ''))
        ? total + weight
        : total;
    }, 0);
    return score + termScore;
  }, 0);
}

function searchableText(route) {
  return normalizeText([
    route.name,
    route.sector,
    route.firstStep,
    route.nextStep,
    route.currentNote || '',
    route.officialUrl,
    ...route.keywords,
    ...route.evidence,
  ].join(' '));
}

function queryTerms(query) {
  return String(query || '')
    .toLowerCase()
    .split(/\s+/)
    .map((term) => normalizeText(term))
    .filter(Boolean);
}

function routeMatchesTerms(route, terms) {
  const searchable = searchableText(route);
  const compact = searchable.replace(/ /g, '');
  return terms.some((term) => searchable.includes(term) || compact.includes(term.replace(/ /g, '')));
}

export function findEscalationRoutes(query = '', options = {}) {
  const sector = normalizeText(options.sector || '');
  const terms = queryTerms(query);

  return routes.filter((route) => {
    const sectorMatch = !sector || normalizeText(route.sector) === sector;
    if (!sectorMatch) return false;
    if (terms.length === 0) return true;
    return routeMatchesTerms(route, terms);
  });
}

export function buildActionPlan(query = '', options = {}) {
  const matches = findEscalationRoutes(query, options);
  if (matches.length === 0) {
    return { ...fallbackActionPlan, evidenceToGather: [...fallbackActionPlan.evidenceToGather] };
  }

  const terms = queryTerms(query);
  const route = matches
    .map((match) => ({ route: match, score: routeScore(match, terms) }))
    .sort((a, b) => b.score - a.score || a.route.name.localeCompare(b.route.name))[0].route;

  return {
    routeName: route.name,
    sector: route.sector,
    firstStep: route.firstStep,
    evidenceToGather: route.evidence,
    escalationPath: route.nextStep,
    officialUrl: route.officialUrl,
    currentNote: route.currentNote || '',
  };
}

function safeStorage(storage) {
  if (storage) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage || null;
  } catch {
    return null;
  }
}

function normalizeSavedPlan(plan) {
  if (!plan || typeof plan !== 'object') return null;
  const evidenceToGather = Array.isArray(plan.evidenceToGather)
    ? plan.evidenceToGather.filter((item) => typeof item === 'string' && item.trim())
    : [];

  if (!plan.routeName || !plan.firstStep || evidenceToGather.length === 0) return null;

  const officialUrl = typeof plan.officialUrl === 'string' && /^https?:\/\//i.test(plan.officialUrl)
    ? plan.officialUrl
    : '';

  return {
    id: typeof plan.id === 'string' ? plan.id : `plan-${Date.now()}`,
    savedAt: typeof plan.savedAt === 'string' ? plan.savedAt : new Date().toISOString(),
    routeName: String(plan.routeName),
    sector: String(plan.sector || 'General'),
    firstStep: String(plan.firstStep),
    evidenceToGather,
    escalationPath: String(plan.escalationPath || ''),
    officialUrl,
    currentNote: String(plan.currentNote || ''),
  };
}

export function loadSavedActionPlans(storage) {
  const target = safeStorage(storage);
  if (!target) return [];

  try {
    const parsed = JSON.parse(target.getItem(savedPlansKey) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeSavedPlan).filter(Boolean);
  } catch {
    return [];
  }
}

export function saveActionPlan(plan, storage) {
  const target = safeStorage(storage);
  const savedPlan = normalizeSavedPlan({
    ...plan,
    id: `plan-${Date.now()}`,
    savedAt: new Date().toISOString(),
  });
  if (!target || !savedPlan) return loadSavedActionPlans(storage);

  const existing = loadSavedActionPlans(target)
    .filter((item) => item.routeName !== savedPlan.routeName || item.sector !== savedPlan.sector);
  const plans = [savedPlan, ...existing].slice(0, 12);
  try {
    target.setItem(savedPlansKey, JSON.stringify(plans));
  } catch {
    return loadSavedActionPlans(target);
  }
  return plans;
}

export function clearSavedActionPlans(storage) {
  const target = safeStorage(storage);
  if (!target) return [];

  try {
    target.removeItem(savedPlansKey);
  } catch {
    return [];
  }
  return [];
}

export function buildEscalationChecklist(plan) {
  const evidence = Array.isArray(plan.evidenceToGather) ? plan.evidenceToGather : [];
  const lines = [
    `Escalation checklist: ${plan.routeName}`,
    `Sector: ${plan.sector}`,
    '',
    `First step: ${plan.firstStep}`,
    '',
    'Evidence to gather:',
    ...evidence.map((item) => `[ ] ${item}`),
    '',
    `Escalation path: ${plan.escalationPath}`,
  ];
  if (plan.currentNote) lines.push(`Current note: ${plan.currentNote}`);
  lines.push(`Official route: ${plan.officialUrl}`);
  return lines.join('\n');
}

function classifyEvidenceItem(item) {
  const value = normalizeText(item);
  if (/final|deadlock|response|letter|completion/.test(value)) return 'decision';
  if (/date|timeline|log|history|chronology|reference/.test(value)) return 'timeline';
  if (/photo|screenshot|record|invoice|statement|contract|ticket|booking|policy/.test(value)) return 'evidence';
  if (/impact|harm|risk|medical|witness|injustice/.test(value)) return 'impact';
  return 'supporting';
}

export function buildEscalationReadinessReport(plan, options = {}) {
  const evidence = Array.isArray(plan.evidenceToGather) ? plan.evidenceToGather : [];
  const groups = evidence.reduce((acc, item) => {
    const category = classifyEvidenceItem(item);
    acc[category] = acc[category] || [];
    acc[category].push(item);
    return acc;
  }, {});
  const missingEvidence = Array.isArray(options.missingEvidence)
    ? options.missingEvidence.filter((item) => evidence.includes(item))
    : [];
  const gathered = Math.max(evidence.length - missingEvidence.length, 0);
  const readinessScore = evidence.length === 0 ? 0 : Math.round((gathered / evidence.length) * 100);
  const blockers = [
    !plan.firstStep ? 'Confirm the organisation first-step complaint route.' : '',
    missingEvidence.length ? `Gather ${missingEvidence.length} remaining evidence item${missingEvidence.length === 1 ? '' : 's'}.` : '',
    !plan.officialUrl ? 'Find the official escalation route before submitting.' : '',
  ].filter(Boolean);
  const nextActions = [
    plan.firstStep,
    missingEvidence.length
      ? `Prioritise: ${missingEvidence.slice(0, 3).join(', ')}.`
      : 'Keep a copy of the complete evidence pack before escalating.',
    plan.escalationPath,
    plan.currentNote,
    `Use the official route: ${plan.officialUrl}`,
  ].filter(Boolean);

  return {
    title: `${plan.routeName} readiness report`,
    routeName: plan.routeName,
    sector: plan.sector,
    readinessScore,
    status: readinessScore >= 80 ? 'ready' : readinessScore >= 50 ? 'nearly-ready' : 'prepare-first',
    evidenceGroups: groups,
    missingEvidence,
    blockers,
    nextActions,
    markdown: [
      `# ${plan.routeName} readiness report`,
      '',
      `Sector: ${plan.sector}`,
      `Readiness: ${readinessScore}%`,
      '',
      '## Evidence checklist',
      ...evidence.map((item) => `- [${missingEvidence.includes(item) ? ' ' : 'x'}] ${item}`),
      '',
      '## Blockers',
      ...(blockers.length ? blockers.map((item) => `- ${item}`) : ['- No obvious blockers in this plan.']),
      '',
      '## Next actions',
      ...nextActions.map((item) => `- ${item}`),
      '',
      'This is public-service information, not legal advice. Check deadlines and scheme rules before submitting.',
    ].join('\n'),
  };
}

export function buildEscalationHandoffPack(plan, options = {}) {
  const checklist = buildEscalationChecklist(plan);
  const report = buildEscalationReadinessReport(plan, options);
  const contactLog = buildEscalationContactLog(plan, options.contactLogEntries);

  return {
    title: `${plan.routeName} handoff pack`,
    markdown: [
      `# ${plan.routeName} handoff pack`,
      '',
      'Generated locally in the browser. Nothing was sent to a server.',
      '',
      '## Readiness report',
      report.markdown,
      '',
      '## Checklist',
      '```text',
      checklist,
      '```',
      '',
      '## Contact log',
      contactLog.markdown,
      '',
      '## Current source notes',
      ...currentGuidance.map((item) => `- ${item.title}: ${item.detail} Source: ${item.url}`),
      '',
      'Check official deadlines, scheme rules, and urgent advice routes before submitting.'
    ].join('\n')
  };
}

export function buildEscalationContactLog(plan, entries = []) {
  const safeEntries = Array.isArray(entries)
    ? entries
        .filter((entry) => entry && typeof entry === 'object')
        .map((entry) => ({
          date: String(entry.date || ''),
          contact: String(entry.contact || ''),
          reference: String(entry.reference || ''),
          outcome: String(entry.outcome || ''),
          followUp: String(entry.followUp || '')
        }))
    : [];

  const starterRows = safeEntries.length
    ? safeEntries
    : [
        {
          date: '',
          contact: '',
          reference: '',
          outcome: '',
          followUp: ''
        }
      ];

  const rows = starterRows.map((entry, index) => [
    `### Contact ${index + 1}`,
    `- Date contacted: ${entry.date}`,
    `- Person or team: ${entry.contact}`,
    `- Reference number: ${entry.reference}`,
    `- What happened: ${entry.outcome}`,
    `- Follow-up needed: ${entry.followUp}`
  ].join('\n'));

  return {
    title: `${plan.routeName} contact log`,
    routeName: plan.routeName,
    markdown: [
      `# ${plan.routeName} contact log`,
      '',
      `Sector: ${plan.sector}`,
      `Official route: ${plan.officialUrl}`,
      '',
      'Use this to keep a dated record before escalating. Keep sensitive account, health, or identity details out of public copies.',
      '',
      ...rows,
      '',
      'Suggested follow-up checks:',
      '- [ ] Save copies of replies and screenshots.',
      '- [ ] Note any final response, deadlock letter, or missed deadline.',
      '- [ ] Check the official route before sending the next escalation.'
    ].join('\n')
  };
}
