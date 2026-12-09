import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "page_texts_about_travel_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer
  );
  
  CREATE TABLE "_page_texts_v_version_about_travel_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  ALTER TABLE "page_texts_about_travel_images" ADD CONSTRAINT "page_texts_about_travel_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "page_texts_about_travel_images" ADD CONSTRAINT "page_texts_about_travel_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_texts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_page_texts_v_version_about_travel_images" ADD CONSTRAINT "_page_texts_v_version_about_travel_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_page_texts_v_version_about_travel_images" ADD CONSTRAINT "_page_texts_v_version_about_travel_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_page_texts_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "page_texts_about_travel_images_order_idx" ON "page_texts_about_travel_images" USING btree ("_order");
  CREATE INDEX "page_texts_about_travel_images_parent_id_idx" ON "page_texts_about_travel_images" USING btree ("_parent_id");
  CREATE INDEX "page_texts_about_travel_images_image_idx" ON "page_texts_about_travel_images" USING btree ("image_id");
  CREATE INDEX "_page_texts_v_version_about_travel_images_order_idx" ON "_page_texts_v_version_about_travel_images" USING btree ("_order");
  CREATE INDEX "_page_texts_v_version_about_travel_images_parent_id_idx" ON "_page_texts_v_version_about_travel_images" USING btree ("_parent_id");
  CREATE INDEX "_page_texts_v_version_about_travel_images_image_idx" ON "_page_texts_v_version_about_travel_images" USING btree ("image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "page_texts_about_travel_images" CASCADE;
  DROP TABLE "_page_texts_v_version_about_travel_images" CASCADE;`)
}
