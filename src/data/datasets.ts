import rawData from './rawData.json';
import type {
  ConcreteCityId,
  FlatGuide,
  FlatPaper,
  Institute,
  OtherStreams,
} from '../types';

export const INSTITUTES = rawData as Institute[];

export const CITY_META: Array<{ id: 'all' | ConcreteCityId; label: string; count: number }> = [
  { id: 'all', label: 'All Cities', count: INSTITUTES.length },
  {
    id: 'chennai',
    label: 'Chennai',
    count: INSTITUTES.filter((i) => i.city === 'chennai').length,
  },
  {
    id: 'coimbatore',
    label: 'Coimbatore',
    count: INSTITUTES.filter((i) => i.city === 'coimbatore').length,
  },
  {
    id: 'erode',
    label: 'Erode',
    count: INSTITUTES.filter((i) => i.city === 'erode').length,
  },
];

export const CANONICAL_DOMAINS = [
  'Concrete & Geopolymer',
  'Fiber, SCC & Precast',
  'Seismic & Dynamics',
  'Steel & Composites',
  'FRP, Corrosion & Rehab',
  'SHM, NDT & Smart Materials',
  'Fire, Blast, Wind & Bridges',
  'AI/ML & FEA Modeling',
] as const;

export function mapCanonicalDomain(rawDomain: string): string {
  const d = rawDomain.toLowerCase();
  if (d.includes('ai/ml') || d.includes('fea')) return 'AI/ML & FEA Modeling';
  if (d.includes('fire') || d.includes('impact') || d.includes('blast') || d.includes('wind')) {
    return 'Fire, Blast, Wind & Bridges';
  }
  if (d.includes('shm') || d.includes('smart') || d.includes('nano')) {
    return 'SHM, NDT & Smart Materials';
  }
  if (d.includes('seismic') || d.includes('earthquake') || d.includes('dynamic')) {
    return 'Seismic & Dynamics';
  }
  if (d.includes('steel') || d.includes('composite')) return 'Steel & Composites';
  if (d.includes('frp') || d.includes('retrofit') || d.includes('corrosion') || d.includes('ndt')) {
    return 'FRP, Corrosion & Rehab';
  }
  if (d.includes('scc') || d.includes('ecc') || d.includes('fiber') || d.includes('precast')) {
    return 'Fiber, SCC & Precast';
  }
  return 'Concrete & Geopolymer';
}

export function mapIndexingGroup(
  indexing: string
): 'SCI / WoS / Q1' | 'Scopus' | 'Springer LNCE' | 'Peer-Reviewed' {
  const lower = indexing.toLowerCase();
  if (lower.includes('sci') || lower.includes('wos') || lower.includes('q1') || lower.includes('indexed')) {
    return 'SCI / WoS / Q1';
  }
  if (lower.includes('springer')) return 'Springer LNCE';
  if (lower.includes('scopus')) return 'Scopus';
  return 'Peer-Reviewed';
}

export const ALL_GUIDES: FlatGuide[] = [];
export const ALL_PAPERS: FlatPaper[] = [];

INSTITUTES.forEach((inst) => {
  inst.staff.forEach((guide) => {
    const canonicalDomain = mapCanonicalDomain(guide.subdomain);
    ALL_GUIDES.push({
      ...guide,
      instituteId: inst.id,
      instituteShort: inst.shortName,
      instituteName: inst.name,
      instituteCategory: inst.category,
      instituteCategoryLabel: inst.categoryLabel,
      city: inst.city,
      cityLabel: inst.cityLabel,
      canonicalDomain,
      portals: inst.portals,
      examFellowship: inst.examFellowship,
      nonExamFellowship: inst.nonExamFellowship,
    });
    guide.papers.forEach((paper) => {
      ALL_PAPERS.push({
        ...paper,
        guideId: guide.id,
        guideName: guide.name,
        guideDesignation: guide.designation,
        instituteId: inst.id,
        instituteShort: inst.shortName,
        instituteName: inst.name,
        city: inst.city,
        cityLabel: inst.cityLabel,
        canonicalDomain: mapCanonicalDomain(paper.domain),
        indexingGroup: mapIndexingGroup(paper.indexing),
      });
    });
  });
});

export const OTHER_STREAM_DEFS: Array<{ key: keyof OtherStreams; label: string; shortLabel: string }> = [
  { key: 'geotech', label: 'Geotechnical Engineering', shortLabel: 'Geotech' },
  { key: 'environmental', label: 'Environmental Engineering', shortLabel: 'Environmental' },
  { key: 'water', label: 'Water Resources & Hydraulics', shortLabel: 'Water Res.' },
  { key: 'transportation', label: 'Transportation Engineering', shortLabel: 'Transport' },
  { key: 'construction', label: 'Construction Mgmt / BTCM', shortLabel: 'BTCM / Mgmt' },
  { key: 'gis', label: 'Remote Sensing & GIS', shortLabel: 'RS & GIS' },
];

