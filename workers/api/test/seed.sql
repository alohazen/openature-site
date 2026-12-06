-- Small fixed test data set (also usable locally: npm run db:seed:local). Statements end with ";" at end of line.
INSERT INTO regions (id, slug, name, kind, parent_id, iso_code) VALUES ('reg_T0ASIA', 'asia', 'Asia', 'continent', NULL, NULL);
INSERT INTO regions (id, slug, name, kind, parent_id, iso_code) VALUES ('reg_T0TH', 'thailand', 'Thailand', 'country', 'reg_T0ASIA', 'TH');
INSERT INTO regions (id, slug, name, kind, parent_id, iso_code) VALUES ('reg_T0VN', 'vietnam', 'Vietnam', 'country', 'reg_T0ASIA', 'VN');
INSERT INTO regions (id, slug, name, kind, parent_id, iso_code) VALUES ('reg_T0CNX', 'chiang-mai', 'Chiang Mai', 'city', 'reg_T0TH', NULL);

INSERT INTO topics (id, slug, name, parent_id) VALUES ('top_T0ENERGY', 'energy', 'Energy', NULL);
INSERT INTO topics (id, slug, name, parent_id) VALUES ('top_T0SOLAR', 'solar-energy', 'Solar energy', 'top_T0ENERGY');
INSERT INTO topics (id, slug, name, parent_id) VALUES ('top_T0CIRC', 'circular-economy', 'Circular economy', NULL);
INSERT INTO topics (id, slug, name, parent_id) VALUES ('top_T0PACK', 'packaging', 'Packaging', 'top_T0CIRC');

INSERT INTO entities (id, slug, pillar, subtype, name, summary, description, region_id, country_id, website, dedup_key, featured)
  VALUES ('ent_T0SOLARCOOP', 'chiang-mai-solar-cooperative', 'businesses', 'Solar Installer', 'Chiang Mai Solar Cooperative',
  'Community-owned cooperative installing rooftop solar panels in northern Thailand.', 'Installs and maintains rooftop photovoltaic systems for homes and temples.',
  'reg_T0CNX', 'reg_T0TH', 'https://www.cmsolarcoop.example', 'chiang-mai-solar-cooperative|thailand', 1);
INSERT INTO entities (id, slug, pillar, subtype, name, summary, region_id, country_id, website, dedup_key)
  VALUES ('ent_T0GREENPACK', 'greenpack-supplies', 'businesses', 'Circular Materials Supplier', 'GreenPack Supplies',
  'Supplier of compostable and recycled packaging for cafes.', 'reg_T0VN', 'reg_T0VN', 'https://greenpack.example', 'greenpack-supplies|vietnam');
INSERT INTO entities (id, slug, pillar, subtype, name, summary, region_id, country_id, dedup_key)
  VALUES ('ent_T0CAFE', 'mekong-eco-cafe', 'businesses', 'Cafe', 'Mekong Eco Cafe', 'Zero-waste cafe in Can Tho.', 'reg_T0VN', 'reg_T0VN', 'mekong-eco-cafe|vietnam');
INSERT INTO entities (id, slug, pillar, subtype, name, summary, description, dedup_key)
  VALUES ('ent_T0SOLAR101', 'rooftop-solar-basics', 'knowledge', 'Practice', 'Rooftop solar basics',
  'How a rooftop solar system works and what it costs in Southeast Asia.', 'Panels, inverters, net metering and payback times.', 'rooftop-solar-basics|global');
INSERT INTO entities (id, slug, pillar, subtype, name, summary, country_id, dedup_key)
  VALUES ('ent_T0PERSON', 'anan-saelee', 'people', 'Engineer', 'Anan Saelee', 'Solar engineer at the Chiang Mai Solar Cooperative.', 'reg_T0TH', 'anan-saelee|thailand');
INSERT INTO entities (id, slug, pillar, subtype, name, summary, country_id, dedup_key, status)
  VALUES ('ent_T0HIDDEN', 'hidden-solar-scam', 'businesses', 'Solar Installer', 'Hidden Solar Scam', 'Solar record that was hidden.', 'reg_T0TH', 'hidden-solar-scam|thailand', 'hidden');

INSERT INTO entity_aliases (entity_id, alias, kind) VALUES ('ent_T0SOLARCOOP', 'CM Solar Coop', 'name');
INSERT INTO entity_aliases (entity_id, alias, kind) VALUES ('ent_T0SOLARCOOP', 'cmsolarcoop.example', 'domain');
INSERT INTO entity_aliases (entity_id, alias, kind) VALUES ('ent_T0SOLARCOOP', 'cm-solar-coop', 'slug');

INSERT INTO entity_topics (entity_id, topic_id) VALUES ('ent_T0SOLARCOOP', 'top_T0SOLAR');
INSERT INTO entity_topics (entity_id, topic_id) VALUES ('ent_T0SOLAR101', 'top_T0SOLAR');
INSERT INTO entity_topics (entity_id, topic_id) VALUES ('ent_T0GREENPACK', 'top_T0PACK');

INSERT INTO sources (id, url, title, kind) VALUES ('src_T0A', 'https://news.example/solar-coop', 'Cooperative brings solar to Chiang Mai', 'news');
INSERT INTO sources (id, url, title, kind) VALUES ('src_T0B', 'https://greenpack.example/report-2025.pdf', 'GreenPack sustainability report 2025', 'report');
INSERT INTO entity_sources (entity_id, source_id, quote) VALUES ('ent_T0SOLARCOOP', 'src_T0A', 'The cooperative has installed panels on 40 temples.');
INSERT INTO entity_sources (entity_id, source_id) VALUES ('ent_T0GREENPACK', 'src_T0B');

INSERT INTO facts (id, entity_id, key, value, unit, year, source_id) VALUES ('fct_T0A', 'ent_T0GREENPACK', 'recycled_material', '120', 't', 2025, 'src_T0B');
INSERT INTO facts (id, entity_id, key, value, unit, year, source_id) VALUES ('fct_T0B', 'ent_T0SOLARCOOP', 'solar_capacity', '850', 'kWp', 2025, 'src_T0A');

INSERT INTO links (id, from_id, to_id, relation, note, source_id) VALUES ('lnk_T0SUP', 'ent_T0GREENPACK', 'ent_T0CAFE', 'supplies', 'Supplies compostable cups', 'src_T0B');
INSERT INTO links (id, from_id, to_id, relation) VALUES ('lnk_T0WORK', 'ent_T0PERSON', 'ent_T0SOLARCOOP', 'works_at');
INSERT INTO links (id, from_id, to_id, relation) VALUES ('lnk_T0PART', 'ent_T0SOLARCOOP', 'ent_T0CAFE', 'partners_with');
INSERT INTO links (id, from_id, to_id, relation) VALUES ('lnk_T0HID', 'ent_T0HIDDEN', 'ent_T0SOLARCOOP', 'partners_with');

INSERT INTO articles (id, slug, kind, title, summary, body_md, published_at)
  VALUES ('art_T0GUIDE', 'how-to-put-solar-on-your-roof', 'guide', 'How to put solar on your roof', 'A practical guide.', '# Solar roofs\nStart with a site survey.', '2026-12-01T00:00:00Z');
INSERT INTO article_entities (article_id, entity_id) VALUES ('art_T0GUIDE', 'ent_T0SOLAR101');
INSERT INTO article_topics (article_id, topic_id) VALUES ('art_T0GUIDE', 'top_T0SOLAR');
INSERT INTO article_sources (article_id, source_id) VALUES ('art_T0GUIDE', 'src_T0A');
