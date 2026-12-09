-- Line breaks, tabs and other control characters have no place in a short
-- name like "Espresso": they break the history list and the CSV export. The
-- app already refuses them (CONTROL_CHARACTERS in src/lib/intake/input.ts)
-- and the favorites table has the same rule; this makes intakes match, so a
-- request that skips the app cannot store them either.
--
-- Checked before adding: no stored label in the hosted database has one.

alter table public.intakes
  add constraint intakes_label_no_control_characters_check
    check (label !~ '[[:cntrl:]]');
