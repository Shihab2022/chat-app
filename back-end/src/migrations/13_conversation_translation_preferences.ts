import type { MigrationBuilder } from 'node-pg-migrate';

export function up(pgm: MigrationBuilder): void {
  pgm.sql(`
    ALTER TABLE conversation_preferences
      ADD COLUMN IF NOT EXISTS translation_enabled BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS translation_target_lang VARCHAR(20) NOT NULL DEFAULT 'auto'
  `);

  pgm.sql(`
    CREATE TABLE IF NOT EXISTS message_translations (
      id SERIAL PRIMARY KEY,
      message_id INTEGER NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
      target_lang VARCHAR(20) NOT NULL,
      source_lang VARCHAR(20) DEFAULT '',
      source_text_hash VARCHAR(64) NOT NULL,
      translated_text TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT message_translations_message_target_unique UNIQUE (message_id, target_lang)
    )
  `);

  pgm.sql(`
    CREATE INDEX IF NOT EXISTS idx_message_translations_message_id
      ON message_translations (message_id)
  `);
}

export function down(pgm: MigrationBuilder): void {
  pgm.sql('DROP INDEX IF EXISTS idx_message_translations_message_id');
  pgm.sql('DROP TABLE IF EXISTS message_translations');
  pgm.sql(`
    ALTER TABLE conversation_preferences
      DROP COLUMN IF EXISTS translation_target_lang,
      DROP COLUMN IF EXISTS translation_enabled
  `);
}
