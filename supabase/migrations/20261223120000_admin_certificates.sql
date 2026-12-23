-- =====================================================================
-- Admins can take a course's certificate at any time, whatever their score.
--   * Only on request (course_claim_certificate): an admin's graded submission still issues one
--     automatically only at 90%, like everyone else's.
--   * The certificate shows the score the admin really has, because anyone with the link can verify it.
--   * Such a certificate isn't frozen at that low score: it follows the admin's score up, and becomes
--     a regular certificate (new issue date) once the score reaches 90%. Its id and link don't change.
-- =====================================================================

-- Same signature and result as before; the only change is that a certificate below 90% is raised.
create or replace function private.issue_course_certificate(p_user uuid, p_course uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_issued smallint;
  v_percent smallint;
  v_name text;
begin
  select id, score_percent into v_id, v_issued
    from public.course_certificates where user_id = p_user and course_id = p_course;
  if v_id is not null and v_issued >= 90 then
    return jsonb_build_object('id', v_id, 'new', false);
  end if;

  v_percent := private.course_score_percent(p_user, p_course);

  if v_id is not null then
    -- Taken early by an admin.
    if v_percent > v_issued then
      update public.course_certificates
         set score_percent = v_percent,
             issued_at = case when v_percent >= 90 then now() else issued_at end
       where id = v_id;
    end if;
    return jsonb_build_object('id', v_id, 'new', coalesce(v_percent >= 90, false));
  end if;

  if v_percent is null or v_percent < 90 then
    return null;
  end if;

  select coalesce(nullif(trim(display_name), ''), 'Assay learner') into v_name from public.profiles where id = p_user;
  insert into public.course_certificates (user_id, course_id, holder_name, score_percent)
  values (p_user, p_course, coalesce(v_name, 'Assay learner'), v_percent)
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
           v_percent
    on conflict (user_id, course_id) do nothing
    returning id into v_id;
    v_certificate := jsonb_build_object(
      'id', coalesce(v_id, (select id from public.course_certificates where user_id = v_user and course_id = p_course)),
      'new', v_id is not null);
  end if;

  return jsonb_build_object('percent', v_percent, 'certificate', v_certificate);
end;
$$;
