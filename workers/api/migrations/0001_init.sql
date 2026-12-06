-- Openature database (Cloudflare D1 / SQLite).
--
-- Every row has a stable, prefixed, time-sortable ID: <prefix>_<ULID>, for example
-- ent_01JF3Z8Q6V0K9W2M7H4N5P1R2S. The prefix tells you the table at a glance:
--   ent_ entity   lnk_ link    src_ source   fct_ fact     top_ topic   reg_ region
--   art_ article  run_ run     cnd_ candidate sub_ submission
-- IDs never change. Slugs are for URLs and may change (old slugs go to entity_aliases).
--
-- The graph: everything (business, person, place, community, experience, knowledge)
-- is a row in `entities`; every correlation between two of them is a row in `links`.

PRAGMA foreign_keys = ON;

-- Taxonomies -------------------------------------------------------------------

CREATE TABLE regions (
  id          TEXT PRIMARY KEY,                 -- reg_
  slug        TEXT NOT NULL UNIQUE,             -- 'thailand', 'chiang-mai'
  name        TEXT NOT NULL,
  kind        TEXT NOT NULL CHECK (kind IN ('continent','country','province','city','area')),
  parent_id   TEXT REFERENCES regions(id),
  iso_code    TEXT,                             -- 'TH' for countries
  lat REAL, lng REAL
);

CREATE TABLE topics (
  id          TEXT PRIMARY KEY,                 -- top_
  slug        TEXT NOT NULL UNIQUE,             -- 'circular-economy'
  name        TEXT NOT NULL,
  parent_id   TEXT REFERENCES topics(id),
  description TEXT
);

-- Entities: the nodes of the graph ------------------------------------------------

CREATE TABLE entities (
  id            TEXT PRIMARY KEY,               -- ent_
  slug          TEXT NOT NULL UNIQUE,
  pillar        TEXT NOT NULL CHECK (pillar IN ('businesses','people','places','communities','experiences','knowledge')),
  subtype       TEXT,                           -- 'Circular Materials Supplier', 'NGO', 'Event', 'Report'
  name          TEXT NOT NULL,
  local_name    TEXT,
  summary       TEXT,                           -- one or two sentences
  description   TEXT,                           -- what they do, longer
  region_id     TEXT REFERENCES regions(id),    -- most specific region (city if known)
  country_id    TEXT REFERENCES regions(id),    -- always the country, for fast filtering
  locality      TEXT,
  lat REAL, lng REAL,
  website       TEXT,
  image_url     TEXT,
  attrs         TEXT NOT NULL DEFAULT '{}',     -- JSON: pillar-specific fields (businessMeta, personMeta, placeMeta, event dates...)
  status        TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published','held','hidden','archived')),
  evidence      TEXT NOT NULL DEFAULT 'source_reported'
                CHECK (evidence IN ('independently_verified','corroborated','source_reported','unreviewed','disputed','outdated')),
  confidence    REAL,                           -- 0..1, from the automatic checks
  dedup_key     TEXT NOT NULL,                  -- normalised name + country, used to stop duplicates
  is_sample     INTEGER NOT NULL DEFAULT 0,     -- 1 for illustrative demo records
  featured      INTEGER NOT NULL DEFAULT 0,
  created_run   TEXT REFERENCES runs(id),       -- which research run added it (NULL = imported)
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  checked_at    TEXT                            -- last time a source was confirmed
);
CREATE UNIQUE INDEX entities_dedup ON entities(dedup_key);
CREATE INDEX entities_pillar ON entities(pillar, status);
CREATE INDEX entities_country ON entities(country_id, pillar, status);
CREATE INDEX entities_region ON entities(region_id);
CREATE INDEX entities_updated ON entities(updated_at);

-- Other names an entity is known by (old slugs, local spellings, brand names).
CREATE TABLE entity_aliases (
  entity_id TEXT NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  alias     TEXT NOT NULL,
  kind      TEXT NOT NULL DEFAULT 'name' CHECK (kind IN ('name','slug','domain')),
  PRIMARY KEY (entity_id, alias)
);
CREATE INDEX entity_aliases_alias ON entity_aliases(alias);

