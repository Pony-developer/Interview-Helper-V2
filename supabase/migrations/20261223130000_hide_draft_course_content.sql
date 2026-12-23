-- =====================================================================
-- Modules and slides of unpublished courses are no longer public.
--   * `courses` already hid drafts, but its modules and slides were readable by anyone through the API.
--   * Admins still read everything, for the course editor and the import picker.
-- =====================================================================

drop policy "Catalog: course modules are public" on public.course_modules;
drop policy "Catalog: course slides are public" on public.course_slides;

create policy "Catalog: modules of published courses are public" on public.course_modules for select to anon, authenticated
  using (course_id in (select c.id from public.courses c where c.published));
create policy "Catalog: slides of published courses are public" on public.course_slides for select to anon, authenticated
  using (course_id in (select c.id from public.courses c where c.published));

create policy "Catalog: admins read all course modules" on public.course_modules for select to authenticated
  using ((select public.is_admin()));
create policy "Catalog: admins read all course slides" on public.course_slides for select to authenticated
  using ((select public.is_admin()));
