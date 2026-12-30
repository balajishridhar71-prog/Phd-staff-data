export type CityId = 'all' | 'chennai' | 'coimbatore' | 'erode';
export type ConcreteCityId = Exclude<CityId, 'all'>;

export type MainSection =
  | 'directory'
  | 'research'
  | 'analytics'
  | 'fellowships'
  | 'admissions';

export type InstituteCategory = 'national' | 'govt' | 'au-cfr' | 'deemed';

export interface PortalLink {
  label: string;
  url: string;
}

export interface OtherStreams {
  geotech: number;
  environmental: number;
  water: number;
  transportation: number;
  construction: number;
  gis: number;
}

export interface ResearchPaper {
  uid: string;
  seqNo: string;
  year: number;
  title: string;
  venue: string;
  indexing: string;
  domain: string;
  objective: string;
  methodology: string;
  findings: string;
  takeaway: string | null;
  keywords: string[];
}

export interface FacultyGuide {
  id: string;
  name: string;
  designation: string;
  email: string;
  subdomain: string;
  research: string;
  totalPapers: number;
  indexedJournals: number;
  papers: ResearchPaper[];
}

export interface Institute {
  id: string;
  city: ConcreteCityId;
  cityLabel: string;
  shortName: string;
  name: string;
  category: InstituteCategory;
  categoryLabel: string;
  location: string;
  highlight: string;
  cycle: string;
  endorsementNote: string;
  portals: PortalLink[];
  examFellowship: string;
  nonExamFellowship: string;
  examMonthlyAvg: number;
  examY12: number;
  examY3: number;
  nonExamY12: number;
  nonExamY3: number;
  nonExamMonthlyAvg: number;
  semFeeFT: number;
  annualFee: number;
  hasNonExam: boolean;
  highExam: boolean;
  specializations: string[];
  otherStreams: OtherStreams;
  staff: FacultyGuide[];
}

export interface FlatGuide extends FacultyGuide {
  instituteId: string;
  instituteShort: string;
  instituteName: string;
  instituteCategory: InstituteCategory;
  instituteCategoryLabel: string;
  city: ConcreteCityId;
  cityLabel: string;
  canonicalDomain: string;
  portals: PortalLink[];
  examFellowship: string;
  nonExamFellowship: string;
}

export interface FlatPaper extends ResearchPaper {
  guideId: string;
  guideName: string;
  guideDesignation: string;
  instituteId: string;
  instituteShort: string;
  instituteName: string;
  city: ConcreteCityId;
  cityLabel: string;
  canonicalDomain: string;
  indexingGroup: 'SCI / WoS / Q1' | 'Scopus' | 'Springer LNCE' | 'Peer-Reviewed';
}
