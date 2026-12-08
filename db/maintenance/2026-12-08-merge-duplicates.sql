-- 8 Dec 2026: merge 4 duplicate records created by the first import (the same organisation imported from
-- both the six-pillar list and the older organization/event list, under slightly different names).
-- For each pair: sources, topics, aliases, facts, links and article mentions move to the main record;
-- the copy's name and slug become aliases of the main record (old URLs and API lookups still resolve);
-- then the copy is hidden (status = 'hidden', reversible). Backup taken first: backups/d1-premerge/.

-- glassia-da-nang-2 -> main ent_01M963YQQCKPGD8RKP6RQDDWDS
INSERT OR IGNORE INTO entity_sources (entity_id, source_id, quote) SELECT 'ent_01M963YQQCKPGD8RKP6RQDDWDS', source_id, quote FROM entity_sources WHERE entity_id = 'ent_01M963YQQDKHD9AHTDVRQQKCE8';
INSERT OR IGNORE INTO entity_topics (entity_id, topic_id) SELECT 'ent_01M963YQQCKPGD8RKP6RQDDWDS', topic_id FROM entity_topics WHERE entity_id = 'ent_01M963YQQDKHD9AHTDVRQQKCE8';
INSERT OR IGNORE INTO entity_aliases (entity_id, alias, kind) SELECT 'ent_01M963YQQCKPGD8RKP6RQDDWDS', alias, kind FROM entity_aliases WHERE entity_id = 'ent_01M963YQQDKHD9AHTDVRQQKCE8';
INSERT OR IGNORE INTO entity_aliases (entity_id, alias, kind) VALUES ('ent_01M963YQQCKPGD8RKP6RQDDWDS', 'Glassia', 'name'), ('ent_01M963YQQCKPGD8RKP6RQDDWDS', 'glassia-da-nang-2', 'slug');
UPDATE facts SET entity_id = 'ent_01M963YQQCKPGD8RKP6RQDDWDS' WHERE entity_id = 'ent_01M963YQQDKHD9AHTDVRQQKCE8';
UPDATE OR IGNORE links SET from_id = 'ent_01M963YQQCKPGD8RKP6RQDDWDS' WHERE from_id = 'ent_01M963YQQDKHD9AHTDVRQQKCE8' AND to_id <> 'ent_01M963YQQCKPGD8RKP6RQDDWDS';
UPDATE OR IGNORE links SET to_id = 'ent_01M963YQQCKPGD8RKP6RQDDWDS' WHERE to_id = 'ent_01M963YQQDKHD9AHTDVRQQKCE8' AND from_id <> 'ent_01M963YQQCKPGD8RKP6RQDDWDS';
INSERT OR IGNORE INTO article_entities (article_id, entity_id) SELECT article_id, 'ent_01M963YQQCKPGD8RKP6RQDDWDS' FROM article_entities WHERE entity_id = 'ent_01M963YQQDKHD9AHTDVRQQKCE8';
UPDATE entities SET website = coalesce(website, (SELECT website FROM entities WHERE id = 'ent_01M963YQQDKHD9AHTDVRQQKCE8')),
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = 'ent_01M963YQQCKPGD8RKP6RQDDWDS';
UPDATE entities SET status = 'hidden', updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = 'ent_01M963YQQDKHD9AHTDVRQQKCE8';

-- green-school-bali-2 -> main ent_01M963YQQC68PNGRZ5F64J4VZA
INSERT OR IGNORE INTO entity_sources (entity_id, source_id, quote) SELECT 'ent_01M963YQQC68PNGRZ5F64J4VZA', source_id, quote FROM entity_sources WHERE entity_id = 'ent_01M963YQQD32X3S89A1PWH9HNA';
INSERT OR IGNORE INTO entity_topics (entity_id, topic_id) SELECT 'ent_01M963YQQC68PNGRZ5F64J4VZA', topic_id FROM entity_topics WHERE entity_id = 'ent_01M963YQQD32X3S89A1PWH9HNA';
INSERT OR IGNORE INTO entity_aliases (entity_id, alias, kind) SELECT 'ent_01M963YQQC68PNGRZ5F64J4VZA', alias, kind FROM entity_aliases WHERE entity_id = 'ent_01M963YQQD32X3S89A1PWH9HNA';
INSERT OR IGNORE INTO entity_aliases (entity_id, alias, kind) VALUES ('ent_01M963YQQC68PNGRZ5F64J4VZA', 'Green School Bali', 'name'), ('ent_01M963YQQC68PNGRZ5F64J4VZA', 'green-school-bali-2', 'slug');
UPDATE facts SET entity_id = 'ent_01M963YQQC68PNGRZ5F64J4VZA' WHERE entity_id = 'ent_01M963YQQD32X3S89A1PWH9HNA';
UPDATE OR IGNORE links SET from_id = 'ent_01M963YQQC68PNGRZ5F64J4VZA' WHERE from_id = 'ent_01M963YQQD32X3S89A1PWH9HNA' AND to_id <> 'ent_01M963YQQC68PNGRZ5F64J4VZA';
UPDATE OR IGNORE links SET to_id = 'ent_01M963YQQC68PNGRZ5F64J4VZA' WHERE to_id = 'ent_01M963YQQD32X3S89A1PWH9HNA' AND from_id <> 'ent_01M963YQQC68PNGRZ5F64J4VZA';
INSERT OR IGNORE INTO article_entities (article_id, entity_id) SELECT article_id, 'ent_01M963YQQC68PNGRZ5F64J4VZA' FROM article_entities WHERE entity_id = 'ent_01M963YQQD32X3S89A1PWH9HNA';
UPDATE entities SET website = coalesce(website, (SELECT website FROM entities WHERE id = 'ent_01M963YQQD32X3S89A1PWH9HNA')),
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = 'ent_01M963YQQC68PNGRZ5F64J4VZA';
UPDATE entities SET status = 'hidden', updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = 'ent_01M963YQQD32X3S89A1PWH9HNA';

