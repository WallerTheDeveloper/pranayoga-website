import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "page_texts_home_teacher_philosophy" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_page_texts_v_version_home_teacher_philosophy" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "page_texts_home_teacher_philosophy" ADD CONSTRAINT "page_texts_home_teacher_philosophy_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_texts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_page_texts_v_version_home_teacher_philosophy" ADD CONSTRAINT "_page_texts_v_version_home_teacher_philosophy_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_page_texts_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "page_texts_home_teacher_philosophy_order_idx" ON "page_texts_home_teacher_philosophy" USING btree ("_order");
  CREATE INDEX "page_texts_home_teacher_philosophy_parent_id_idx" ON "page_texts_home_teacher_philosophy" USING btree ("_parent_id");
  CREATE INDEX "_page_texts_v_version_home_teacher_philosophy_order_idx" ON "_page_texts_v_version_home_teacher_philosophy" USING btree ("_order");
  CREATE INDEX "_page_texts_v_version_home_teacher_philosophy_parent_id_idx" ON "_page_texts_v_version_home_teacher_philosophy" USING btree ("_parent_id");
  ALTER TABLE "page_texts" DROP COLUMN "home_teacher_experience";
  ALTER TABLE "_page_texts_v" DROP COLUMN "version_home_teacher_experience";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "page_texts_home_teacher_philosophy" CASCADE;
  DROP TABLE "_page_texts_v_version_home_teacher_philosophy" CASCADE;
  ALTER TABLE "page_texts" ADD COLUMN "home_teacher_experience" varchar DEFAULT 'Über 20 Jahre Praxiserfahrung.';
  ALTER TABLE "_page_texts_v" ADD COLUMN "version_home_teacher_experience" varchar DEFAULT 'Über 20 Jahre Praxiserfahrung.';`)
}
