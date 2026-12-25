/**
 * Scripted lines for the Foundermatcha scene. None of this is the product's
 * own wording, and the gate's verdicts are written here by hand. They must
 * never describe or hint at how the real system decides.
 */
export const onboardingLines: { who: 'orb' | 'you'; text: string }[] = [
  { who: 'orb', text: 'Hi! What are you building?' },
  { who: 'you', text: 'An app for sharing allotments.' },
  { who: 'orb', text: 'Who do you need beside you?' },
  { who: 'you', text: 'Someone technical, in London.' },
  { who: 'orb', text: "Great. Let's find them." },
]

export const gateMessages: { text: string; allowed: boolean }[] = [
  { text: 'Loved your pitch!', allowed: true },
  { text: 'Free for a call on here?', allowed: true },
  { text: "Let's switch to another app", allowed: false },
]
