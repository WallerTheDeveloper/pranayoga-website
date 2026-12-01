import * as migration_20261114_135648_initial from './20261114_135648_initial';
import * as migration_20261130_202255_editor_role from './20261130_202255_editor_role';
import * as migration_20261201_125555_page_texts from './20261201_125555_page_texts';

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
    name: '20261201_125555_page_texts'
  },
];
