import { SkillsPile } from '@/components/scenes/skills/SkillsPile'

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-heading" className="border-t border-grid">
      <div className="room-inner mx-auto max-w-[1400px] px-6 pb-20 pt-20 sm:pt-28">
        <h2 id="skills-heading" className="room-title pointer-events-none relative z-10 mb-10 w-fit" style={{ '--letters': 13 } as React.CSSProperties}>
          Skills
        </h2>
        <SkillsPile />
      </div>
    </section>
  )
}
