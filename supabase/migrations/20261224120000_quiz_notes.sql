-- ---------------------------------------------------------------------
-- Quiz notes: the full answer of a question, with its reasons, shown after the learner submits.
-- They live next to the answer key, because a note gives the answer away. course_submit_quiz keeps
-- its signature and grants; its result gains `notes`: {question id: {en, uk}}.
-- ---------------------------------------------------------------------
alter table private.course_slide_keys add column quiz_notes jsonb;

-- An admin may rewrite a question or change its answer. The editor doesn't show notes, so the note
-- of such a question is dropped: it would explain something else.
create function private.drop_stale_quiz_notes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_table_name = 'course_slides' then
    update private.course_slide_keys k
       set quiz_notes = (
         select jsonb_object_agg(n.key, n.value)
           from jsonb_each(k.quiz_notes) n
          where exists (
            select 1
              from jsonb_array_elements(new.quiz -> 'questions') a
              join jsonb_array_elements(old.quiz -> 'questions') b on b = a
             where a ->> 'id' = n.key))
     where k.slide_id = new.id and k.quiz_notes is not null;
    return null;
  end if;

  new.quiz_notes := (
    select jsonb_object_agg(n.key, n.value)
      from jsonb_each(new.quiz_notes) n
     where new.quiz_answers -> n.key = old.quiz_answers -> n.key);
  return new;
end;
$$;
revoke all on function private.drop_stale_quiz_notes() from public;

create trigger course_slides_drop_stale_notes
  after update of quiz on public.course_slides
  for each row when (new.source = 'admin' and new.kind = 'quiz' and new.quiz is distinct from old.quiz)
  execute function private.drop_stale_quiz_notes();

-- The seed writes answers and notes together, so only an update that leaves the notes alone is checked.
create trigger course_slide_keys_drop_stale_notes
  before update of quiz_answers on private.course_slide_keys
  for each row when (new.quiz_notes is not null and new.quiz_notes is not distinct from old.quiz_notes
                     and new.quiz_answers is distinct from old.quiz_answers)
  execute function private.drop_stale_quiz_notes();

create or replace function public.course_submit_quiz(p_slide uuid, p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_max smallint;
  v_course uuid;
  v_keys jsonb;
  v_notes jsonb;
  v_results jsonb := '{}'::jsonb;
  v_score integer := 0;
  v_q record;
  v_ok boolean;
  v_certificate jsonb;
begin
  select s.max_score, s.course_id, k.quiz_answers, k.quiz_notes into v_max, v_course, v_keys, v_notes
    from public.course_slides s
    join private.course_slide_keys k on k.slide_id = s.id
   where s.id = p_slide and s.kind = 'quiz';
  if v_keys is null then
    raise exception 'Quiz not found' using errcode = 'P0002';
  end if;

  for v_q in select key, value from jsonb_each(v_keys) loop
    select coalesce(array_agg(x order by x), '{}') = coalesce((select array_agg(y order by y) from jsonb_array_elements_text(v_q.value) y), '{}')
      into v_ok
      from (select distinct jsonb_array_elements_text(
              case when jsonb_typeof(p_answers -> v_q.key) = 'array' then p_answers -> v_q.key else '[]'::jsonb end) as x) sel;
    v_results := v_results || jsonb_build_object(v_q.key, v_ok);
    if v_ok then
      v_score := v_score + 1;
    end if;
  end loop;

  v_score := least(v_score, v_max);

  if v_user is not null then
    insert into public.course_progress (user_id, slide_id, score, completed, attempts)
    values (v_user, p_slide, v_score, true, 1)
    on conflict (user_id, slide_id) do update
      set score = greatest(public.course_progress.score, excluded.score),
          completed = true,
          attempts = public.course_progress.attempts + 1,
          updated_at = now();
    v_certificate := private.issue_course_certificate(v_user, v_course);
  end if;

  return jsonb_build_object('score', v_score, 'max', v_max, 'results', v_results, 'correct', v_keys, 'notes', coalesce(v_notes, '{}'::jsonb),
                            'saved', v_user is not null, 'certificate', v_certificate);
end;
$$;
