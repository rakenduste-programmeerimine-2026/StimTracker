-- A favorite becomes an intake with one tap, so it has the same limits as an
-- intake (see 20261125120100_add_intake_checks.sql). Control characters
-- (line breaks, tabs) are refused as well: the label is shown on a button.

alter table public.favorites
  add constraint favorites_substance_check
    check (substance in ('caffeine', 'nicotine')),
  add constraint favorites_amount_mg_check
    check (
      amount_mg > 0
      and amount_mg <= case substance when 'caffeine' then 1000 when 'nicotine' then 100 end
    ),
  add constraint favorites_label_check
    check (
      char_length(btrim(label)) >= 1
      and char_length(label) <= 60
      and label !~ '[[:cntrl:]]'
    );
