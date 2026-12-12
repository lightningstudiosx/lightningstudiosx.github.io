# Every GD Demon Ranked: the list pullers

These two scripts make the data files that `gddemons.html` loads. The scheduled job
`.github/workflows/gd-lists.yml` runs them, so the page keeps itself up to date.

- `pull.py --out .` writes `gddemons-data.js`: every rated demon, from the GD Demon Ladder, AREDL, AREPL,
  Pointercrate, the Insane Demon List and Pemonlist. Runs every day.
- `pull_levels.py --fresh --out .` writes `gdlevels-data.js`: every Insane-to-Auto level and the unrated levels
  with 100,000 downloads or more, from GD History. Runs on Mondays (it is slow).

Both ask politely (one request a second, a generic client name). If a site does not answer, the rows already
saved are kept, so a site being down never empties the page.