-- vietharvest-2 -> main ent_01M963YQQCJ982R0PYYZ21BD5A
INSERT OR IGNORE INTO entity_sources (entity_id, source_id, quote) SELECT 'ent_01M963YQQCJ982R0PYYZ21BD5A', source_id, quote FROM entity_sources WHERE entity_id = 'ent_01M963YQQDEKKVYA5H0YS6PZEA';
INSERT OR IGNORE INTO entity_topics (entity_id, topic_id) SELECT 'ent_01M963YQQCJ982R0PYYZ21BD5A', topic_id FROM entity_topics WHERE entity_id = 'ent_01M963YQQDEKKVYA5H0YS6PZEA';
INSERT OR IGNORE INTO entity_aliases (entity_id, alias, kind) SELECT 'ent_01M963YQQCJ982R0PYYZ21BD5A', alias, kind FROM entity_aliases WHERE entity_id = 'ent_01M963YQQDEKKVYA5H0YS6PZEA';
INSERT OR IGNORE INTO entity_aliases (entity_id, alias, kind) VALUES ('ent_01M963YQQCJ982R0PYYZ21BD5A', 'VietHarvest', 'name'), ('ent_01M963YQQCJ982R0PYYZ21BD5A', 'vietharvest-2', 'slug');
UPDATE facts SET entity_id = 'ent_01M963YQQCJ982R0PYYZ21BD5A' WHERE entity_id = 'ent_01M963YQQDEKKVYA5H0YS6PZEA';
UPDATE OR IGNORE links SET from_id = 'ent_01M963YQQCJ982R0PYYZ21BD5A' WHERE from_id = 'ent_01M963YQQDEKKVYA5H0YS6PZEA' AND to_id <> 'ent_01M963YQQCJ982R0PYYZ21BD5A';
UPDATE OR IGNORE links SET to_id = 'ent_01M963YQQCJ982R0PYYZ21BD5A' WHERE to_id = 'ent_01M963YQQDEKKVYA5H0YS6PZEA' AND from_id <> 'ent_01M963YQQCJ982R0PYYZ21BD5A';
INSERT OR IGNORE INTO article_entities (article_id, entity_id) SELECT article_id, 'ent_01M963YQQCJ982R0PYYZ21BD5A' FROM article_entities WHERE entity_id = 'ent_01M963YQQDEKKVYA5H0YS6PZEA';
UPDATE entities SET website = coalesce(website, (SELECT website FROM entities WHERE id = 'ent_01M963YQQDEKKVYA5H0YS6PZEA')),
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = 'ent_01M963YQQCJ982R0PYYZ21BD5A';
UPDATE entities SET status = 'hidden', updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = 'ent_01M963YQQDEKKVYA5H0YS6PZEA';

-- sustainability-expo-2026-bangkok-2 -> main ent_01M963YQQDXMW6JMXY1T7N01A3
INSERT OR IGNORE INTO entity_sources (entity_id, source_id, quote) SELECT 'ent_01M963YQQDXMW6JMXY1T7N01A3', source_id, quote FROM entity_sources WHERE entity_id = 'ent_01M963YQQFQ8JDBC6PV0JXCTSC';
INSERT OR IGNORE INTO entity_topics (entity_id, topic_id) SELECT 'ent_01M963YQQDXMW6JMXY1T7N01A3', topic_id FROM entity_topics WHERE entity_id = 'ent_01M963YQQFQ8JDBC6PV0JXCTSC';
INSERT OR IGNORE INTO entity_aliases (entity_id, alias, kind) SELECT 'ent_01M963YQQDXMW6JMXY1T7N01A3', alias, kind FROM entity_aliases WHERE entity_id = 'ent_01M963YQQFQ8JDBC6PV0JXCTSC';
INSERT OR IGNORE INTO entity_aliases (entity_id, alias, kind) VALUES ('ent_01M963YQQDXMW6JMXY1T7N01A3', 'Sustainability Expo 2026 (SX2026)', 'name'), ('ent_01M963YQQDXMW6JMXY1T7N01A3', 'sustainability-expo-2026-bangkok-2', 'slug');
UPDATE facts SET entity_id = 'ent_01M963YQQDXMW6JMXY1T7N01A3' WHERE entity_id = 'ent_01M963YQQFQ8JDBC6PV0JXCTSC';
UPDATE OR IGNORE links SET from_id = 'ent_01M963YQQDXMW6JMXY1T7N01A3' WHERE from_id = 'ent_01M963YQQFQ8JDBC6PV0JXCTSC' AND to_id <> 'ent_01M963YQQDXMW6JMXY1T7N01A3';
UPDATE OR IGNORE links SET to_id = 'ent_01M963YQQDXMW6JMXY1T7N01A3' WHERE to_id = 'ent_01M963YQQFQ8JDBC6PV0JXCTSC' AND from_id <> 'ent_01M963YQQDXMW6JMXY1T7N01A3';
INSERT OR IGNORE INTO article_entities (article_id, entity_id) SELECT article_id, 'ent_01M963YQQDXMW6JMXY1T7N01A3' FROM article_entities WHERE entity_id = 'ent_01M963YQQFQ8JDBC6PV0JXCTSC';
UPDATE entities SET website = coalesce(website, (SELECT website FROM entities WHERE id = 'ent_01M963YQQFQ8JDBC6PV0JXCTSC')),
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = 'ent_01M963YQQDXMW6JMXY1T7N01A3';
UPDATE entities SET status = 'hidden', updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = 'ent_01M963YQQFQ8JDBC6PV0JXCTSC';
