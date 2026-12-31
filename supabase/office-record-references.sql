-- Allocate professional yearly office references at save time, transactionally.
-- Existing records remain byte-for-byte unchanged. Reservations survive edits/trash.
begin;
create table dcm_private.office_reference_counters(
 ref_year integer primary key check(ref_year between 1 and 9999),
 last_number bigint not null check(last_number>=0)
);
create table dcm_private.office_reference_reservations(
 ref_key text primary key check(length(ref_key) between 1 and 60),
 record_id uuid not null
);
alter table dcm_private.office_reference_counters enable row level security;
alter table dcm_private.office_reference_reservations enable row level security;
revoke all on dcm_private.office_reference_counters,dcm_private.office_reference_reservations from public,anon,authenticated;
-- Prevent writes between seeding existing references and installing the trigger.
lock table dcm_private.office_register in share row exclusive mode;
insert into dcm_private.office_reference_reservations(ref_key,record_id)
select distinct on (lower(btrim(reference))) lower(btrim(reference)),id
from dcm_private.office_register where btrim(reference)<>''
order by lower(btrim(reference)),id;
insert into dcm_private.office_reference_counters(ref_year,last_number)
select split_part(ref_key,'/',2)::integer,max(split_part(ref_key,'/',3)::bigint)
from dcm_private.office_reference_reservations
where ref_key ~ '^dcm/[0-9]{4}/[0-9]{1,12}$' and split_part(ref_key,'/',2)<>'0000'
group by 1;
create function dcm_private.reserve_office_reference() returns trigger
language plpgsql security definer set search_path='' as $$
declare cleaned text:=btrim(new.reference); normalized text; y integer; seq bigint; candidate text; owner_id uuid;
begin
 -- Existing direct access is denied; retain the existing RPC access guard.
 if tg_op='UPDATE' and cleaned<>'' and new.reference is not distinct from old.reference then return new; end if;
 if cleaned='' then
  y:=extract(year from new.work_date)::integer;
  loop
   insert into dcm_private.office_reference_counters as c(ref_year,last_number) values(y,1)
   on conflict(ref_year) do update set last_number=c.last_number+1 returning last_number into seq;
   candidate:='DCM/'||y::text||'/'||case when length(seq::text)<4 then lpad(seq::text,4,'0') else seq::text end;
   insert into dcm_private.office_reference_reservations(ref_key,record_id) values(lower(candidate),new.id) on conflict(ref_key) do nothing;
   if found then new.reference:=candidate;return new;end if;
  end loop;
 end if;
 normalized:=lower(cleaned);
 -- Keep auto numbering ahead of manually entered numbers in the same standard namespace.
 -- Lock counters before reservations in every allocation path.
 if normalized ~ '^dcm/[0-9]{4}/[0-9]{1,12}$' and split_part(normalized,'/',2)<>'0000' then
  y:=split_part(normalized,'/',2)::integer;seq:=split_part(normalized,'/',3)::bigint;
  insert into dcm_private.office_reference_counters as c(ref_year,last_number) values(y,seq)
  on conflict(ref_year) do update set last_number=greatest(c.last_number,excluded.last_number);
 end if;
 insert into dcm_private.office_reference_reservations(ref_key,record_id) values(normalized,new.id) on conflict(ref_key) do nothing;
 if not found then
  select record_id into owner_id from dcm_private.office_reference_reservations where ref_key=normalized;
  if owner_id is distinct from new.id then raise exception 'Reference already assigned' using errcode='23505';end if;
 end if;
 new.reference:=cleaned;
 return new;
end $$;
revoke all on function dcm_private.reserve_office_reference() from public,anon,authenticated;
create trigger dcm_office_reference_before_save before insert or update of reference on dcm_private.office_register
for each row execute function dcm_private.reserve_office_reference();
commit;
