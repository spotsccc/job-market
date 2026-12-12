CREATE TABLE "currency_rates" (
	"date" date,
	"currency" text,
	"usd_rate" numeric NOT NULL,
	CONSTRAINT "currency_rates_pkey" PRIMARY KEY("date","currency"),
	CONSTRAINT "currency_rates_currency_check" CHECK ("currency" ~ '^[A-Z]{3}$'),
	CONSTRAINT "currency_rates_usd_rate_check" CHECK ("usd_rate" > 0)
);
--> statement-breakpoint
CREATE TABLE "occupations" (
	"id" text PRIMARY KEY,
	"parent_id" text,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "occupations_id_check" CHECK ("id" ~ '^[a-z][a-z0-9_]*$'),
	CONSTRAINT "occupations_single_root_check" CHECK (("parent_id" IS NULL) = ("id" = 'root'))
);
--> statement-breakpoint
CREATE TABLE "skills" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"slug" text NOT NULL CONSTRAINT "skills_slug_unique" UNIQUE,
	"name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vacancy_locations" (
	"vacancy_id" uuid,
	"position" smallint,
	"role" text NOT NULL,
	"resolution" text NOT NULL,
	"region_code" text,
	"country_code" char(2),
	"city_id" integer,
	"raw" text NOT NULL,
	CONSTRAINT "vacancy_locations_pkey" PRIMARY KEY("vacancy_id","position"),
	CONSTRAINT "vacancy_locations_role_check" CHECK ("role" IN ('office', 'hiring')),
	CONSTRAINT "vacancy_locations_resolution_check" CHECK ("resolution" IN ('resolved', 'partial', 'not_found', 'ambiguous')),
	CONSTRAINT "vacancy_locations_region_exclusive_check" CHECK ("region_code" IS NULL OR ("country_code" IS NULL AND "city_id" IS NULL)),
	CONSTRAINT "vacancy_locations_city_country_check" CHECK ("city_id" IS NULL OR "country_code" IS NOT NULL),
	CONSTRAINT "vacancy_locations_unresolved_check" CHECK (("resolution" IN ('not_found', 'ambiguous')) = (num_nonnulls("region_code", "country_code", "city_id") = 0)),
	CONSTRAINT "vacancy_locations_raw_check" CHECK ("raw" <> '')
);
--> statement-breakpoint
CREATE TABLE "vacancy_skills" (
	"vacancy_id" uuid,
	"position" smallint,
	"raw" text NOT NULL,
	"required" boolean NOT NULL,
	"skill_id" uuid,
	CONSTRAINT "vacancy_skills_pkey" PRIMARY KEY("vacancy_id","position")
);
--> statement-breakpoint
CREATE INDEX "occupations_parent_id_index" ON "occupations" ("parent_id") WHERE "parent_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "vacancy_locations_country_code_index" ON "vacancy_locations" ("country_code") WHERE "country_code" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "vacancy_locations_region_code_index" ON "vacancy_locations" ("region_code") WHERE "region_code" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "vacancy_locations_city_id_index" ON "vacancy_locations" ("city_id") WHERE "city_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "vacancy_skills_skill_id_index" ON "vacancy_skills" ("skill_id") WHERE "skill_id" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "occupations" ADD CONSTRAINT "occupations_parent_id_occupations_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "occupations"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "vacancies" ADD CONSTRAINT "vacancies_occupation_id_occupations_id_fkey" FOREIGN KEY ("occupation_id") REFERENCES "occupations"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "vacancy_locations" ADD CONSTRAINT "vacancy_locations_vacancy_id_vacancies_id_fkey" FOREIGN KEY ("vacancy_id") REFERENCES "vacancies"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "vacancy_locations" ADD CONSTRAINT "vacancy_locations_region_code_geo_regions_code_fkey" FOREIGN KEY ("region_code") REFERENCES "geo_regions"("code") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "vacancy_locations" ADD CONSTRAINT "vacancy_locations_country_code_geo_countries_code_fkey" FOREIGN KEY ("country_code") REFERENCES "geo_countries"("code") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "vacancy_locations" ADD CONSTRAINT "vacancy_locations_city_id_country_code_geo_cities_fkey" FOREIGN KEY ("city_id","country_code") REFERENCES "geo_cities"("id","country_code") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "vacancy_skills" ADD CONSTRAINT "vacancy_skills_vacancy_id_vacancies_id_fkey" FOREIGN KEY ("vacancy_id") REFERENCES "vacancies"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "vacancy_skills" ADD CONSTRAINT "vacancy_skills_skill_id_skills_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "skills"("id") ON DELETE SET NULL;