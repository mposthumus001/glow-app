-- Disposable local fixture only. Run after migration 0022 through psql.
-- A standalone Postgres rehearsal needs Auth/Storage stubs (see docs/RELEASE_CHECKLIST.md).
begin;
set local plpgsql.check_asserts = on;
do $$
begin
  if current_database() <> 'glow_rehearsal' or exists (select from auth.users) then
    raise exception 'Expected an empty glow_rehearsal database';
  end if;
end $$;
insert into public.beta_testers(email) values ('parent-one@example.invalid'),('parent-two@example.invalid');
do $$
begin
  assert public.is_beta_email_allowed('parent-one@example.invalid') is true;
  assert public.is_beta_email_allowed('no-invite@example.invalid') is false;
end $$;
insert into auth.users(id,email) values
('11111111-1111-4111-8111-111111111111','parent-one@example.invalid'),
('22222222-2222-4222-8222-222222222222','parent-two@example.invalid');
set local role authenticated;
set local request.jwt.claim.sub='11111111-1111-4111-8111-111111111111';
do $$
declare
  child uuid;
  album uuid;
  moment uuid;
  result jsonb;
  invite text;
begin
  insert into public.babies(parent_id,family_id,name,date_of_birth)
  select id,family_id,'Example',current_date from public.parents where id=auth.uid() returning id into child;
  result:= public.create_private_moment('A small moment',null,current_date,array[child]);
  assert result->>'ok'='true', 'creating moment failed';
  moment:=(result->>'moment_id')::uuid;
  assert exists(select from public.moments where id=moment);
  result:=public.create_shared_family('Album test');
  album:=(result->>'shared_family_id')::uuid;
  assert album is not null, 'creating album failed';
  result:=public.create_shared_family_invite(album,'parent-two@example.invalid');
  invite:=result->>'invite_token';
  assert invite is not null, 'creating invite failed';
  perform set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
  result:=public.accept_shared_family_invite(invite);
  assert result->>'ok'='true', 'accepting invite failed';
  assert exists(select from public.shared_families where id=album);
  assert not exists(select from public.moments where id=moment);
  assert not exists(select from public.babies where id=child);

  perform set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
  result:=public.share_private_moment(album,moment);
  assert result->>'ok'='true','sharing failed';
  perform set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
  assert exists(select from public.moments where id=moment), 'explicitly shared moment missing';
  assert not exists(select from public.babies where id=child);

  perform set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
  result:=public.unshare_private_moment(album,moment);
  assert result->>'ok'='true','unsharing failed';
  perform set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
  assert not exists(select from public.moments where id=moment), 'unshared moment still visible';
end $$;
select 'PASS: beta allowlist, signup trigger, baby, private moment, invite, join, share and unshare';
rollback;