export const CENTRAL_PORTALS = [
  {
    title: 'Anna University CFR Main Portal',
    scope: 'Mandatory for 18 AU Research Centres across Chennai, Coimbatore & Erode',
    url: 'https://cfr.annauniv.edu/',
  },
  {
    title: 'AU Civil Supervisor Directory',
    scope: 'Check active supervisor recognition & open scholar vacancies',
    url: 'https://cfr.annauniv.edu/research/academics/supervisor-list.php?type=civil',
  },
  {
    title: 'IIT Madras Research Portal',
    scope: 'National INI track (HTRA / PMRF · Jul 2027 opens Mar–Apr 2027)',
    url: 'https://research.iitm.ac.in/',
  },
  {
    title: 'AcSIR CSIR-SERC Admissions',
    scope: 'National R&D laboratory track (Taramani, Chennai)',
    url: 'https://acsir.res.in/admissions/',
  },
];

export const NATIONAL_SCHEMES = [
  {
    scheme: 'Prime Minister’s Research Fellowship (PMRF)',
    stipend: '₹70,000 (Yrs 1–2) → ₹75,000 (Yr 3) → ₹80,000/mo (Yrs 4–5) + ₹2L/yr grant',
    eligibility: 'Direct / lateral top academic & research selection',
    applicable: 'IIT Madras',
  },
  {
    scheme: 'UGC / CSIR-NET JRF → SRF',
    stipend: '₹37,000/mo (Yrs 1–2) → ₹42,000/mo (Yrs 3–5) + HRA',
    eligibility: 'Qualified UGC / CSIR-NET JRF (Category 1)',
    applicable: 'All 29 institutions across Chennai, Coimbatore & Erode',
  },
  {
    scheme: 'AICTE Doctoral Fellowship (ADF)',
    stipend: '₹37,000/mo (Yrs 1–2) → ₹42,000/mo (Yr 3) + ₹15,000/yr contingency',
    eligibility: 'Valid GATE/NET + 70% PG (65% SC/ST)',
    applicable: 'AICTE-approved AU CFR centres (CEG, SSN, PSG, GCT, CIT, KEC, BIT, etc.)',
  },
  {
    scheme: 'TN Chief Minister’s Research Fellowship (CMRF)',
    stipend: '₹25,000/mo + ₹10,000–₹12,000/yr contingency',
    eligibility: 'State-level CMRF qualifying examination',
    applicable: 'Govt & govt-aided centres (AU CEG, GCT, PSG Tech, CIT, GCE Erode)',
  },
  {
    scheme: 'Anna University 250 Merit Fellowship',
    stipend: '₹25,000/mo (competitive full-time CFR rank)',
    eligibility: 'Full-time AU CFR entrance merit ranking',
    applicable: 'All recognized AU CFR research centres',
  },
  {
    scheme: 'DST-SERB / ANRF Project JRF & Associate',
    stipend: '₹37,000/mo (JRF) or ₹31,000/mo (Project Associate)',
    eligibility: 'Funded R&D project selection interview',
    applicable: 'IITM, CSIR-SERC, KEC, BIT Sathy, GCE Erode, NEC, KSRCT, PSG, SSN',
  },
];

export const KARUNYA_SLABS = [
  { programme: 'Regular Ph.D. — Exam-Passed (GATE/NET/SLET)', y1: '₹40,000/mo', y2: '₹40,000/mo', y3: '₹40,000/mo', y4: 'Per norms', isExam: true },
  { programme: 'Regular Ph.D. — Not Exam-Passed (Entrance)', y1: '₹20,000/mo', y2: '₹20,000/mo', y3: '₹20,000/mo', y4: 'Per norms', isExam: false },
  { programme: 'Direct Ph.D. (after B.E./B.Tech) — GATE', y1: '₹15,000/mo', y2: '₹15,000/mo', y3: '₹40,000/mo', y4: '₹40,000/mo', isExam: true },
  { programme: 'Direct Ph.D. (after B.E./B.Tech) — Others', y1: 'N.A.', y2: '₹8,000/mo', y3: '₹20,000/mo', y4: '₹20,000/mo', isExam: false },
];

