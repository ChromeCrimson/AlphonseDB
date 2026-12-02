-- Anime Franchise Tracker: relational schema (PostgreSQL / Supabase)
-- Note: there is deliberately NO date_watched / completed_at column anywhere.

CREATE TYPE media_kind   AS ENUM ('TV', 'Movie', 'OVA', 'Special');
CREATE TYPE airing_state AS ENUM ('Finished', 'Currently Airing', 'Not Yet Released', 'Cancelled', 'Hiatus');
CREATE TYPE watch_status AS ENUM ('Watching', 'Completed', 'On Hold', 'Plan to Watch');

-- Parent entity: one row per franchise ("Demon Slayer", "Re:Zero")
CREATE TABLE franchises (
  id                 BIGSERIAL PRIMARY KEY,
  user_id            UUID NOT NULL,
  title              TEXT NOT NULL,
  cover_image_url    TEXT,
  favorite_character TEXT,
  root_anilist_id    INT,           -- the entry the franchise was built from; re-walked to find new seasons
  favorite           BOOLEAN NOT NULL DEFAULT FALSE,
  imdb_id            TEXT,          -- series rating via OMDb (IMDb has no free API); refreshed weekly
  imdb_rating        NUMERIC(3,1),
  imdb_votes         INT,
  imdb_title         TEXT           -- the title IMDb matched, so a wrong match is easy to spot
);

-- Child entity: every season / movie / OVA / special, nested under a franchise
CREATE TABLE media_items (
  id                    BIGSERIAL PRIMARY KEY,
  franchise_id          BIGINT NOT NULL REFERENCES franchises(id) ON DELETE CASCADE,
  anilist_id            INT    NOT NULL UNIQUE,
  title                 TEXT   NOT NULL,
  synopsis              TEXT,
  genres                TEXT[],
  studio                TEXT,
  media_type            media_kind NOT NULL,
  total_episodes        INT,          -- TV: episode count. Movie: number of parts (e.g. 3 for a trilogy)
  trailer_url           TEXT,
  start_year            INT,          -- release ordering only, not a watch date
  release_date          TEXT,         -- 'YYYY', 'YYYY-MM' or 'YYYY-MM-DD': announced titles often have partial dates
  start_sort            INT,          -- YYYYMMDD with missing parts as 0; 99999999 = TBA (ordering within a franchise)
  title_alt             TEXT,         -- second name (romaji) used when matching IMDb
  duration              INT,          -- minutes per episode (movie: total runtime)
  anilist_score         INT,          -- AniList community score, 0-100
  streaming_links       JSONB,        -- [{site, url}] from AniList
  imdb_id               TEXT,         -- movies only; TV seasons share the franchise's series rating
  imdb_rating           NUMERIC(3,1),
  imdb_votes            INT,
  current_airing_status airing_state,
  next_episode_number   INT,
  next_episode_air_date TIMESTAMPTZ   -- stored in UTC; rendered in the viewer's time zone
);

-- Join table: per-user progress + granular ratings
CREATE TABLE user_progress (
  id               BIGSERIAL PRIMARY KEY,
  user_id          UUID   NOT NULL,
  media_item_id    BIGINT NOT NULL REFERENCES media_items(id) ON DELETE CASCADE,
  watched_episodes INT  NOT NULL DEFAULT 0,   -- episodes (TV) or parts (Movie)
  user_status      watch_status NOT NULL DEFAULT 'Plan to Watch',
  user_notes       TEXT,
  -- OVAs & specials are optional: a franchise is Completed when all TV + Movie entries are Completed
  -- (see the require_optional setting). Derived in the app, not stored.
  score_animation  SMALLINT CHECK (score_animation BETWEEN 1 AND 10),
  score_sound      SMALLINT CHECK (score_sound     BETWEEN 1 AND 10),
  score_story      SMALLINT CHECK (score_story     BETWEEN 1 AND 10),
  score_overall    SMALLINT CHECK (score_overall   BETWEEN 1 AND 10),
  UNIQUE (user_id, media_item_id)
);

-- aired_episodes is NOT stored: it is derived (next_episode_number - 1, or total_episodes once Finished).
-- Enforce "can't watch unaired episodes" in the API layer or with a trigger comparing watched_episodes to that value.

-- Alerts already sent, so each event (episode aired, season announced, date changed) fires once per user
CREATE TABLE notification_log (
  user_id   UUID NOT NULL,
  event_key TEXT NOT NULL,            -- e.g. 'ep:<anilist_id>:<episode>', 'new:<anilist_id>', 'date:<anilist_id>:<date>'
  PRIMARY KEY (user_id, event_key)
);

CREATE TABLE user_settings (
  user_id          UUID PRIMARY KEY,
  require_optional BOOLEAN NOT NULL DEFAULT FALSE,  -- true: OVAs & specials must be Completed too
  auto_imdb        BOOLEAN NOT NULL DEFAULT TRUE
  -- the OMDb key is deliberately NOT stored server-side
);

CREATE INDEX idx_media_franchise ON media_items(franchise_id);
CREATE INDEX idx_media_airing    ON media_items(current_airing_status, next_episode_air_date);
