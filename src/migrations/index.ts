import * as migration_20261114_135648_initial from './20261114_135648_initial';
import * as migration_20261130_202255_editor_role from './20261130_202255_editor_role';
import * as migration_20261201_125555_page_texts from './20261201_125555_page_texts';
import * as migration_20261201_142138_feedback_site from './20261201_142138_feedback_site';
import * as migration_20261201_191303_content_round_1 from './20261201_191303_content_round_1';
import * as migration_20261202_153739_teacher_philosophy from './20261202_153739_teacher_philosophy';
import * as migration_20261209_140219_courses_times_image from './20261209_140219_courses_times_image';
import * as migration_20261209_144557_about_travel_images from './20261209_144557_about_travel_images';

export const migrations = [
  {
    up: migration_20261114_135648_initial.up,
    down: migration_20261114_135648_initial.down,
    name: '20261114_135648_initial',
  },
  {
    up: migration_20261130_202255_editor_role.up,
    down: migration_20261130_202255_editor_role.down,
    name: '20261130_202255_editor_role',
  },
  {
    up: migration_20261201_125555_page_texts.up,
    down: migration_20261201_125555_page_texts.down,
    name: '20261201_125555_page_texts',
  },
  {
    up: migration_20261201_142138_feedback_site.up,
    down: migration_20261201_142138_feedback_site.down,
    name: '20261201_142138_feedback_site',
  },
  {
    up: migration_20261201_191303_content_round_1.up,
    down: migration_20261201_191303_content_round_1.down,
    name: '20261201_191303_content_round_1',
  },
  {
    up: migration_20261202_153739_teacher_philosophy.up,
    down: migration_20261202_153739_teacher_philosophy.down,
    name: '20261202_153739_teacher_philosophy',
  },
  {
    up: migration_20261209_140219_courses_times_image.up,
    down: migration_20261209_140219_courses_times_image.down,
    name: '20261209_140219_courses_times_image',
  },
  {
    up: migration_20261209_144557_about_travel_images.up,
    down: migration_20261209_144557_about_travel_images.down,
    name: '20261209_144557_about_travel_images'
  },
];
