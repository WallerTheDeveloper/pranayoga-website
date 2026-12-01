import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_page_texts_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__page_texts_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "page_texts_home_teacher_bio" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "page_texts_home_seals" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"issuer" varchar
  );
  
  CREATE TABLE "page_texts_about_story_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "page_texts_about_story_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "page_texts_about_certificates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"caption" varchar,
  	"alt" varchar
  );
  
  CREATE TABLE "page_texts_accreditations" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"caption" varchar,
  	"alt" varchar
  );
  
  CREATE TABLE "page_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"home_hero_heading_text" varchar DEFAULT 'Ein gesunder Geist in einem',
  	"home_hero_heading_accent" varchar DEFAULT 'gesunden Körper.',
  	"home_hero_lead" varchar DEFAULT 'Yoga-Kurse für jedes Alter und jede Fitness – bei Liudmyla Schiemann, mit über 20 Jahren Praxiserfahrung.',
  	"home_courses_intro" varchar DEFAULT 'Ganz egal, wie alt Sie sind oder welchen Beruf Sie haben. Auch Ihre momentane Fitness spielt keine Rolle.',
  	"home_new_in_studio_eyebrow" varchar DEFAULT 'Neu im Studio',
  	"home_new_in_studio_heading_text" varchar DEFAULT 'Zwei neue Kurse –',
  	"home_new_in_studio_heading_accent" varchar DEFAULT 'mehr Kraft, mehr Balance.',
  	"home_teacher_experience" varchar DEFAULT 'Über 20 Jahre Praxiserfahrung.',
  	"home_teacher_quote" varchar DEFAULT 'Yoga ist für mich mehr als körperliche Bewegung – es ist meine Lebensphilosophie.',
  	"home_prana_text" varchar DEFAULT 'Prana bedeutet auf Sanskrit Lebensenergie – die Kraft, die das Fundament allen Lebens bildet: der Atem.',
  	"courses_hero_lead" varchar DEFAULT 'Hier finden Sie alle Kurse des Prana Yoga Studio Essen im Überblick. Wählen Sie den Kurs, der zu Ihnen passt.',
  	"courses_times_heading" varchar DEFAULT 'Kurszeiten und freie Plätze',
  	"courses_times_text" varchar DEFAULT 'Die aktuellen Kurszeiten und Änderungen erfahren Sie in unserer WhatsApp-Gruppe.',
  	"course_pages_booking_hint" varchar DEFAULT 'Aktuelle Kurszeiten und freie Plätze erfahren Sie in unserer WhatsApp-Gruppe.',
  	"course_pages_trial_hint" varchar DEFAULT 'Aktuelle Änderungen und freie Plätze erfahren Sie in unserer WhatsApp-Gruppe.',
  	"course_pages_medical_note" varchar DEFAULT 'Bei medizinischen Bedenken befragen Sie bitte vorab Ihren Arzt.',
  	"about_hero_lead" varchar DEFAULT '„Ein gesunder Geist in einem gesunden Körper – und wo das alles zusammenpasst, wohnt auch die Seele gern.“',
  	"about_story_heading" varchar DEFAULT 'Seit dem 16. Lebensjahr auf der Matte',
  	"about_story_closing" varchar,
  	"about_story_training" varchar DEFAULT 'Ausbildungen im Arhanta Yoga Ashram in den Niederlanden und bei der Ukrainian Yoga Alliance – eine qualifizierte internationale Ausbildung.',
  	"about_philosophy_text" varchar DEFAULT 'Ein besonderes Anliegen ist es für mich, Yoga so zu lehren, dass die Übungen für Menschen jeden Alters geeignet und unabhängig von der persönlichen Fitness machbar sind. Yoga ist für mich mehr als körperliche Bewegung –',
  	"about_philosophy_accent" varchar DEFAULT 'es ist meine Lebensphilosophie.',
  	"training_hero_heading_text" varchar DEFAULT '200 Stunden',
  	"training_hero_heading_accent" varchar DEFAULT 'Yoga Teacher Training',
  	"training_hero_lead" varchar DEFAULT 'Neun Monate, ein Wochenende pro Monat im Studio in Essen-Borbeck. Ob Sie schon Erfahrung mit Yoga haben oder ganz am Anfang stehen – Sie sind herzlich willkommen.',
  	"training_professional_heading" varchar DEFAULT 'Professionelle Yogalehrerausbildung',
  	"training_professional_tagline" varchar,
  	"training_bilingual_text" varchar DEFAULT 'Unterricht und Erklärungen finden auf Deutsch sowie auf Russisch oder Ukrainisch statt. Das macht die Ausbildung zugänglicher – besonders für alle, die sich beim Deutschsprechen noch nicht ganz sicher fühlen.',
  	"training_dates_text" varchar DEFAULT 'Neun Wochenenden vor Ort im Yogastudio. Bitte beachten Sie: Kleine Änderungen sind eventuell noch möglich.',
  	"training_certificate_image_id" integer,
  	"pricing_hero_lead" varchar DEFAULT 'Das Beste, was Sie für sich tun können: Ihre Wirbelsäule rechtzeitig stärken. Investieren Sie in Ihre Gesundheit.',
  	"pricing_online_text" varchar DEFAULT 'Formular ausfüllen und absenden – wir melden uns bei Ihnen.',
  	"pricing_contract_text" varchar DEFAULT 'Ausdrucken, unterschreiben und im Studio abgeben.',
  	"pricing_terms" jsonb,
  	"contact_lead" varchar DEFAULT 'Am schnellsten erreichen Sie uns in der WhatsApp-Gruppe. Telefon und E-Mail sind natürlich genauso willkommen.',
  	"_status" "enum_page_texts_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_page_texts_v_version_home_teacher_bio" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_page_texts_v_version_home_seals" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"issuer" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_page_texts_v_version_about_story_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_page_texts_v_version_about_story_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_page_texts_v_version_about_certificates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"caption" varchar,
  	"alt" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_page_texts_accreditations_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"caption" varchar,
  	"alt" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_page_texts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_home_hero_heading_text" varchar DEFAULT 'Ein gesunder Geist in einem',
  	"version_home_hero_heading_accent" varchar DEFAULT 'gesunden Körper.',
  	"version_home_hero_lead" varchar DEFAULT 'Yoga-Kurse für jedes Alter und jede Fitness – bei Liudmyla Schiemann, mit über 20 Jahren Praxiserfahrung.',
  	"version_home_courses_intro" varchar DEFAULT 'Ganz egal, wie alt Sie sind oder welchen Beruf Sie haben. Auch Ihre momentane Fitness spielt keine Rolle.',
  	"version_home_new_in_studio_eyebrow" varchar DEFAULT 'Neu im Studio',
  	"version_home_new_in_studio_heading_text" varchar DEFAULT 'Zwei neue Kurse –',
  	"version_home_new_in_studio_heading_accent" varchar DEFAULT 'mehr Kraft, mehr Balance.',
  	"version_home_teacher_experience" varchar DEFAULT 'Über 20 Jahre Praxiserfahrung.',
  	"version_home_teacher_quote" varchar DEFAULT 'Yoga ist für mich mehr als körperliche Bewegung – es ist meine Lebensphilosophie.',
  	"version_home_prana_text" varchar DEFAULT 'Prana bedeutet auf Sanskrit Lebensenergie – die Kraft, die das Fundament allen Lebens bildet: der Atem.',
  	"version_courses_hero_lead" varchar DEFAULT 'Hier finden Sie alle Kurse des Prana Yoga Studio Essen im Überblick. Wählen Sie den Kurs, der zu Ihnen passt.',
  	"version_courses_times_heading" varchar DEFAULT 'Kurszeiten und freie Plätze',
  	"version_courses_times_text" varchar DEFAULT 'Die aktuellen Kurszeiten und Änderungen erfahren Sie in unserer WhatsApp-Gruppe.',
  	"version_course_pages_booking_hint" varchar DEFAULT 'Aktuelle Kurszeiten und freie Plätze erfahren Sie in unserer WhatsApp-Gruppe.',
  	"version_course_pages_trial_hint" varchar DEFAULT 'Aktuelle Änderungen und freie Plätze erfahren Sie in unserer WhatsApp-Gruppe.',
  	"version_course_pages_medical_note" varchar DEFAULT 'Bei medizinischen Bedenken befragen Sie bitte vorab Ihren Arzt.',
  	"version_about_hero_lead" varchar DEFAULT '„Ein gesunder Geist in einem gesunden Körper – und wo das alles zusammenpasst, wohnt auch die Seele gern.“',
  	"version_about_story_heading" varchar DEFAULT 'Seit dem 16. Lebensjahr auf der Matte',
  	"version_about_story_closing" varchar,
  	"version_about_story_training" varchar DEFAULT 'Ausbildungen im Arhanta Yoga Ashram in den Niederlanden und bei der Ukrainian Yoga Alliance – eine qualifizierte internationale Ausbildung.',
  	"version_about_philosophy_text" varchar DEFAULT 'Ein besonderes Anliegen ist es für mich, Yoga so zu lehren, dass die Übungen für Menschen jeden Alters geeignet und unabhängig von der persönlichen Fitness machbar sind. Yoga ist für mich mehr als körperliche Bewegung –',
  	"version_about_philosophy_accent" varchar DEFAULT 'es ist meine Lebensphilosophie.',
  	"version_training_hero_heading_text" varchar DEFAULT '200 Stunden',
  	"version_training_hero_heading_accent" varchar DEFAULT 'Yoga Teacher Training',
  	"version_training_hero_lead" varchar DEFAULT 'Neun Monate, ein Wochenende pro Monat im Studio in Essen-Borbeck. Ob Sie schon Erfahrung mit Yoga haben oder ganz am Anfang stehen – Sie sind herzlich willkommen.',
  	"version_training_professional_heading" varchar DEFAULT 'Professionelle Yogalehrerausbildung',
  	"version_training_professional_tagline" varchar,
  	"version_training_bilingual_text" varchar DEFAULT 'Unterricht und Erklärungen finden auf Deutsch sowie auf Russisch oder Ukrainisch statt. Das macht die Ausbildung zugänglicher – besonders für alle, die sich beim Deutschsprechen noch nicht ganz sicher fühlen.',
  	"version_training_dates_text" varchar DEFAULT 'Neun Wochenenden vor Ort im Yogastudio. Bitte beachten Sie: Kleine Änderungen sind eventuell noch möglich.',
  	"version_training_certificate_image_id" integer,
  	"version_pricing_hero_lead" varchar DEFAULT 'Das Beste, was Sie für sich tun können: Ihre Wirbelsäule rechtzeitig stärken. Investieren Sie in Ihre Gesundheit.',
  	"version_pricing_online_text" varchar DEFAULT 'Formular ausfüllen und absenden – wir melden uns bei Ihnen.',
  	"version_pricing_contract_text" varchar DEFAULT 'Ausdrucken, unterschreiben und im Studio abgeben.',
  	"version_pricing_terms" jsonb,
  	"version_contact_lead" varchar DEFAULT 'Am schnellsten erreichen Sie uns in der WhatsApp-Gruppe. Telefon und E-Mail sind natürlich genauso willkommen.',
  	"version__status" "enum__page_texts_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  ALTER TABLE "page_texts_home_teacher_bio" ADD CONSTRAINT "page_texts_home_teacher_bio_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_texts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "page_texts_home_seals" ADD CONSTRAINT "page_texts_home_seals_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "page_texts_home_seals" ADD CONSTRAINT "page_texts_home_seals_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_texts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "page_texts_about_story_paragraphs" ADD CONSTRAINT "page_texts_about_story_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_texts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "page_texts_about_story_facts" ADD CONSTRAINT "page_texts_about_story_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_texts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "page_texts_about_certificates" ADD CONSTRAINT "page_texts_about_certificates_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "page_texts_about_certificates" ADD CONSTRAINT "page_texts_about_certificates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_texts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "page_texts_accreditations" ADD CONSTRAINT "page_texts_accreditations_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "page_texts_accreditations" ADD CONSTRAINT "page_texts_accreditations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_texts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "page_texts" ADD CONSTRAINT "page_texts_training_certificate_image_id_media_id_fk" FOREIGN KEY ("training_certificate_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_page_texts_v_version_home_teacher_bio" ADD CONSTRAINT "_page_texts_v_version_home_teacher_bio_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_page_texts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_page_texts_v_version_home_seals" ADD CONSTRAINT "_page_texts_v_version_home_seals_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_page_texts_v_version_home_seals" ADD CONSTRAINT "_page_texts_v_version_home_seals_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_page_texts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_page_texts_v_version_about_story_paragraphs" ADD CONSTRAINT "_page_texts_v_version_about_story_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_page_texts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_page_texts_v_version_about_story_facts" ADD CONSTRAINT "_page_texts_v_version_about_story_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_page_texts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_page_texts_v_version_about_certificates" ADD CONSTRAINT "_page_texts_v_version_about_certificates_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_page_texts_v_version_about_certificates" ADD CONSTRAINT "_page_texts_v_version_about_certificates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_page_texts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_page_texts_accreditations_v" ADD CONSTRAINT "_page_texts_accreditations_v_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_page_texts_accreditations_v" ADD CONSTRAINT "_page_texts_accreditations_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_page_texts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_page_texts_v" ADD CONSTRAINT "_page_texts_v_version_training_certificate_image_id_media_id_fk" FOREIGN KEY ("version_training_certificate_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "page_texts_home_teacher_bio_order_idx" ON "page_texts_home_teacher_bio" USING btree ("_order");
  CREATE INDEX "page_texts_home_teacher_bio_parent_id_idx" ON "page_texts_home_teacher_bio" USING btree ("_parent_id");
  CREATE INDEX "page_texts_home_seals_order_idx" ON "page_texts_home_seals" USING btree ("_order");
  CREATE INDEX "page_texts_home_seals_parent_id_idx" ON "page_texts_home_seals" USING btree ("_parent_id");
  CREATE INDEX "page_texts_home_seals_image_idx" ON "page_texts_home_seals" USING btree ("image_id");
  CREATE INDEX "page_texts_about_story_paragraphs_order_idx" ON "page_texts_about_story_paragraphs" USING btree ("_order");
  CREATE INDEX "page_texts_about_story_paragraphs_parent_id_idx" ON "page_texts_about_story_paragraphs" USING btree ("_parent_id");
  CREATE INDEX "page_texts_about_story_facts_order_idx" ON "page_texts_about_story_facts" USING btree ("_order");
  CREATE INDEX "page_texts_about_story_facts_parent_id_idx" ON "page_texts_about_story_facts" USING btree ("_parent_id");
  CREATE INDEX "page_texts_about_certificates_order_idx" ON "page_texts_about_certificates" USING btree ("_order");
  CREATE INDEX "page_texts_about_certificates_parent_id_idx" ON "page_texts_about_certificates" USING btree ("_parent_id");
  CREATE INDEX "page_texts_about_certificates_image_idx" ON "page_texts_about_certificates" USING btree ("image_id");
  CREATE INDEX "page_texts_accreditations_order_idx" ON "page_texts_accreditations" USING btree ("_order");
  CREATE INDEX "page_texts_accreditations_parent_id_idx" ON "page_texts_accreditations" USING btree ("_parent_id");
  CREATE INDEX "page_texts_accreditations_image_idx" ON "page_texts_accreditations" USING btree ("image_id");
  CREATE INDEX "page_texts_training_training_certificate_image_idx" ON "page_texts" USING btree ("training_certificate_image_id");
  CREATE INDEX "page_texts__status_idx" ON "page_texts" USING btree ("_status");
  CREATE INDEX "_page_texts_v_version_home_teacher_bio_order_idx" ON "_page_texts_v_version_home_teacher_bio" USING btree ("_order");
  CREATE INDEX "_page_texts_v_version_home_teacher_bio_parent_id_idx" ON "_page_texts_v_version_home_teacher_bio" USING btree ("_parent_id");
  CREATE INDEX "_page_texts_v_version_home_seals_order_idx" ON "_page_texts_v_version_home_seals" USING btree ("_order");
  CREATE INDEX "_page_texts_v_version_home_seals_parent_id_idx" ON "_page_texts_v_version_home_seals" USING btree ("_parent_id");
  CREATE INDEX "_page_texts_v_version_home_seals_image_idx" ON "_page_texts_v_version_home_seals" USING btree ("image_id");
  CREATE INDEX "_page_texts_v_version_about_story_paragraphs_order_idx" ON "_page_texts_v_version_about_story_paragraphs" USING btree ("_order");
  CREATE INDEX "_page_texts_v_version_about_story_paragraphs_parent_id_idx" ON "_page_texts_v_version_about_story_paragraphs" USING btree ("_parent_id");
  CREATE INDEX "_page_texts_v_version_about_story_facts_order_idx" ON "_page_texts_v_version_about_story_facts" USING btree ("_order");
  CREATE INDEX "_page_texts_v_version_about_story_facts_parent_id_idx" ON "_page_texts_v_version_about_story_facts" USING btree ("_parent_id");
  CREATE INDEX "_page_texts_v_version_about_certificates_order_idx" ON "_page_texts_v_version_about_certificates" USING btree ("_order");
  CREATE INDEX "_page_texts_v_version_about_certificates_parent_id_idx" ON "_page_texts_v_version_about_certificates" USING btree ("_parent_id");
  CREATE INDEX "_page_texts_v_version_about_certificates_image_idx" ON "_page_texts_v_version_about_certificates" USING btree ("image_id");
  CREATE INDEX "_page_texts_accreditations_v_order_idx" ON "_page_texts_accreditations_v" USING btree ("_order");
  CREATE INDEX "_page_texts_accreditations_v_parent_id_idx" ON "_page_texts_accreditations_v" USING btree ("_parent_id");
  CREATE INDEX "_page_texts_accreditations_v_image_idx" ON "_page_texts_accreditations_v" USING btree ("image_id");
  CREATE INDEX "_page_texts_v_version_training_version_training_certific_idx" ON "_page_texts_v" USING btree ("version_training_certificate_image_id");
  CREATE INDEX "_page_texts_v_version_version__status_idx" ON "_page_texts_v" USING btree ("version__status");
  CREATE INDEX "_page_texts_v_created_at_idx" ON "_page_texts_v" USING btree ("created_at");
  CREATE INDEX "_page_texts_v_updated_at_idx" ON "_page_texts_v" USING btree ("updated_at");
  CREATE INDEX "_page_texts_v_latest_idx" ON "_page_texts_v" USING btree ("latest");
  CREATE INDEX "_page_texts_v_autosave_idx" ON "_page_texts_v" USING btree ("autosave");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "page_texts_home_teacher_bio" CASCADE;
  DROP TABLE "page_texts_home_seals" CASCADE;
  DROP TABLE "page_texts_about_story_paragraphs" CASCADE;
  DROP TABLE "page_texts_about_story_facts" CASCADE;
  DROP TABLE "page_texts_about_certificates" CASCADE;
  DROP TABLE "page_texts_accreditations" CASCADE;
  DROP TABLE "page_texts" CASCADE;
  DROP TABLE "_page_texts_v_version_home_teacher_bio" CASCADE;
  DROP TABLE "_page_texts_v_version_home_seals" CASCADE;
  DROP TABLE "_page_texts_v_version_about_story_paragraphs" CASCADE;
  DROP TABLE "_page_texts_v_version_about_story_facts" CASCADE;
  DROP TABLE "_page_texts_v_version_about_certificates" CASCADE;
  DROP TABLE "_page_texts_accreditations_v" CASCADE;
  DROP TABLE "_page_texts_v" CASCADE;
  DROP TYPE "public"."enum_page_texts_status";
  DROP TYPE "public"."enum__page_texts_v_version_status";`)
}
