-- Album membership must not grant access to complete private records.
-- Own-record and moderation policies are unchanged.
drop policy moments_select_shared_family_member on public.moments;
drop policy moment_media_select_shared_family_member on public.moment_media;
drop policy moment_children_select_shared_family_member on public.moment_children;
drop policy moment_tag_links_select_shared_family_member on public.moment_tag_links;
drop policy moment_tags_select_shared_family_member on public.moment_tags;

create schema if not exists glow_album_private;
revoke all on schema glow_album_private from public, anon;
grant usage on schema glow_album_private to authenticated;

create function glow_album_private.album_page(p_album uuid, p_page integer)
returns table(id uuid, title text, caption text, occurred_on date, photos uuid[])
language sql stable security definer set search_path = ''
as $$
  select m.id, m.title, m.caption, m.occurred_on,
    array(select mm.id from public.moment_media mm
          where mm.moment_id=m.id and mm.owner_parent_id=m.owner_parent_id
            and mm.deleted_at is null and mm.processing_status='ready'
          order by mm.sort_order, mm.id)
  from public.shared_family_moments link
  join public.moments m on m.id=link.moment_id and m.owner_parent_id=link.shared_by_parent_id
  join public.shared_families f on f.id=link.shared_family_id and f.owner_parent_id=m.owner_parent_id
  where link.shared_family_id=p_album and link.removed_at is null and f.status='active'
    and m.deleted_at is null and p_page between 1 and 99999
    and public.shared_family_is_active_member(p_album, (select auth.uid()))
  order by link.shared_at desc, link.id
  limit 25 offset greatest(0, (p_page::bigint-1)*24);
$$;
revoke all on function glow_album_private.album_page(uuid,integer) from public,anon;
grant execute on function glow_album_private.album_page(uuid,integer) to authenticated;

create function public.shared_album_page(p_album uuid, p_page integer)
returns table(id uuid, title text, caption text, occurred_on date, photos uuid[])
language sql stable security invoker set search_path = ''
as $$ select * from glow_album_private.album_page(p_album,p_page) $$;
revoke all on function public.shared_album_page(uuid,integer) from public,anon;
grant execute on function public.shared_album_page(uuid,integer) to authenticated;
