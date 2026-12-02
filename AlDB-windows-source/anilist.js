/* AniList sync for AlDB. Load with <script src="anilist.js"></script> before your app code.
   Everything goes through window.native (see preload.js); the token never reaches this page.

   Edit ADAPTER below so it matches how index.html stores an entry. */

const AL = (() => {
  const N = window.native;

  // ---- ADAPTER: map between AlDB entries and AniList list entries --------------------------
  // AniList statuses: CURRENT, PLANNING, COMPLETED, DROPPED, PAUSED, REPEATING
  // Change the left-hand names to whatever AlDB uses for its statuses.
  const ADAPTER = {
    toAniListStatus: { watching: 'CURRENT', planned: 'PLANNING', completed: 'COMPLETED', dropped: 'DROPPED', paused: 'PAUSED', rewatching: 'REPEATING' },
    // local entry -> { mediaId, status, progress, score100 }   (score100 is 0 to 100, 0 = unscored)
    toRemote(local) {
      return {
        mediaId: local.anilistId,
        status: ADAPTER.toAniListStatus[local.status] || 'PLANNING',
        progress: Number(local.progress) || 0,
        score100: Math.round((Number(local.score) || 0) * 10), // assumes AlDB scores are 0 to 10; change if not
      };
    },
    // AniList entry -> partial local entry
    fromRemote(r) {
      const back = Object.fromEntries(Object.entries(ADAPTER.toAniListStatus).map(([k, v]) => [v, k]));
      return {
        anilistId: r.mediaId,
        title: r.media.title.english || r.media.title.romaji,
        status: back[r.status] || 'planned',
        progress: r.progress || 0,
        score: r.score ? r.score / 10 : 0,
        updatedAt: (r.updatedAt || 0) * 1000,
      };
    },
  };

  // ---- plumbing ------------------------------------------------------------------------------
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // Runs a query, waiting out AniList's rate limit (it replies 429 with a Retry-After).
  async function q(query, variables, tries = 3) {
    for (let i = 0; i < tries; i++) {
      const r = await N.anilistQuery({ query, variables });
      if (r.status === 429) { await sleep((r.retryAfter || 60) * 1000 + 500); continue; }
      return r;
    }
    return { error: 'AniList is still rate limiting. Try again in a minute.' };
  }

  const status = () => N.anilistStatus();                       // { signedIn, id, name, exp }
  const signOut = () => N.anilistSignOut();
  const signIn = clientId => N.anilistSignIn({ clientId });     // { id, name } or { error }

  // ---- pull: your whole AniList anime list ------------------------------------------------
  async function pull() {
    const s = status();
    if (!s.signedIn) return { error: 'Not signed in to AniList.' };
    const r = await q(
      `query($userId:Int){ MediaListCollection(userId:$userId,type:ANIME){ lists{ entries{
         mediaId status progress score(format:POINT_100) updatedAt
         media{ title{ romaji english } episodes format } } } } }`,
      { userId: s.id });
    if (r.error) return r;
    const out = [];
    for (const l of r.data.MediaListCollection.lists) for (const e of l.entries) out.push(ADAPTER.fromRemote(e));
    return { entries: out };
  }

  // ---- search: find the AniList id for a local entry that doesn't have one yet ------------
  async function search(title) {
    const r = await q(
      `query($s:String){ Page(perPage:5){ media(search:$s,type:ANIME,sort:SEARCH_MATCH){
         id format seasonYear episodes title{ romaji english } } } }`,
      { s: title });
    return r.error ? r : { results: r.data.Page.media };
  }

  // ---- push: save one entry to AniList ----------------------------------------------------
  async function push(local) {
    if (!local.anilistId) return { error: 'No AniList id for "' + (local.title || '?') + '" yet.' };
    const v = ADAPTER.toRemote(local);
    const r = await q(
      `mutation($mediaId:Int,$status:MediaListStatus,$progress:Int,$score:Int){
         SaveMediaListEntry(mediaId:$mediaId,status:$status,progress:$progress,scoreRaw:$score){ id } }`,
      { mediaId: v.mediaId, status: v.status, progress: v.progress, score: v.score100 });
    return r.error ? r : { ok: true };
  }

  // Push many, politely (AniList allows roughly 30 to 90 requests a minute). onProgress(done, total, entry, result)
  async function pushAll(list, onProgress) {
    let done = 0, failed = [];
    for (const e of list) {
      const r = await push(e);
      if (r.error) failed.push({ entry: e, error: r.error });
      onProgress && onProgress(++done, list.length, e, r);
      await sleep(2100);
    }
    return { done, failed };
  }

  // Remove an entry from your AniList (needs the list-entry id, not the media id; looked up here).
  async function remove(mediaId) {
    const s = status(); if (!s.signedIn) return { error: 'Not signed in to AniList.' };
    const f = await q(`query($m:Int,$u:Int){ MediaList(mediaId:$m,userId:$u){ id } }`, { m: mediaId, u: s.id });
    if (f.error) return f;
    const r = await q(`mutation($id:Int){ DeleteMediaListEntry(id:$id){ deleted } }`, { id: f.data.MediaList.id });
    return r.error ? r : { ok: true };
  }

  return { status, signIn, signOut, pull, push, pushAll, search, remove, ADAPTER };
})();
