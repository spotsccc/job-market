import { defineRelations } from 'drizzle-orm';

import * as schema from './schema/index.ts';

export const relations = defineRelations(schema, (r) => ({
  vacancies: {
    duplicateOf: r.one.vacancies({
      from: r.vacancies.duplicateOfId,
      to: r.vacancies.id,
      alias: 'duplicate',
    }),
    duplicates: r.many.vacancies({ alias: 'duplicate' }),
    linkedCompany: r.one.companies({
      from: r.vacancies.companyId,
      to: r.companies.id,
    }),
    occupation: r.one.occupations({
      from: r.vacancies.occupationId,
      to: r.occupations.id,
      optional: false,
    }),
    vacancySkills: r.many.vacancySkills(),
    vacancyLocations: r.many.vacancyLocations(),
  },
  vacancySkills: {
    vacancy: r.one.vacancies({
      from: r.vacancySkills.vacancyId,
      to: r.vacancies.id,
      optional: false,
    }),
    skill: r.one.skills({
      from: r.vacancySkills.skillId,
      to: r.skills.id,
    }),
  },
  vacancyLocations: {
    vacancy: r.one.vacancies({
      from: r.vacancyLocations.vacancyId,
      to: r.vacancies.id,
      optional: false,
    }),
  },
  skills: {
    vacancySkills: r.many.vacancySkills(),
  },
  occupations: {
    parent: r.one.occupations({
      from: r.occupations.parentId,
      to: r.occupations.id,
      alias: 'parent',
    }),
    children: r.many.occupations({ alias: 'parent' }),
    vacancies: r.many.vacancies(),
  },
  companies: {
    vacancies: r.many.vacancies(),
    boards: r.many.boards(),
  },
  boards: {
    company: r.one.companies({
      from: r.boards.companyId,
      to: r.companies.id,
      optional: false,
    }),
    rawJobs: r.many.rawJobs(),
  },
  rawJobs: {
    board: r.one.boards({
      from: r.rawJobs.boardId,
      to: r.boards.id,
      optional: false,
    }),
    vacancy: r.one.vacancies({
      from: r.rawJobs.vacancyId,
      to: r.vacancies.id,
    }),
  },
}));
