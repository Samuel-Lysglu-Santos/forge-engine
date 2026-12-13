import { pgTable, uuid, text, jsonb, timestamp, integer, boolean, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// Campaigns - top-level game sessions
export const campaigns = pgTable("campaigns", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  description: text("description"),
  currentSceneId: text("current_scene_id"),
  completedEpisodes: text("completed_episodes").array().default([]).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  ownerId: uuid("owner_id").notNull(),
}, (table) => ({
  ownerIdx: index("campaigns_owner_idx").on(table.ownerId),
}));

// Scenes - individual maps/encounters within a campaign
export const scenes = pgTable("scenes", {
  id: uuid("id").primaryKey().defaultRandom(),
  campaignId: uuid("campaign_id").references(() => campaigns.id, { onDelete: "cascade" }).notNull(),
  sceneId: text("scene_id").notNull(), // references vttScenes id (biblioteca, trono, etc.)
  name: text("name").notNull(),
  tokens: jsonb("tokens").$type<unknown[]>().default([]).notNull(),
  walls: jsonb("walls").$type<unknown[]>().default([]).notNull(),
  visual: jsonb("visual").$type<{
    camera: { x: number; y: number; zoom: number };
    tilt3d: number;
    fogEnabled: boolean;
  }>().default({
    camera: { x: 40, y: 20, zoom: 1 },
    tilt3d: 0,
    fogEnabled: false,
  }).notNull(),
  isActive: boolean("is_active").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  campaignIdx: index("scenes_campaign_idx").on(table.campaignId),
  sceneIdIdx: index("scenes_scene_id_idx").on(table.sceneId),
}));

// Characters - persistent character data across campaigns
export const characters = pgTable("characters", {
  id: uuid("id").primaryKey().defaultRandom(),
  campaignId: uuid("campaign_id").references(() => campaigns.id, { onDelete: "cascade" }),
  characterId: text("character_id").notNull(), // references vttCharacters id (samuel, kaelen, etc.)
  name: text("name").notNull(),
  hp: integer("hp").notNull(),
  maxHp: integer("max_hp").notNull(),
  attributes: jsonb("attributes").$type<Record<string, { value: number; mod: number }>>().default({}).notNull(),
  abilities: jsonb("abilities").$type<unknown[]>().default([]).notNull(),
  inventory: jsonb("inventory").$type<unknown[]>().default([]).notNull(),
  position: jsonb("position").$type<{ gridX: number; gridY: number; rotation: number; layer: number }>(),
  side: text("side", { enum: ["hero", "enemy"] }).default("hero").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  campaignIdx: index("characters_campaign_idx").on(table.campaignId),
  characterIdIdx: index("characters_character_id_idx").on(table.characterId),
}));

// Campaign clues - discovered lore/secrets
export const clues = pgTable("clues", {
  id: uuid("id").primaryKey().defaultRandom(),
  campaignId: uuid("campaign_id").references(() => campaigns.id, { onDelete: "cascade" }).notNull(),
  sceneId: text("scene_id"),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category", { enum: ["lore", "secret", "weakness", "location", "npc"] }).default("lore").notNull(),
  discoveredAt: timestamp("discovered_at", { withTimezone: true }).defaultNow().notNull(),
  isRevealed: boolean("is_revealed").default(true).notNull(),
}, (table) => ({
  campaignIdx: index("clues_campaign_idx").on(table.campaignId),
}));

// Combat logs - turn history for replay/analysis
export const combatLogs = pgTable("combat_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  campaignId: uuid("campaign_id").references(() => campaigns.id, { onDelete: "cascade" }).notNull(),
  sceneId: text("scene_id").notNull(),
  round: integer("round").notNull(),
  turnIndex: integer("turn_index").notNull(),
  actorId: text("actor_id").notNull(),
  action: text("action").notNull(),
  result: jsonb("result").$type<{
    damage?: number;
    healing?: number;
    effects?: string[];
    diceRolls?: number[];
  }>().default({}).notNull(),
  timestamp: timestamp("timestamp", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  campaignIdx: index("combat_logs_campaign_idx").on(table.campaignId),
  sceneIdx: index("combat_logs_scene_idx").on(table.sceneId),
}));

// Saved table layouts
export const tableLayouts = pgTable("table_layouts", {
  id: uuid("id").primaryKey().defaultRandom(),
  campaignId: uuid("campaign_id").references(() => campaigns.id, { onDelete: "cascade" }).notNull(),
  sceneId: text("scene_id").notNull(),
  name: text("name").notNull(),
  snapshot: jsonb("snapshot").$type<unknown>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  campaignIdx: index("table_layouts_campaign_idx").on(table.campaignId),
}));

// Undo/Redo history
export const historyEntries = pgTable("history_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  campaignId: uuid("campaign_id").references(() => campaigns.id, { onDelete: "cascade" }).notNull(),
  label: text("label").notNull(),
  beforeSnapshot: jsonb("before_snapshot").$type<unknown>().notNull(),
  afterSnapshot: jsonb("after_snapshot").$type<unknown>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  campaignIdx: index("history_entries_campaign_idx").on(table.campaignId),
}));

// Relations
export const campaignsRelations = relations(campaigns, ({ many }) => ({
  scenes: many(scenes),
  characters: many(characters),
  clues: many(clues),
  combatLogs: many(combatLogs),
  tableLayouts: many(tableLayouts),
  historyEntries: many(historyEntries),
}));

export const scenesRelations = relations(scenes, ({ one, many }) => ({
  campaign: one(campaigns, { fields: [scenes.campaignId], references: [campaigns.id] }),
  characters: many(characters),
}));

export const charactersRelations = relations(characters, ({ one }) => ({
  campaign: one(campaigns, { fields: [characters.campaignId], references: [campaigns.id] }),
  scene: one(scenes, { fields: [characters.campaignId], references: [scenes.campaignId] }),
}));

export const cluesRelations = relations(clues, ({ one }) => ({
  campaign: one(campaigns, { fields: [clues.campaignId], references: [campaigns.id] }),
}));

export const combatLogsRelations = relations(combatLogs, ({ one }) => ({
  campaign: one(campaigns, { fields: [combatLogs.campaignId], references: [campaigns.id] }),
}));

export const tableLayoutsRelations = relations(tableLayouts, ({ one }) => ({
  campaign: one(campaigns, { fields: [tableLayouts.campaignId], references: [campaigns.id] }),
}));

export const historyEntriesRelations = relations(historyEntries, ({ one }) => ({
  campaign: one(campaigns, { fields: [historyEntries.campaignId], references: [campaigns.id] }),
}));

// Type exports
export type Campaign = typeof campaigns.$inferSelect;
export type NewCampaign = typeof campaigns.$inferInsert;
export type Scene = typeof scenes.$inferSelect;
export type NewScene = typeof scenes.$inferInsert;
export type Character = typeof characters.$inferSelect;
export type NewCharacter = typeof characters.$inferInsert;
export type Clue = typeof clues.$inferSelect;
export type NewClue = typeof clues.$inferInsert;
export type CombatLog = typeof combatLogs.$inferSelect;
export type NewCombatLog = typeof combatLogs.$inferInsert;
export type TableLayout = typeof tableLayouts.$inferSelect;
export type NewTableLayout = typeof tableLayouts.$inferInsert;
export type HistoryEntry = typeof historyEntries.$inferSelect;
export type NewHistoryEntry = typeof historyEntries.$inferInsert;
