import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "page_texts" ADD COLUMN "courses_times_image_id" integer;
  ALTER TABLE "_page_texts_v" ADD COLUMN "version_courses_times_image_id" integer;
  ALTER TABLE "page_texts" ADD CONSTRAINT "page_texts_courses_times_image_id_media_id_fk" FOREIGN KEY ("courses_times_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_page_texts_v" ADD CONSTRAINT "_page_texts_v_version_courses_times_image_id_media_id_fk" FOREIGN KEY ("version_courses_times_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "page_texts_courses_courses_times_image_idx" ON "page_texts" USING btree ("courses_times_image_id");
  CREATE INDEX "_page_texts_v_version_courses_version_courses_times_imag_idx" ON "_page_texts_v" USING btree ("version_courses_times_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "page_texts" DROP CONSTRAINT "page_texts_courses_times_image_id_media_id_fk";
  
  ALTER TABLE "_page_texts_v" DROP CONSTRAINT "_page_texts_v_version_courses_times_image_id_media_id_fk";
  
  DROP INDEX "page_texts_courses_courses_times_image_idx";
  DROP INDEX "_page_texts_v_version_courses_version_courses_times_imag_idx";
  ALTER TABLE "page_texts" DROP COLUMN "courses_times_image_id";
  ALTER TABLE "_page_texts_v" DROP COLUMN "version_courses_times_image_id";`)
}
