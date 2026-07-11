/**
 * Pausepoint local storage layer (SRS §6, FR-12).
 *
 * Defines a platform-agnostic `StoragePort` interface so core logic is testable
 * in Node/Jest (via InMemoryStorage) and reusable on iOS (NFR-6). The on-device
 * implementation uses SQLite; SqliteStorage lazy-requires the native driver so
 * importing this module never pulls a native dep into the test environment.
 *
 * All data stays on-device — no network calls (NFR-4, §4.4).
 */

import {
  WatchedApp,
  PauseEvent,
  Settings,
  COUNTDOWN_MIN,
  COUNTDOWN_MAX,
} from '../types';
import {DEFAULT_SETTINGS} from '../settings';

export interface StoragePort {
  init(): Promise<void>;

  getWatchedApps(): Promise<WatchedApp[]>;
  getWatchedApp(appId: string): Promise<WatchedApp | null>;
  upsertWatchedApp(app: WatchedApp): Promise<void>;
  removeWatchedApp(appId: string): Promise<void>;

  insertPauseEvent(event: PauseEvent): Promise<void>;
  getPauseEvents(fromTs?: number, toTs?: number): Promise<PauseEvent[]>;

  getSettings(): Promise<Settings>;
  saveSettings(settings: Settings): Promise<void>;

  /** Export all local data as a JSON string (FR-16). */
  exportData(): Promise<string>;
  /** Delete all local data (FR-16). */
  resetAll(): Promise<void>;
}

function clampCountdown(n: number): number {
  if (Number.isNaN(n)) return COUNTDOWN_MIN;
  return Math.min(COUNTDOWN_MAX, Math.max(COUNTDOWN_MIN, Math.round(n)));
}

/** In-memory implementation — used in tests and as a fallback. */
export class InMemoryStorage implements StoragePort {
  private watched = new Map<string, WatchedApp>();
  private events: PauseEvent[] = [];
  private settings: Settings = {...DEFAULT_SETTINGS};
  private nextId = 1;

  async init(): Promise<void> {
    /* no-op */
  }

  async getWatchedApps(): Promise<WatchedApp[]> {
    return [...this.watched.values()];
  }

  async getWatchedApp(appId: string): Promise<WatchedApp | null> {
    return this.watched.get(appId) ?? null;
  }

  async upsertWatchedApp(app: WatchedApp): Promise<void> {
    this.watched.set(app.appId, {
      ...app,
      countdownSeconds: clampCountdown(app.countdownSeconds),
    });
  }

  async removeWatchedApp(appId: string): Promise<void> {
    this.watched.delete(appId);
  }

  async insertPauseEvent(event: PauseEvent): Promise<void> {
    this.events.push({...event, id: this.nextId++});
  }

  async getPauseEvents(fromTs?: number, toTs?: number): Promise<PauseEvent[]> {
    return this.events.filter(
      e => (fromTs === undefined || e.timestamp >= fromTs) &&
        (toTs === undefined || e.timestamp <= toTs),
    );
  }

  async getSettings(): Promise<Settings> {
    return {...this.settings};
  }

  async saveSettings(settings: Settings): Promise<void> {
    this.settings = {
      ...settings,
      defaultCountdownSeconds: clampCountdown(settings.defaultCountdownSeconds),
    };
  }

  async exportData(): Promise<string> {
    return JSON.stringify(
      {
        watchedApps: [...this.watched.values()],
        pauseEvents: this.events,
        settings: this.settings,
      },
      null,
      2,
    );
  }

  async resetAll(): Promise<void> {
    this.watched.clear();
    this.events = [];
    this.settings = {...DEFAULT_SETTINGS};
    this.nextId = 1;
  }
}

/**
 * SQLite implementation for on-device persistence.
 * Uses `react-native-quick-sqlite` (add to package.json). The driver is
 * required lazily so this module is safe to import under Jest.
 *
 * NOTE: requires a native build; cannot be executed in the test environment.
 * Validated by type-checking and by the InMemoryStorage tests for behaviour.
 */
export class SqliteStorage implements StoragePort {
  private db: any;

  constructor(private dbName = 'pausepoint.db') {}

  async init(): Promise<void> {
    const {open} = require('react-native-quick-sqlite');
    this.db = open({name: this.dbName});
    this.db.execute(
      `CREATE TABLE IF NOT EXISTS watched_apps (
         app_id TEXT PRIMARY KEY,
         display_name TEXT NOT NULL,
         daily_limit INTEGER,
         countdown_seconds INTEGER NOT NULL,
         added_at INTEGER NOT NULL,
         icon_uri TEXT
       );`,
    );
    this.db.execute(
      `CREATE TABLE IF NOT EXISTS pause_events (
         id INTEGER PRIMARY KEY AUTOINCREMENT,
         app_id TEXT NOT NULL,
         timestamp INTEGER NOT NULL,
         countdown_used INTEGER NOT NULL,
         answer_reason TEXT,
         answer_text TEXT,
         outcome TEXT NOT NULL
       );`,
    );
    this.db.execute(
      `CREATE TABLE IF NOT EXISTS settings (
         key TEXT PRIMARY KEY,
         value TEXT NOT NULL
       );`,
    );
    await this.ensureSettingsRow();
  }

