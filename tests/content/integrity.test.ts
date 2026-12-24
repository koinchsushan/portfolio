import { describe, it, expect } from 'vitest'
import { icons } from '@/components/scenes/skills/icons'
import { cheapestAt, MAX_COST_RATIO, spikeModels } from '@/content/flightCosts'
import { housingRatios } from '@/content/housingRatios'
import { journey } from '@/content/journey'
import { skillBlocks } from '@/content/skillBlocks'
import { GROUP_COLOURS } from '@/lib/scenes/skillColours'
import { identity, caseStudies, research, roles, education, skillGroups, getCaseStudy } from '@/content'

describe('identity', () => {
  it('carries the CV identity verbatim', () => {
    expect(identity.name).toBe('Sushan Sunuwar')
    expect(identity.title).toBe('Software Engineer')
    expect(identity.firstName).toBe('Sushan')
    expect(identity.tagline.length).toBeGreaterThan(10)
    expect(identity.location).toBe('London, United Kingdom')
    expect(identity.email).toBe('koinchsushan@gmail.com')
    expect(identity.availability).toBe('Open to conversations')
  })

  it('exposes no phone field at all', () => {
    expect(Object.keys(identity)).not.toContain('phone')
  })
})

describe('case studies', () => {
  it('has exactly the three approved studies in order', () => {
    expect(caseStudies.map((c) => c.slug)).toEqual([
      'foundermatcha', 'viveka-health', 'proponent',
    ])
  })

  it('numbers them 01..03', () => {
    expect(caseStudies.map((c) => c.index)).toEqual(['01', '02', '03'])
  })

  it('gives every study the full narrative shape', () => {
    for (const cs of caseStudies) {
      expect(cs.situation.length).toBeGreaterThanOrEqual(2)
      expect(cs.constraint.length).toBeGreaterThan(20)
      expect(cs.decision.length).toBeGreaterThanOrEqual(1)
      expect(cs.outcomes.length).toBeGreaterThanOrEqual(2)
      expect(cs.stack.length).toBeGreaterThanOrEqual(3)
    }
  })

  it('tells each story in 250 words or fewer', () => {
    for (const { situation, constraint, decision, outcomes } of caseStudies) {
      const story = [...situation, constraint, ...decision, ...outcomes.flatMap((o) => [o.value, o.label])].join(' ')
      expect(story.split(/\s+/).length).toBeLessThanOrEqual(250)
    }
  })

  it('gives every study a room with one sentence and one figure', () => {
    expect(caseStudies.map((c) => c.room.tone)).toEqual(['matcha', 'teal', 'night'])
    for (const cs of caseStudies) {
      expect(cs.room.sentence.match(/\./g)).toHaveLength(1)
      expect(cs.outcomes.some((o) => o.value === cs.room.figure.value)).toBe(true)
    }
  })

  it('resolves by slug', () => {
    expect(getCaseStudy('proponent')?.client).toBe('Proponent')
    expect(getCaseStudy('nope')).toBeUndefined()
  })
})

describe('CV metrics are exact', () => {
  const all = JSON.stringify(caseStudies)
  it('uses the verified figures', () => {
    expect(all).toContain('450,000+')
    expect(all).toContain('10,000+')
    expect(all).toContain('3,600+')
    expect(all).not.toContain('4,000')
    expect(all).not.toContain('3,000')
  })

  it('never claims the employer forward-looking targets', () => {
    expect(all).not.toContain('20,000')
    expect(all).not.toMatch(/Oxford|Cambridge|Imperial/)
  })
})

describe('research', () => {
  it('lists three studies and never says "dissertation"', () => {
    expect(research).toHaveLength(3)
    expect(JSON.stringify(research.map((r) => r.title))).not.toMatch(/dissertation/i)
  })

  it('records the CardsProblemAnalysis facts', () => {
    const cards = research.find((r) => r.repo.endsWith('CardsProblemAnalysis'))!
    expect(cards.licence).toBe('MIT')
    expect(cards.blurb).toContain('845')
    expect(cards.blurb).toContain('228')
    expect(cards.blurb).toContain('five researchers')
    // The journal is deliberately unnamed while the paper is under review.
    expect(JSON.stringify([research, roles])).not.toMatch(/Nature/)
  })
})

describe('roles and education', () => {
  it('has four roles newest first', () => {
    expect(roles.map((r) => r.org)).toEqual([
      'Foundermatcha', 'Viveka Services', 'Javra Software', 'London Metropolitan University',
    ])
  })

  it('records the MSc distinction', () => {
    expect(education[0].award).toContain('Distinction')
  })
})

describe('skills', () => {
  it('keeps the seven CV groupings', () => {
    expect(skillGroups).toHaveLength(7)
    expect(skillGroups[0].label).toBe('Languages')
  })
})

describe('skills pile', () => {
  it('only uses skills the CV lists, with an icon for each', () => {
    const listed = skillGroups.flatMap((g) => g.skills)
    for (const { skill, icon } of skillBlocks) {
      expect(listed).toContain(skill)
      expect(icons[icon]?.path).toBeTruthy()
    }
  })
  it('has a colour for every group', () => {
    expect(GROUP_COLOURS).toHaveLength(skillGroups.length)
  })
})

describe('journey', () => {
  it('uses the same dates as the roles and education it summarises', () => {
    const known = [...roles, ...education].map((entry) => entry.dates).sort()
    expect(journey.map((stop) => stop.dates).sort()).toEqual(known)
  })
  it('is in the order things began', () => {
    const years = journey.map((stop) => Number(stop.year))
    expect(years).toEqual([...years].sort())
    for (const stop of journey) expect(stop.dates.split(' - ')[0]).toContain(stop.year)
  })
})

describe('study data', () => {
  it('has an unbroken run of years that supports the figures quoted in text', () => {
    expect(housingRatios.map((r) => r.year)).toEqual(Array.from({ length: 28 }, (_, i) => 1997 + i))
    expect(housingRatios[0].ratios[0].toFixed(1)).toBe('3.5')
    expect(housingRatios.at(-1)!.ratios[0].toFixed(1)).toBe('7.7')
    expect(research[1].blurb).toContain('In England')
  })

  it('switches model at exactly the cost ratios the study reports', () => {
    const cheapest = Array.from({ length: MAX_COST_RATIO }, (_, i) => cheapestAt(i + 1).name)
    const switches = cheapest.flatMap((name, i) => (i > 0 && name !== cheapest[i - 1] ? [i + 1] : []))
    expect(switches).toEqual([5, 28])
    expect([cheapest[0], cheapest[4], cheapest[27]]).toEqual(spikeModels.map((m) => m.name))
  })

  it('agrees with the three false alarms in four warnings quoted in text', () => {
    const { caught, falseAlarms } = spikeModels[1]
    expect(falseAlarms / (caught + falseAlarms)).toBeCloseTo(0.75, 1)
  })
})
