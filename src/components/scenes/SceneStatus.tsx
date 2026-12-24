/**
 * The line of text under a scene that says what just happened.
 *
 * Scenes show themselves off once without being asked, and nobody using a
 * screen reader should have that read out to them. So the announcing copy
 * stays empty until the visitor does something, and then takes over.
 */
export function SceneStatus({ testId, used, children }: { testId: string; used: boolean; children: string }) {
  return (
    <>
      <p
        data-testid={testId}
        aria-hidden={used || undefined}
        className="mt-4 min-h-[3.2em] max-w-[60ch] text-16 leading-relaxed"
      >
        {children}
      </p>
      <p aria-live="polite" className="sr-only">
        {used ? children : ''}
      </p>
    </>
  )
}