CREATE TABLE entity_topics (
  entity_id TEXT NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  topic_id  TEXT NOT NULL REFERENCES topics(id),
  PRIMARY KEY (entity_id, topic_id)
);
CREATE INDEX entity_topics_topic ON entity_topics(topic_id);

-- Links: the edges of the graph ----------------------------------------------------

CREATE TABLE links (
  id          TEXT PRIMARY KEY,                 -- lnk_
  from_id     TEXT NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  to_id       TEXT NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  relation    TEXT NOT NULL CHECK (relation IN (
                'founded_by','works_at','member_of','operates_in','located_in','presented_at',
                'organises','hosts','developed','supplies','customer_of','partners_with',
                'funds','supports','researches','documented_by','practises','related_to')),
  note        TEXT,                             -- one line of evidence ("Supplies panels to X since 2024")
  documented  INTEGER NOT NULL DEFAULT 1,       -- 1 = a source says so; 0 = suggested by the agent
  confidence  REAL,
  source_id   TEXT REFERENCES sources(id),
  created_run TEXT REFERENCES runs(id),
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE (from_id, to_id, relation)
);
CREATE INDEX links_from ON links(from_id, relation);
CREATE INDEX links_to ON links(to_id, relation);

-- Sources and facts -----------------------------------------------------------------

CREATE TABLE sources (
  id           TEXT PRIMARY KEY,                -- src_
  url          TEXT NOT NULL UNIQUE,
  title        TEXT,
  publisher    TEXT,
  kind         TEXT CHECK (kind IN ('official','news','report','directory','social','academic','other')),
  published_at TEXT,
  retrieved_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  http_status  INTEGER,
  language     TEXT
);

CREATE TABLE entity_sources (
  entity_id TEXT NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  source_id TEXT NOT NULL REFERENCES sources(id),
  quote     TEXT,                               -- short supporting quote (under 30 words)
  PRIMARY KEY (entity_id, source_id)
);
CREATE INDEX entity_sources_source ON entity_sources(source_id);

