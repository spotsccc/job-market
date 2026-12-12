export const VACANCY_SOURCES = ['api'] as const;
export type VacancySource = (typeof VACANCY_SOURCES)[number];

export const VACANCY_CLOSED_REASONS = [
  'gone',
  'source_closed',
  'expired',
  'manual',
] as const;
export type VacancyClosedReason = (typeof VACANCY_CLOSED_REASONS)[number];

export const SENIORITIES = [
  'intern',
  'junior',
  'middle',
  'senior',
  'lead',
  'principal',
  'head',
] as const;
export type Seniority = (typeof SENIORITIES)[number];

export const HIRING_PARTIES = ['employer', 'agency', 'unknown'] as const;
export type HiringParty = (typeof HIRING_PARTIES)[number];

export const WORKPLACES = ['remote', 'hybrid', 'onsite'] as const;
export type Workplace = (typeof WORKPLACES)[number];

export const WORK_HOURS = ['full_time', 'part_time'] as const;
export type WorkHours = (typeof WORK_HOURS)[number];

export const CONTRACT_TYPES = [
  'employee',
  'contractor',
  'freelance',
  'temporary',
] as const;
export type ContractType = (typeof CONTRACT_TYPES)[number];

export const SALARY_PERIODS = ['hour', 'day', 'week', 'month', 'year'] as const;
export type SalaryPeriod = (typeof SALARY_PERIODS)[number];

export const SALARY_SOURCES = ['provider', 'text'] as const;
export type SalarySource = (typeof SALARY_SOURCES)[number];

export const LANGUAGE_LEVELS = [
  'A1',
  'A2',
  'B1',
  'B2',
  'C1',
  'C2',
  'native',
] as const;
export type LanguageLevel = (typeof LANGUAGE_LEVELS)[number];

export type VacancyLanguage = {
  readonly code: string;
  readonly level: LanguageLevel;
};

export type VacancyApply = {
  readonly urls: readonly string[];
  readonly emails: readonly string[];
  readonly directMessage: boolean;
};

export const GEO_ALIAS_SOURCES = ['geonames', 'manual'] as const;
export type GeoAliasSource = (typeof GEO_ALIAS_SOURCES)[number];

export const BOARD_PROVIDERS = ['greenhouse', 'ashby'] as const;
export type BoardProvider = (typeof BOARD_PROVIDERS)[number];

export const RAW_JOB_STATUSES = ['pending', 'done', 'failed'] as const;
export type RawJobStatus = (typeof RAW_JOB_STATUSES)[number];

export const VACANCY_LOCATION_ROLES = ['office', 'hiring'] as const;
export type VacancyLocationRole = (typeof VACANCY_LOCATION_ROLES)[number];

export const VACANCY_LOCATION_RESOLUTIONS = [
  'resolved',
  'partial',
  'not_found',
  'ambiguous',
] as const;
export type VacancyLocationResolution =
  (typeof VACANCY_LOCATION_RESOLUTIONS)[number];