export const AU_CFR_CALENDAR = [
  { stage: '1', name: 'CFR Notification Release', jan: '2nd–3rd week of August', jul: '2nd–3rd week of February', ref2026: 'March 8, 2026 (July cycle)' },
  { stage: '2', name: 'Online Application Opens', jan: 'Mid-August', jul: 'Mid-February', ref2026: 'March 9, 2026' },
  { stage: '3', name: 'Supervisor & Principal Endorsement', jan: '3–5 days before closing', jul: '3–5 days before closing', ref2026: 'April 2–4, 2026' },
  { stage: '4', name: 'Online Application Closes', jan: 'Early September', jul: 'Early March', ref2026: 'April 7, 2026' },
  { stage: '5', name: 'Hardcopy Dispatch to CFR Chennai', jan: '1 week post-closure', jul: '1 week post-closure', ref2026: 'April 10, 2026' },
  { stage: '6', name: 'Written Entrance Test (70%)', jan: '1st/2nd Sunday of October', jul: '1st/2nd Sunday of April', ref2026: 'August 23, 2026 (revised)' },
  { stage: '7', name: 'Written Test Result', jan: 'Within 7–10 days', jul: 'Within 7–10 days', ref2026: 'Published within 1 week' },
  { stage: '8', name: 'Departmental / Online Interview (30%)', jan: '1st/2nd week of November', jul: '1st/2nd week of May', ref2026: 'Post-written test' },
  { stage: '9', name: 'Final Selection & Fee Window', jan: 'Mid-December', jul: 'Mid-June', ref2026: 'Dec 14–27, 2026 (Jan fee)' },
  { stage: '10', name: 'Joining at Research Centre', jan: 'Early January', jul: 'Early July', ref2026: 'Per admission memo' },
];

export const INDEPENDENT_TIMELINES = [
  { institute: 'IIT Madras (INI)', city: 'Chennai', cycles: 'Bi-annual (Jan & Jul)', status: 'Jan 2027 closed Oct 30, 2026', next: 'March – April 2027' },
  { institute: 'CSIR-SERC (AcSIR)', city: 'Chennai', cycles: 'Bi-annual (Jan & Aug)', status: 'Aug 2027 upcoming', next: 'February – April 2027' },
  { institute: 'VIT Chennai (VITREE)', city: 'Chennai', cycles: 'Bi-annual (Jan & Jul)', status: 'Results Dec 21 · Guide Sel Jan 7, 2027', next: 'March – May 2027' },
  { institute: 'Sathyabama (SIST)', city: 'Chennai', cycles: 'Bi-annual (Jan & Jul)', status: 'Jan 2027 opened Sep 30, 2026', next: 'March 2027' },
  { institute: 'SRMIST, Vel Tech, HITS, Crescent', city: 'Chennai', cycles: 'Bi-annual (Summer & Winter)', status: 'Check individual portals for Jan seats', next: 'February – May 2027' },
  { institute: 'Amrita Vishwa Vidyapeetham', city: 'Coimbatore', cycles: 'Bi-annual (May/Jun & Nov/Dec)', status: 'Jan 2027 closed Dec 15, 2026', next: 'May – June 2027' },
  { institute: 'Karunya Institute (KITS)', city: 'Coimbatore', cycles: 'Bi-annual (Odd & Even Sem)', status: 'Even Sem concluded Dec 14, 2026', next: 'April – May 2027' },
  { institute: 'Karpagam Academy (KAHE)', city: 'Coimbatore', cycles: 'Bi-annual (Jan & Jul)', status: 'Check portal for Jan vacant seats', next: 'May – June 2027' },
];

export const CHECKLIST_ITEMS = [
  '10th, 12th, B.E./B.Tech & M.E./M.Tech Degree & Consolidated Marksheets',
  'Valid GATE / UGC-NET / CSIR-NET / SLET Scorecard (for exam exemption & higher stipend)',
  '1–2 Page Structural Engineering Research Proposal / Statement of Purpose (SOP)',
  'Signed Supervisor Consent Letter & AU Ref ID (3–5 days before CFR closure)',
  'Principal / HoD Endorsement on Application Form (mandatory for AU CFR centres)',
  'Employer No Objection Certificate (NOC) — mandatory for Part-Time / External scholars',
  'Service / Experience Certificate confirming regular full-time employment',
  'Published Journal Papers, Conference Proceedings & Updated Academic CV',
  'Community / EWS / PwD Certificate (if claiming category relaxation)',
  'Transfer Certificate (TC), Migration Certificate, Photo ID (Aadhaar/PAN) & Fee Receipt',
];

export function formatINR(amount: number): string {
  const sign = amount < 0 ? '−' : '';
  const abs = Math.abs(Math.round(amount));
  return `${sign}₹${abs.toLocaleString('en-IN')}`;
}

export function formatPaperCitation(paper: FlatPaper): string {
  const parts = [
    `${paper.guideName} (${paper.year}). "${paper.title}." ${paper.venue} [${paper.indexing}] — ${paper.instituteName} (${paper.cityLabel}).`,
    `1. Objective / Background: ${paper.objective}`,
    `2. Methodology: ${paper.methodology}`,
    `3. Key Findings / Outcome: ${paper.findings}`,
  ];
  if (paper.takeaway) {
    parts.push(`4. Ph.D. Research Takeaway: ${paper.takeaway}`);
  }
  if (paper.keywords.length > 0) {
    parts.push(`Keywords: ${paper.keywords.join(', ')}`);
  }
  return parts.join('\n');
}

export function otherStreamsTotal(os: OtherStreams): number {
  return os.geotech + os.environmental + os.water + os.transportation + os.construction + os.gis;
}

export function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return Promise.resolve(false);
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text: string): boolean {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
