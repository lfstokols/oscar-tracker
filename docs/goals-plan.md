# Goals: making the first steps concrete

Builds on the design doc "Oscar Tracker redesign: goals, not a watchlist" (a Claude Docs artifact). This plan covers storage, how general goals should be, and the gaps we'd regret later.

## Step 0: groundwork that should ship before goals
- **Watch timestamps.** `watchlist` records no time. Pace, streaks, the feed, overtakes and the digest all need "when". Add an append-only `watch_events` table (user_id, movie_id, old_status, new_status, at, source = manual | letterboxd | admin). Write to it in the single mutation that sets a status. Every week without it is a week of pace data lost. Existing seen rows have no date.
- **Letterboxd dates.** The RSS feed includes a watched date that `parse_rss` ignores. Use it as the event time for imported watches.
- **Move preferences to the backend first.** All five preferences in `DEFAULT_PREFERENCES` move into one JSON column, `users.preferences`, validated by a Pydantic model with defaults. Later preferences then need no migration.
    - On first load after the change, the frontend uploads its localStorage preferences if the server has none. From then on, preferences follow the account instead of the device.
    - Goal progress, friends' views and the digest read `shortsAreOneFilm` from this column. It is the only preference that affects scores. The others only change what the viewer sees.
    - Worth noting: switching the shorts setting mid-season reshuffles the movie-count leagues. That's fine for v1; it's one reason hours is the fairer league.
- **Ceremony date as data.** `key_dates` holds only a free-text description, with no kind or year. Add a `kind` column (nominations, ceremony) so each year has a reliable finish line for pace.

## How to represent a goal: selector + target
The Set and Quantity families are the same thing, so we can replace the doc's 10 `kind`s with two independent parts:
- **selector**: which movies count. Exactly one filter per goal (decided for v1): all nominees, a category list, a grouping, `min_noms: N`, or picks. (Later: winners_only.) Mixing filters can come later by changing the selector from "one of" to "all of".
    - The nomination threshold N is a parameter. Today's "multinom" score is `min_noms: 2`, and "The heavy hitters" preset is `min_noms: 3`.
- **target**: all, N movies, N hours, or N categories.
- Examples:
    - Best Picture = categories [pict] + all.
    - Just 20 = all nominees + 20 movies.
    - Any 8 categories = all nominees + 8 categories.
- Only `target = all` goals add items to the to-do list. The doc's rule then follows from the data instead of needing special handling.
- Habit and social goals have a different shape (a time series, or another user), so v1 shouldn't stretch to fit them. Later, a rival goal can be selector + metric + rival_user_id.

## Storage
- `goals`: goal_id (`gol_XXXXXX`), user_id, year, label, preset_key (nullable), selector (JSON text), target_kind, target_value (nullable), tier, dropped_at (nullable), created_at.
- The selector is stored as JSON and validated by one Pydantic model on read and write. That's fine because evaluation happens in Python over a few hundred nominations. The catch: category ids inside the JSON aren't checked by foreign keys, so validate them on write.
- Store the expanded selector, not just the preset name. If "Big Six" is redefined, existing commitments shouldn't change silently. preset_key is only for display.
- Completion is computed, not stored. The status column records only what the user chose (active or dropped), so un-marking a watch un-completes the goal. The completion moment for the feed comes from `watch_events`.

## Decide first: what happens to `todo`
- Today the status field mixes "seen" and "intend to watch", and `planned` would add a third meaning.
- **A (decided for v1):** keep `todo` as the picks list. The picks goal reads it, the toggle keeps working, and no data needs migrating. `planned` later becomes its own `planned_for` date column.
- **B:** move picks to a `goal_movies` table and cut statuses down to seen/blank. Cleaner, but it means a migration plus UI changes up front.

## Edge cases to settle before coding
- **Partial shorts (decided).** For per-category users, partly seen shorts count as a fraction: 3 of 5 = 0.6, matching `useMovieCount`. One server function owns this rule.
- **Missing runtimes.** `runtime` can be null, so hour totals need an "approximate" state.
- **Nomination corrections.** Selectors re-evaluate automatically, which is a point in favour of storing rules rather than movie snapshots.
- **After the ceremony.** Goals freeze as a final record, and winners make a natural post-ceremony preset.
- **Visibility.** There are no friends today, so "visible to friends" means visible to every user.
- **Duplicates.** Should (user, year, selector, target) be unique? Recommendation: yes.
- **Seed data.** Add fake goals to `var/seed/dev.sql` when regenerating it.

## Step 1 as separate PRs
1. **Done: #22.** Preferences to the backend (`users.preferences` JSON, a GET/PUT endpoint, the localStorage upload, and the frontend reading from the server).
2. **In review (PR 2).** Migration for watch_events and key_dates.kind. Write events in the status mutation and capture Letterboxd dates. This can ship on its own and starts collecting data.
3. **Next.** The goals table, the selector/target models, `goal_progress(user, year)` (movies and hours covered, seen and remaining, in the user's units), and CRUD at `/api/goals`.
4. Presets defined in code, plus a cost-preview endpoint (movies, hours, and per week until the ceremony).
5. Frontend: the goal-setting page, home-screen progress cards and the derived to-do list.
