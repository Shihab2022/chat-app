import type { MigrationBuilder } from 'node-pg-migrate';

export function up(pgm: MigrationBuilder): void {
  pgm.sql(`
    INSERT INTO users (
      name,
      email,
      password,
      status,
      role,
      bio,
      username,
      is_account_verified
    )
    VALUES (
      'Chatty AI',
      'ai@chatty.bot',
      '$2b$10$aiBotAccountLockedPasswordHash0000000000000000000000',
      'ACTIVE',
      'ai_bot',
      'Built-in Gemini AI Assistant · Ask questions, draft messages, or mention @ai in group chats.',
      'ai',
      TRUE
    )
    ON CONFLICT (email) DO NOTHING
  `);
}

export function down(pgm: MigrationBuilder): void {
  pgm.sql(`DELETE FROM users WHERE email = 'ai@chatty.bot' AND role = 'ai_bot'`);
}
