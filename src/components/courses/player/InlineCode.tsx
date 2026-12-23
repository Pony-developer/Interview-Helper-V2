/** Text whose only markup is Markdown code spans (`x`, or ``x`` when the code holds a backtick). */
export function InlineCode({ text }: { text: string }) {
  // The capture groups put [text, fence, code] triples in the array.
  const parts = text.split(/(`+)(.+?)\1(?!`)/);
  return parts.map((part, i) => {
    if (i % 3 === 1) return null;
    if (i % 3 === 0) return part;
    return (
      <code key={i} className="rounded bg-white px-1.5 py-0.5 font-mono text-[0.9em] text-forest-700 [overflow-wrap:anywhere]">
        {part.trim()}
      </code>
    );
  });
}
