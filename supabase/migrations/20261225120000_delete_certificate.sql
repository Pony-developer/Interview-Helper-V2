-- =====================================================================
-- Learners can delete their own certificate, e.g. to get a new one with their current name and score.
--   * The new one is issued by the usual rules (course_claim_certificate, or the next graded
--     submission at 90%) and has a new id; the old link stops working.
--   * Course progress isn't touched.
-- =====================================================================
create policy "Certificates: delete own" on public.course_certificates for delete to authenticated
  using (user_id = (select auth.uid()));
grant delete on public.course_certificates to authenticated;
