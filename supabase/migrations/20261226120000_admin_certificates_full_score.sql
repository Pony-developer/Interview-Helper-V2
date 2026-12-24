-- =====================================================================
-- An admin's certificate always shows 100%, whatever their real score.
--   * When one is issued hasn't changed: on request at any score, or automatically at 90%.
--   * The course progress and the `percent` returned by course_claim_certificate stay real.
--   * An admin's certificate issued earlier with a lower score becomes 100% on their next graded
--     submission in that course (or when it is deleted and taken again).
-- =====================================================================

-- Same signature and result as before. Always called for the signed-in user, so is_admin() is about p_user.
create or replace function private.issue_course_certificate(p_user uuid, p_course uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin boolean := public.is_admin();
  v_id uuid;
  v_issued smallint;
  v_percent smallint;
  v_shown smallint;
  v_name text;
begin
  select id, score_percent into v_id, v_issued
    from public.course_certificates where user_id = p_user and course_id = p_course;
  if v_id is not null and v_issued >= (case when v_admin then 100 else 90 end) then
    return jsonb_build_object('id', v_id, 'new', false);
  end if;

  -- Null for unknown courses and courses without graded slides: nothing to certify.
  v_percent := private.course_score_percent(p_user, p_course);
  v_shown := case when v_admin and v_percent is not null then 100 else v_percent end;

  if v_id is not null then
    -- Below 90% (taken early by an admin), or an admin's from before this rule.
    if v_shown > v_issued then
      update public.course_certificates
         set score_percent = v_shown,
             issued_at = case when v_issued < 90 and v_shown >= 90 then now() else issued_at end
       where id = v_id;
    end if;
    return jsonb_build_object('id', v_id, 'new', coalesce(v_issued < 90 and v_shown >= 90, false));
  end if;

  if v_percent is null or v_percent < 90 then
    return null;
  end if;

  select coalesce(nullif(trim(display_name), ''), 'Assay learner') into v_name from public.profiles where id = p_user;
  insert into public.course_certificates (user_id, course_id, holder_name, score_percent)
  values (p_user, p_course, coalesce(v_name, 'Assay learner'), v_shown)
  on conflict (user_id, course_id) do nothing
  returning id into v_id;
  if v_id is null then
    select id into v_id from public.course_certificates where user_id = p_user and course_id = p_course;
    return jsonb_build_object('id', v_id, 'new', false);
  end if;
  return jsonb_build_object('id', v_id, 'new', true);
end;
$$;

-- Same signature, grants and result as before: {percent, certificate: {id, new} | null}.
create or replace function public.course_claim_certificate(p_course uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_percent smallint;
  v_certificate jsonb;
  v_id uuid;
begin
  if v_user is null then
    raise exception 'Sign in to get a certificate' using errcode = '42501';
  end if;

  v_percent := private.course_score_percent(v_user, p_course);
  v_certificate := private.issue_course_certificate(v_user, p_course);

  -- v_percent is null for unknown courses and courses without graded slides: nothing to certify.
  if v_certificate is null and v_percent is not null and public.is_admin() then
    insert into public.course_certificates (user_id, course_id, holder_name, score_percent)
    select v_user, p_course,
           coalesce((select nullif(trim(display_name), '') from public.profiles where id = v_user), 'Assay learner'),
           100
    on conflict (user_id, course_id) do nothing
    returning id into v_id;
    v_certificate := jsonb_build_object(
      'id', coalesce(v_id, (select id from public.course_certificates where user_id = v_user and course_id = p_course)),
      'new', v_id is not null);
  end if;

  return jsonb_build_object('percent', v_percent, 'certificate', v_certificate);
end;
$$;
