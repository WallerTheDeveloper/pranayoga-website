import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Phase 7 (client feedback, round 1). Generated in two passes and merged by hand, because
 * drizzle-kit asks interactively whether a dropped table or column was renamed:
 * 1. removals: the teacher-training weekends and the WhatsApp group link go; the home
 *    announcement, the curriculum image and the two form flags are added;
 * 2. additions: the course "Weitere Infos" section and the EasyWeek link;
 * 3. defaults: the reworded page texts (EasyWeek, the new home heading, the medical note).
 * The JSON snapshot next to this file is the state after all three.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "teacher_training_weekends" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_teacher_training_v_version_weekends" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "teacher_training_weekends" CASCADE;
  DROP TABLE "_teacher_training_v_version_weekends" CASCADE;
  ALTER TABLE "courses" ADD COLUMN "home_announcement_show" boolean DEFAULT false;
  ALTER TABLE "courses" ADD COLUMN "home_announcement_text" varchar;
  ALTER TABLE "_courses_v" ADD COLUMN "version_home_announcement_show" boolean DEFAULT false;
  ALTER TABLE "_courses_v" ADD COLUMN "version_home_announcement_text" varchar;
  ALTER TABLE "teacher_training" ADD COLUMN "curriculum_image_id" integer;
  ALTER TABLE "_teacher_training_v" ADD COLUMN "version_curriculum_image_id" integer;
  ALTER TABLE "technical_settings" ADD COLUMN "feature_flags_signup_form" boolean DEFAULT false;
  ALTER TABLE "technical_settings" ADD COLUMN "feature_flags_contact_form" boolean DEFAULT false;
  ALTER TABLE "_technical_settings_v" ADD COLUMN "version_feature_flags_signup_form" boolean DEFAULT false;
  ALTER TABLE "_technical_settings_v" ADD COLUMN "version_feature_flags_contact_form" boolean DEFAULT false;
  ALTER TABLE "teacher_training" ADD CONSTRAINT "teacher_training_curriculum_image_id_media_id_fk" FOREIGN KEY ("curriculum_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_teacher_training_v" ADD CONSTRAINT "_teacher_training_v_version_curriculum_image_id_media_id_fk" FOREIGN KEY ("version_curriculum_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "teacher_training_curriculum_image_idx" ON "teacher_training" USING btree ("curriculum_image_id");
  CREATE INDEX "_teacher_training_v_version_version_curriculum_image_idx" ON "_teacher_training_v" USING btree ("version_curriculum_image_id");
  ALTER TABLE "business_settings" DROP COLUMN "whats_app_group_url";
  ALTER TABLE "_business_settings_v" DROP COLUMN "version_whats_app_group_url";`)
  await db.execute(sql`
   CREATE TABLE "courses_more_info_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_courses_v_version_more_info_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "courses" ADD COLUMN "more_info_heading" varchar;
  ALTER TABLE "_courses_v" ADD COLUMN "version_more_info_heading" varchar;
  ALTER TABLE "business_settings" ADD COLUMN "booking_easy_week_url" varchar;
  ALTER TABLE "_business_settings_v" ADD COLUMN "version_booking_easy_week_url" varchar;
  ALTER TABLE "courses_more_info_paragraphs" ADD CONSTRAINT "courses_more_info_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_version_more_info_paragraphs" ADD CONSTRAINT "_courses_v_version_more_info_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "courses_more_info_paragraphs_order_idx" ON "courses_more_info_paragraphs" USING btree ("_order");
  CREATE INDEX "courses_more_info_paragraphs_parent_id_idx" ON "courses_more_info_paragraphs" USING btree ("_parent_id");
  CREATE INDEX "_courses_v_version_more_info_paragraphs_order_idx" ON "_courses_v_version_more_info_paragraphs" USING btree ("_order");
  CREATE INDEX "_courses_v_version_more_info_paragraphs_parent_id_idx" ON "_courses_v_version_more_info_paragraphs" USING btree ("_parent_id");`)
  await db.execute(sql`
   ALTER TABLE "page_texts" ALTER COLUMN "home_hero_heading_text" SET DEFAULT 'Ein gesunder Geist in einem gesunden Körper und wo das alles zusammenpasst,';
  ALTER TABLE "page_texts" ALTER COLUMN "home_hero_heading_accent" SET DEFAULT 'wohnt auch die Seele gern.';
  ALTER TABLE "page_texts" ALTER COLUMN "courses_times_text" SET DEFAULT 'Aktuelle Termine und verfügbare Plätze finden Sie in unserem Online-Buchungssystem EasyWeek. Gerne können Sie uns auch per WhatsApp kontaktieren.';
  ALTER TABLE "page_texts" ALTER COLUMN "course_pages_booking_hint" SET DEFAULT 'Aktuelle Termine und verfügbare Plätze finden Sie in unserem Online-Buchungssystem EasyWeek. Gerne können Sie uns auch per WhatsApp kontaktieren.';
  ALTER TABLE "page_texts" ALTER COLUMN "course_pages_trial_hint" SET DEFAULT 'Aktuelle Termine und verfügbare Plätze finden Sie in unserem Online-Buchungssystem EasyWeek. Gerne können Sie uns auch per WhatsApp kontaktieren.';
  ALTER TABLE "page_texts" ALTER COLUMN "course_pages_medical_note" SET DEFAULT 'Bei gesundheitlichen Bedenken halten Sie bitte vorab ärztliche Rücksprache.';
  ALTER TABLE "page_texts" ALTER COLUMN "pricing_online_text" SET DEFAULT 'Kurs auswählen und Ihren Platz direkt online bei EasyWeek buchen.';
  ALTER TABLE "page_texts" ALTER COLUMN "contact_lead" SET DEFAULT 'Am schnellsten erreichst du uns über WhatsApp. Telefon und E-Mail sind genauso willkommen.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_home_hero_heading_text" SET DEFAULT 'Ein gesunder Geist in einem gesunden Körper und wo das alles zusammenpasst,';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_home_hero_heading_accent" SET DEFAULT 'wohnt auch die Seele gern.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_courses_times_text" SET DEFAULT 'Aktuelle Termine und verfügbare Plätze finden Sie in unserem Online-Buchungssystem EasyWeek. Gerne können Sie uns auch per WhatsApp kontaktieren.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_course_pages_booking_hint" SET DEFAULT 'Aktuelle Termine und verfügbare Plätze finden Sie in unserem Online-Buchungssystem EasyWeek. Gerne können Sie uns auch per WhatsApp kontaktieren.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_course_pages_trial_hint" SET DEFAULT 'Aktuelle Termine und verfügbare Plätze finden Sie in unserem Online-Buchungssystem EasyWeek. Gerne können Sie uns auch per WhatsApp kontaktieren.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_course_pages_medical_note" SET DEFAULT 'Bei gesundheitlichen Bedenken halten Sie bitte vorab ärztliche Rücksprache.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_pricing_online_text" SET DEFAULT 'Kurs auswählen und Ihren Platz direkt online bei EasyWeek buchen.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_contact_lead" SET DEFAULT 'Am schnellsten erreichst du uns über WhatsApp. Telefon und E-Mail sind genauso willkommen.';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "page_texts" ALTER COLUMN "home_hero_heading_text" SET DEFAULT 'Ein gesunder Geist in einem';
  ALTER TABLE "page_texts" ALTER COLUMN "home_hero_heading_accent" SET DEFAULT 'gesunden Körper.';
  ALTER TABLE "page_texts" ALTER COLUMN "courses_times_text" SET DEFAULT 'Die aktuellen Kurszeiten und Änderungen erfahren Sie in unserer WhatsApp-Gruppe.';
  ALTER TABLE "page_texts" ALTER COLUMN "course_pages_booking_hint" SET DEFAULT 'Aktuelle Kurszeiten und freie Plätze erfahren Sie in unserer WhatsApp-Gruppe.';
  ALTER TABLE "page_texts" ALTER COLUMN "course_pages_trial_hint" SET DEFAULT 'Aktuelle Änderungen und freie Plätze erfahren Sie in unserer WhatsApp-Gruppe.';
  ALTER TABLE "page_texts" ALTER COLUMN "course_pages_medical_note" SET DEFAULT 'Bei medizinischen Bedenken befragen Sie bitte vorab Ihren Arzt.';
  ALTER TABLE "page_texts" ALTER COLUMN "pricing_online_text" SET DEFAULT 'Formular ausfüllen und absenden – wir melden uns bei Ihnen.';
  ALTER TABLE "page_texts" ALTER COLUMN "contact_lead" SET DEFAULT 'Am schnellsten erreichen Sie uns in der WhatsApp-Gruppe. Telefon und E-Mail sind natürlich genauso willkommen.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_home_hero_heading_text" SET DEFAULT 'Ein gesunder Geist in einem';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_home_hero_heading_accent" SET DEFAULT 'gesunden Körper.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_courses_times_text" SET DEFAULT 'Die aktuellen Kurszeiten und Änderungen erfahren Sie in unserer WhatsApp-Gruppe.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_course_pages_booking_hint" SET DEFAULT 'Aktuelle Kurszeiten und freie Plätze erfahren Sie in unserer WhatsApp-Gruppe.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_course_pages_trial_hint" SET DEFAULT 'Aktuelle Änderungen und freie Plätze erfahren Sie in unserer WhatsApp-Gruppe.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_course_pages_medical_note" SET DEFAULT 'Bei medizinischen Bedenken befragen Sie bitte vorab Ihren Arzt.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_pricing_online_text" SET DEFAULT 'Formular ausfüllen und absenden – wir melden uns bei Ihnen.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_contact_lead" SET DEFAULT 'Am schnellsten erreichen Sie uns in der WhatsApp-Gruppe. Telefon und E-Mail sind natürlich genauso willkommen.';`)
  await db.execute(sql`
   DROP TABLE "courses_more_info_paragraphs" CASCADE;
  DROP TABLE "_courses_v_version_more_info_paragraphs" CASCADE;
  ALTER TABLE "courses" DROP COLUMN "more_info_heading";
  ALTER TABLE "_courses_v" DROP COLUMN "version_more_info_heading";
  ALTER TABLE "business_settings" DROP COLUMN "booking_easy_week_url";
  ALTER TABLE "_business_settings_v" DROP COLUMN "version_booking_easy_week_url";`)
  await db.execute(sql`
   CREATE TABLE "teacher_training_weekends" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"from" timestamp(3) with time zone,
  	"to" timestamp(3) with time zone
  );
  
  CREATE TABLE "_teacher_training_v_version_weekends" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"from" timestamp(3) with time zone,
  	"to" timestamp(3) with time zone,
  	"_uuid" varchar
  );
  
  ALTER TABLE "teacher_training" DROP CONSTRAINT "teacher_training_curriculum_image_id_media_id_fk";
  
  ALTER TABLE "_teacher_training_v" DROP CONSTRAINT "_teacher_training_v_version_curriculum_image_id_media_id_fk";
  
  DROP INDEX "teacher_training_curriculum_image_idx";
  DROP INDEX "_teacher_training_v_version_version_curriculum_image_idx";
  ALTER TABLE "business_settings" ADD COLUMN "whats_app_group_url" varchar;
  ALTER TABLE "_business_settings_v" ADD COLUMN "version_whats_app_group_url" varchar;
  ALTER TABLE "teacher_training_weekends" ADD CONSTRAINT "teacher_training_weekends_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."teacher_training"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_teacher_training_v_version_weekends" ADD CONSTRAINT "_teacher_training_v_version_weekends_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_teacher_training_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "teacher_training_weekends_order_idx" ON "teacher_training_weekends" USING btree ("_order");
  CREATE INDEX "teacher_training_weekends_parent_id_idx" ON "teacher_training_weekends" USING btree ("_parent_id");
  CREATE INDEX "_teacher_training_v_version_weekends_order_idx" ON "_teacher_training_v_version_weekends" USING btree ("_order");
  CREATE INDEX "_teacher_training_v_version_weekends_parent_id_idx" ON "_teacher_training_v_version_weekends" USING btree ("_parent_id");
  ALTER TABLE "courses" DROP COLUMN "home_announcement_show";
  ALTER TABLE "courses" DROP COLUMN "home_announcement_text";
  ALTER TABLE "_courses_v" DROP COLUMN "version_home_announcement_show";
  ALTER TABLE "_courses_v" DROP COLUMN "version_home_announcement_text";
  ALTER TABLE "teacher_training" DROP COLUMN "curriculum_image_id";
  ALTER TABLE "_teacher_training_v" DROP COLUMN "version_curriculum_image_id";
  ALTER TABLE "technical_settings" DROP COLUMN "feature_flags_signup_form";
  ALTER TABLE "technical_settings" DROP COLUMN "feature_flags_contact_form";
  ALTER TABLE "_technical_settings_v" DROP COLUMN "version_feature_flags_signup_form";
  ALTER TABLE "_technical_settings_v" DROP COLUMN "version_feature_flags_contact_form";`)
}