  private async ensureSettingsRow(): Promise<void> {
    const row = this.db.execute('SELECT value FROM settings WHERE key = ?', ['global']);
    if (!row.rows?.length) {
      this.db.execute('INSERT INTO settings (key, value) VALUES (?, ?)', [
        'global',
        JSON.stringify(DEFAULT_SETTINGS),
      ]);
    }
  }

  async getWatchedApps(): Promise<WatchedApp[]> {
    const r = this.db.execute('SELECT * FROM watched_apps');
    return (r.rows?._array ?? []).map(rowToWatchedApp);
  }

  async getWatchedApp(appId: string): Promise<WatchedApp | null> {
    const r = this.db.execute('SELECT * FROM watched_apps WHERE app_id = ?', [appId]);
    const row = r.rows?.item?.(0);
    return row ? rowToWatchedApp(row) : null;
  }

  async upsertWatchedApp(app: WatchedApp): Promise<void> {
    this.db.execute(
      `INSERT INTO watched_apps (app_id, display_name, daily_limit, countdown_seconds, added_at, icon_uri)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(app_id) DO UPDATE SET
         display_name=excluded.display_name,
         daily_limit=excluded.daily_limit,
         countdown_seconds=excluded.countdown_seconds,
         icon_uri=excluded.icon_uri`,
      [
        app.appId,
        app.displayName,
        app.dailyLimit,
        clampCountdown(app.countdownSeconds),
        app.addedAt,
        app.iconUri ?? null,
      ],
    );
  }

  async removeWatchedApp(appId: string): Promise<void> {
    this.db.execute('DELETE FROM watched_apps WHERE app_id = ?', [appId]);
  }

  async insertPauseEvent(event: PauseEvent): Promise<void> {
    this.db.execute(
      `INSERT INTO pause_events (app_id, timestamp, countdown_used, answer_reason, answer_text, outcome)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        event.appId,
        event.timestamp,
        event.countdownUsed,
        event.answerReason ?? null,
        event.answerText ?? null,
        event.outcome,
      ],
    );
  }

  async getPauseEvents(fromTs?: number, toTs?: number): Promise<PauseEvent[]> {
    let sql = 'SELECT * FROM pause_events';
    const args: unknown[] = [];
    if (fromTs !== undefined && toTs !== undefined) {
      sql += ' WHERE timestamp >= ? AND timestamp <= ?';
      args.push(fromTs, toTs);
    } else if (fromTs !== undefined) {
      sql += ' WHERE timestamp >= ?';
      args.push(fromTs);
    } else if (toTs !== undefined) {
      sql += ' WHERE timestamp <= ?';
      args.push(toTs);
    }
    sql += ' ORDER BY timestamp ASC';
    const r = this.db.execute(sql, args);
    return (r.rows?._array ?? []).map(rowToPauseEvent);
  }

  async getSettings(): Promise<Settings> {
    const r = this.db.execute('SELECT value FROM settings WHERE key = ?', ['global']);
    const row = r.rows?.item?.(0);
    if (!row) return {...DEFAULT_SETTINGS};
    return {defaultCountdownSeconds: 0, escalationMultiplier: 0, escalationCapSeconds: 0, promptQuestion: '', promptChips: [], showFreeText: true, ...JSON.parse(row.value)};
  }

  async saveSettings(settings: Settings): Promise<void> {
    this.db.execute('UPDATE settings SET value = ? WHERE key = ?', [
      JSON.stringify({...settings, defaultCountdownSeconds: clampCountdown(settings.defaultCountdownSeconds)}),
      'global',
    ]);
  }

  async exportData(): Promise<string> {
    const watched = await this.getWatchedApps();
    const events = await this.getPauseEvents();
    const settings = await this.getSettings();
    return JSON.stringify({watchedApps: watched, pauseEvents: events, settings}, null, 2);
  }

  async resetAll(): Promise<void> {
    this.db.execute('DELETE FROM watched_apps');
    this.db.execute('DELETE FROM pause_events');
    this.db.execute('UPDATE settings SET value = ? WHERE key = ?', [
      JSON.stringify(DEFAULT_SETTINGS),
      'global',
    ]);
  }
}

function rowToWatchedApp(row: any): WatchedApp {
  return {
    appId: row.app_id,
    displayName: row.display_name,
    dailyLimit: row.daily_limit,
    countdownSeconds: row.countdown_seconds,
    addedAt: row.added_at,
    iconUri: row.icon_uri ?? undefined,
  };
}

function rowToPauseEvent(row: any): PauseEvent {
  return {
    id: row.id,
    appId: row.app_id,
    timestamp: row.timestamp,
    countdownUsed: row.countdown_used,
    answerReason: row.answer_reason ?? null,
    answerText: row.answer_text ?? null,
    outcome: row.outcome,
  };
}
