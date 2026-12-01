import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "page_texts" ALTER COLUMN "home_hero_lead" SET DEFAULT 'Yoga-Kurse für jedes Alter und jedes Erfahrungsslevel.';
  ALTER TABLE "page_texts" ALTER COLUMN "home_courses_intro" SET DEFAULT 'Der Kurs ist für alle geeignet – unabhängig von Alter, Beruf oder Erfahrungsslevel.';
  ALTER TABLE "page_texts" ALTER COLUMN "home_new_in_studio_heading_text" SET DEFAULT 'Bald startet ein neuer Gruppenkurs:';
  ALTER TABLE "page_texts" ALTER COLUMN "home_new_in_studio_heading_accent" DROP DEFAULT;
  ALTER TABLE "page_texts" ALTER COLUMN "home_teacher_quote" SET DEFAULT 'Wo die Lebensenergie frei durch den Körper fließt, befreit sich die Seele von ihrem Leid.';
  ALTER TABLE "page_texts" ALTER COLUMN "home_prana_text" SET DEFAULT 'Prana bedeutet Lebensenergie – die Kraft, die alles Lebendige durchströmt. Der Atem verbindet Körper und Psyche und lässt diese Energie frei fließen.';
  ALTER TABLE "page_texts" ALTER COLUMN "about_story_closing" SET DEFAULT 'Prana Yoga – wo Energien zusammenfließen.';
  ALTER TABLE "page_texts" ALTER COLUMN "about_philosophy_text" SET DEFAULT 'Wo die Lebensenergie frei durch den Körper fließt,';
  ALTER TABLE "page_texts" ALTER COLUMN "about_philosophy_accent" SET DEFAULT 'befreit sich die Seele von ihrem Leid.';
  ALTER TABLE "page_texts" ALTER COLUMN "training_hero_heading_text" SET DEFAULT '200-Stunden-Yogalehrer­ausbildung';
  ALTER TABLE "page_texts" ALTER COLUMN "training_hero_heading_accent" SET DEFAULT 'bei Prana Yoga';
  ALTER TABLE "page_texts" ALTER COLUMN "training_hero_lead" SET DEFAULT 'Unsere international anerkannte Yogalehrerausbildung im Prana Yoga Studio in Essen verbindet traditionelles Yogawissen mit modernen wissenschaftlichen Erkenntnissen und fundierter Unterrichtspraxis.';
  ALTER TABLE "page_texts" ALTER COLUMN "training_professional_tagline" SET DEFAULT 'Liebe, was du tust. Unterrichte mit Herz und gib deine Liebe durch Yoga weiter.';
  ALTER TABLE "page_texts" ALTER COLUMN "training_bilingual_text" SET DEFAULT 'Unterricht und Erklärungen finden auf Deutsch sowie auf Russisch oder Ukrainisch statt. Das macht die Ausbildung zugänglicher – besonders für alle, die sich in der deutschen Sprache noch nicht ganz sicher fühlen.';
  ALTER TABLE "page_texts" ALTER COLUMN "pricing_hero_lead" SET DEFAULT 'Investieren Sie heute in Ihre Gesundheit, um morgen mehr Lebensqualität zu genießen. Gesundheit ist kein Luxus, sondern eine bewusste Investition in sich selbst.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_home_hero_lead" SET DEFAULT 'Yoga-Kurse für jedes Alter und jedes Erfahrungsslevel.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_home_courses_intro" SET DEFAULT 'Der Kurs ist für alle geeignet – unabhängig von Alter, Beruf oder Erfahrungsslevel.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_home_new_in_studio_heading_text" SET DEFAULT 'Bald startet ein neuer Gruppenkurs:';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_home_new_in_studio_heading_accent" DROP DEFAULT;
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_home_teacher_quote" SET DEFAULT 'Wo die Lebensenergie frei durch den Körper fließt, befreit sich die Seele von ihrem Leid.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_home_prana_text" SET DEFAULT 'Prana bedeutet Lebensenergie – die Kraft, die alles Lebendige durchströmt. Der Atem verbindet Körper und Psyche und lässt diese Energie frei fließen.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_about_story_closing" SET DEFAULT 'Prana Yoga – wo Energien zusammenfließen.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_about_philosophy_text" SET DEFAULT 'Wo die Lebensenergie frei durch den Körper fließt,';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_about_philosophy_accent" SET DEFAULT 'befreit sich die Seele von ihrem Leid.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_training_hero_heading_text" SET DEFAULT '200-Stunden-Yogalehrer­ausbildung';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_training_hero_heading_accent" SET DEFAULT 'bei Prana Yoga';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_training_hero_lead" SET DEFAULT 'Unsere international anerkannte Yogalehrerausbildung im Prana Yoga Studio in Essen verbindet traditionelles Yogawissen mit modernen wissenschaftlichen Erkenntnissen und fundierter Unterrichtspraxis.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_training_professional_tagline" SET DEFAULT 'Liebe, was du tust. Unterrichte mit Herz und gib deine Liebe durch Yoga weiter.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_training_bilingual_text" SET DEFAULT 'Unterricht und Erklärungen finden auf Deutsch sowie auf Russisch oder Ukrainisch statt. Das macht die Ausbildung zugänglicher – besonders für alle, die sich in der deutschen Sprache noch nicht ganz sicher fühlen.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_pricing_hero_lead" SET DEFAULT 'Investieren Sie heute in Ihre Gesundheit, um morgen mehr Lebensqualität zu genießen. Gesundheit ist kein Luxus, sondern eine bewusste Investition in sich selbst.';
  ALTER TABLE "page_texts" ADD COLUMN "pricing_terms_image_id" integer;
  ALTER TABLE "_page_texts_v" ADD COLUMN "version_pricing_terms_image_id" integer;
  ALTER TABLE "page_texts" ADD CONSTRAINT "page_texts_pricing_terms_image_id_media_id_fk" FOREIGN KEY ("pricing_terms_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_page_texts_v" ADD CONSTRAINT "_page_texts_v_version_pricing_terms_image_id_media_id_fk" FOREIGN KEY ("version_pricing_terms_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "page_texts_pricing_pricing_terms_image_idx" ON "page_texts" USING btree ("pricing_terms_image_id");
  CREATE INDEX "_page_texts_v_version_pricing_version_pricing_terms_imag_idx" ON "_page_texts_v" USING btree ("version_pricing_terms_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "page_texts" DROP CONSTRAINT "page_texts_pricing_terms_image_id_media_id_fk";
  
  ALTER TABLE "_page_texts_v" DROP CONSTRAINT "_page_texts_v_version_pricing_terms_image_id_media_id_fk";
  
  DROP INDEX "page_texts_pricing_pricing_terms_image_idx";
  DROP INDEX "_page_texts_v_version_pricing_version_pricing_terms_imag_idx";
  ALTER TABLE "page_texts" ALTER COLUMN "home_hero_lead" SET DEFAULT 'Yoga-Kurse für jedes Alter und jede Fitness – bei Liudmyla Schiemann, mit über 20 Jahren Praxiserfahrung.';
  ALTER TABLE "page_texts" ALTER COLUMN "home_courses_intro" SET DEFAULT 'Ganz egal, wie alt Sie sind oder welchen Beruf Sie haben. Auch Ihre momentane Fitness spielt keine Rolle.';
  ALTER TABLE "page_texts" ALTER COLUMN "home_new_in_studio_heading_text" SET DEFAULT 'Zwei neue Kurse –';
  ALTER TABLE "page_texts" ALTER COLUMN "home_new_in_studio_heading_accent" SET DEFAULT 'mehr Kraft, mehr Balance.';
  ALTER TABLE "page_texts" ALTER COLUMN "home_teacher_quote" SET DEFAULT 'Yoga ist für mich mehr als körperliche Bewegung – es ist meine Lebensphilosophie.';
  ALTER TABLE "page_texts" ALTER COLUMN "home_prana_text" SET DEFAULT 'Prana bedeutet auf Sanskrit Lebensenergie – die Kraft, die das Fundament allen Lebens bildet: der Atem.';
  ALTER TABLE "page_texts" ALTER COLUMN "about_story_closing" DROP DEFAULT;
  ALTER TABLE "page_texts" ALTER COLUMN "about_philosophy_text" SET DEFAULT 'Ein besonderes Anliegen ist es für mich, Yoga so zu lehren, dass die Übungen für Menschen jeden Alters geeignet und unabhängig von der persönlichen Fitness machbar sind. Yoga ist für mich mehr als körperliche Bewegung –';
  ALTER TABLE "page_texts" ALTER COLUMN "about_philosophy_accent" SET DEFAULT 'es ist meine Lebensphilosophie.';
  ALTER TABLE "page_texts" ALTER COLUMN "training_hero_heading_text" SET DEFAULT '200 Stunden';
  ALTER TABLE "page_texts" ALTER COLUMN "training_hero_heading_accent" SET DEFAULT 'Yoga Teacher Training';
  ALTER TABLE "page_texts" ALTER COLUMN "training_hero_lead" SET DEFAULT 'Neun Monate, ein Wochenende pro Monat im Studio in Essen-Borbeck. Ob Sie schon Erfahrung mit Yoga haben oder ganz am Anfang stehen – Sie sind herzlich willkommen.';
  ALTER TABLE "page_texts" ALTER COLUMN "training_professional_tagline" DROP DEFAULT;
  ALTER TABLE "page_texts" ALTER COLUMN "training_bilingual_text" SET DEFAULT 'Unterricht und Erklärungen finden auf Deutsch sowie auf Russisch oder Ukrainisch statt. Das macht die Ausbildung zugänglicher – besonders für alle, die sich beim Deutschsprechen noch nicht ganz sicher fühlen.';
  ALTER TABLE "page_texts" ALTER COLUMN "pricing_hero_lead" SET DEFAULT 'Das Beste, was Sie für sich tun können: Ihre Wirbelsäule rechtzeitig stärken. Investieren Sie in Ihre Gesundheit.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_home_hero_lead" SET DEFAULT 'Yoga-Kurse für jedes Alter und jede Fitness – bei Liudmyla Schiemann, mit über 20 Jahren Praxiserfahrung.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_home_courses_intro" SET DEFAULT 'Ganz egal, wie alt Sie sind oder welchen Beruf Sie haben. Auch Ihre momentane Fitness spielt keine Rolle.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_home_new_in_studio_heading_text" SET DEFAULT 'Zwei neue Kurse –';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_home_new_in_studio_heading_accent" SET DEFAULT 'mehr Kraft, mehr Balance.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_home_teacher_quote" SET DEFAULT 'Yoga ist für mich mehr als körperliche Bewegung – es ist meine Lebensphilosophie.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_home_prana_text" SET DEFAULT 'Prana bedeutet auf Sanskrit Lebensenergie – die Kraft, die das Fundament allen Lebens bildet: der Atem.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_about_story_closing" DROP DEFAULT;
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_about_philosophy_text" SET DEFAULT 'Ein besonderes Anliegen ist es für mich, Yoga so zu lehren, dass die Übungen für Menschen jeden Alters geeignet und unabhängig von der persönlichen Fitness machbar sind. Yoga ist für mich mehr als körperliche Bewegung –';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_about_philosophy_accent" SET DEFAULT 'es ist meine Lebensphilosophie.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_training_hero_heading_text" SET DEFAULT '200 Stunden';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_training_hero_heading_accent" SET DEFAULT 'Yoga Teacher Training';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_training_hero_lead" SET DEFAULT 'Neun Monate, ein Wochenende pro Monat im Studio in Essen-Borbeck. Ob Sie schon Erfahrung mit Yoga haben oder ganz am Anfang stehen – Sie sind herzlich willkommen.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_training_professional_tagline" DROP DEFAULT;
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_training_bilingual_text" SET DEFAULT 'Unterricht und Erklärungen finden auf Deutsch sowie auf Russisch oder Ukrainisch statt. Das macht die Ausbildung zugänglicher – besonders für alle, die sich beim Deutschsprechen noch nicht ganz sicher fühlen.';
  ALTER TABLE "_page_texts_v" ALTER COLUMN "version_pricing_hero_lead" SET DEFAULT 'Das Beste, was Sie für sich tun können: Ihre Wirbelsäule rechtzeitig stärken. Investieren Sie in Ihre Gesundheit.';
  ALTER TABLE "page_texts" DROP COLUMN "pricing_terms_image_id";
  ALTER TABLE "_page_texts_v" DROP COLUMN "version_pricing_terms_image_id";`)
}