-- Atomic claims and numbers, including insights extracted from sustainability reports.
CREATE TABLE facts (
  id         TEXT PRIMARY KEY,                  -- fct_
  entity_id  TEXT NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  key        TEXT NOT NULL,                     -- 'scope1_emissions', 'solar_capacity', 'employees', 'claim'
  value      TEXT NOT NULL,
  unit       TEXT,                              -- 'tCO2e', 'kWp', 'people'
  year       INTEGER,
  source_id  TEXT REFERENCES sources(id),
  created_run TEXT REFERENCES runs(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX facts_entity ON facts(entity_id, key);
CREATE INDEX facts_key ON facts(key, year);

-- Articles and guides -----------------------------------------------------------------

CREATE TABLE articles (
  id           TEXT PRIMARY KEY,                -- art_
  slug         TEXT NOT NULL UNIQUE,
  kind         TEXT NOT NULL CHECK (kind IN ('article','guide','report_digest')),
  title        TEXT NOT NULL,
  summary      TEXT,
  body_md      TEXT NOT NULL,
  region_id    TEXT REFERENCES regions(id),
  status       TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published','held','hidden')),
  author       TEXT NOT NULL DEFAULT 'Openature research agent',
  created_run  TEXT REFERENCES runs(id),
  published_at TEXT,
  updated_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX articles_published ON articles(status, published_at);

CREATE TABLE article_entities (
  article_id TEXT NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  entity_id  TEXT NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  PRIMARY KEY (article_id, entity_id)
);
CREATE TABLE article_topics (
  article_id TEXT NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  topic_id   TEXT NOT NULL REFERENCES topics(id),
  PRIMARY KEY (article_id, topic_id)
);
CREATE TABLE article_sources (
  article_id TEXT NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  source_id  TEXT NOT NULL REFERENCES sources(id),
  PRIMARY KEY (article_id, source_id)
);

-- Research runs and candidates (the agent's working memory) ---------------------------

CREATE TABLE runs (
  id          TEXT PRIMARY KEY,                 -- run_
  kind        TEXT NOT NULL DEFAULT 'research' CHECK (kind IN ('research','import','articles','maintenance')),
  brief       TEXT,                             -- JSON: topics x regions searched
  started_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  finished_at TEXT,
  stats       TEXT NOT NULL DEFAULT '{}',       -- JSON: counts added / held / links / articles
  summary     TEXT                              -- the Telegram summary that was sent
);

CREATE TABLE candidates (
  id          TEXT PRIMARY KEY,                 -- cnd_
  run_id      TEXT REFERENCES runs(id),
  name        TEXT NOT NULL,
  url         TEXT,
  pillar      TEXT,
  country     TEXT,
  payload     TEXT NOT NULL DEFAULT '{}',       -- JSON: everything the agent collected
  checks      TEXT NOT NULL DEFAULT '{}',       -- JSON: Jev yes/no, choice and score answers
  score       REAL,
  status      TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','published','held','rejected','duplicate')),
  reason      TEXT,
  attempts    INTEGER NOT NULL DEFAULT 0,
  entity_id   TEXT REFERENCES entities(id),
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX candidates_status ON candidates(status, attempts);

-- Public forms (replace server.ts JSON files) ------------------------------------------

CREATE TABLE submissions (
  id         TEXT PRIMARY KEY,                  -- sub_
  kind       TEXT NOT NULL CHECK (kind IN ('newsletter','submission','correction','research_request')),
  entity_id  TEXT REFERENCES entities(id),
  email      TEXT,
  payload    TEXT NOT NULL DEFAULT '{}',
  status     TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','done','spam')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX submissions_kind ON submissions(kind, status);

-- Full-text search (kept in sync by triggers) -----------------------------------------

CREATE VIRTUAL TABLE entities_fts USING fts5(
  entity_id UNINDEXED, name, local_name, aliases, summary, description,
  tokenize='unicode61 remove_diacritics 2'
);
CREATE TRIGGER entities_ai AFTER INSERT ON entities BEGIN
  INSERT INTO entities_fts(entity_id,name,local_name,aliases,summary,description)
  VALUES (new.id,new.name,coalesce(new.local_name,''),'',coalesce(new.summary,''),coalesce(new.description,''));
END;
CREATE TRIGGER entities_au AFTER UPDATE OF name,local_name,summary,description ON entities BEGIN
  UPDATE entities_fts SET name=new.name, local_name=coalesce(new.local_name,''),
    summary=coalesce(new.summary,''), description=coalesce(new.description,'')
  WHERE entity_id=new.id;
END;
CREATE TRIGGER entities_ad AFTER DELETE ON entities BEGIN
  DELETE FROM entities_fts WHERE entity_id=old.id;
END;
CREATE TRIGGER entity_aliases_ai AFTER INSERT ON entity_aliases BEGIN
  UPDATE entities_fts SET aliases=(SELECT group_concat(alias,' ') FROM entity_aliases WHERE entity_id=new.entity_id)
  WHERE entity_id=new.entity_id;
END;
CREATE TRIGGER entity_aliases_ad AFTER DELETE ON entity_aliases BEGIN
  UPDATE entities_fts SET aliases=coalesce((SELECT group_concat(alias,' ') FROM entity_aliases WHERE entity_id=old.entity_id),'')
  WHERE entity_id=old.entity_id;
END;

CREATE VIRTUAL TABLE articles_fts USING fts5(
  article_id UNINDEXED, title, summary, body_md,
  tokenize='unicode61 remove_diacritics 2'
);
CREATE TRIGGER articles_ai AFTER INSERT ON articles BEGIN
  INSERT INTO articles_fts(article_id,title,summary,body_md) VALUES (new.id,new.title,coalesce(new.summary,''),new.body_md);
END;
CREATE TRIGGER articles_au AFTER UPDATE OF title,summary,body_md ON articles BEGIN
  UPDATE articles_fts SET title=new.title, summary=coalesce(new.summary,''), body_md=new.body_md WHERE article_id=new.id;
END;
CREATE TRIGGER articles_ad AFTER DELETE ON articles BEGIN
  DELETE FROM articles_fts WHERE article_id=old.id;
END;
