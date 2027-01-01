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
  photo uuid;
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
  result:=public.create_moment_media_upload_slot(moment,'image/jpeg','fixture.jpg',512,'jpg');
  photo:=(result->>'media_id')::uuid;
  assert photo is not null, 'photo slot missing';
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
  assert not public.shared_family_can_access_moment_media(album,moment,photo);
  assert not exists(select from public.shared_album_page(album,1));
  assert not exists(select from public.babies where id=child);

  perform set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
  result:=public.share_private_moment(album,moment);
  assert result->>'ok'='true','sharing failed';
  assert not public.shared_family_can_access_moment_media(album,moment,photo), 'pending photo visible';
  execute 'set local role service_role';
  perform set_config('request.jwt.claim.role','service_role',true);
  result:=public.complete_moment_media_processing(photo,64,64,128,48,true);
  assert result->>'ok'='true','fixture processing failed';
  execute 'set local role authenticated';
  perform set_config('request.jwt.claim.role','authenticated',true);
  perform set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
  assert not exists(select from public.moments where id=moment), 'private row visible';
  assert not exists(select from public.moment_children where moment_id=moment);
  assert not exists(select from public.moment_tag_links where moment_id=moment);
  assert not has_function_privilege('anon','public.shared_album_page(uuid,integer)','execute');
  assert exists(select from public.shared_album_page(album,1) where id=moment and photos=array[photo] and title='A small moment');
  assert not exists(select from public.shared_album_page(album,2));
  assert not exists(select from public.shared_album_page(gen_random_uuid(),1));
  assert not exists(select from public.shared_family_moments where shared_family_id=album and moment_id=moment);
  assert not exists(select from public.moment_media where id=photo), 'member sees private filenames';
  assert public.shared_family_can_access_moment_media(album,moment,photo);
  assert not public.shared_family_can_access_moment_media(gen_random_uuid(),moment,photo);
  result:=public.unshare_private_moment(album,moment);
  assert result->>'ok'='false', 'member can change owner sharing';
  assert not exists(select from public.babies where id=child);

  perform set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
  result:=public.unshare_private_moment(album,moment);
  assert result->>'ok'='true','unsharing failed';
  perform set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
  assert not exists(select from public.moments where id=moment), 'unshared moment still visible';
  assert not public.shared_family_can_access_moment_media(album,moment,photo);
  assert not exists(select from public.shared_album_page(album,1));
  assert not exists(select from public.moment_media where id=photo);
  perform set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
  assert exists(select from public.moment_media where id=photo), 'owner lost the original';
  result:=public.share_private_moment(album,moment);
  assert result->>'ok'='true','re-sharing failed';
  result:=public.leave_shared_family(album);
  assert result->>'ok'='false','owner should not leave';
  perform set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
  assert public.shared_family_can_access_moment_media(album,moment,photo);
  result:=public.leave_shared_family(album);
  assert result->>'ok'='true','member could not leave';
  assert not public.shared_family_can_access_moment_media(album,moment,photo);
  assert not exists(select from public.shared_album_page(album,1));
  assert not exists(select from public.moments where id=moment);
  assert not exists(select from public.shared_families where id=album);
end $$;
select 'PASS: beta allowlist, signup trigger, baby, private moment, invite, join, share, unshare, re-share and leave';
rollback;
