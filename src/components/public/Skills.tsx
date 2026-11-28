import { motion } from 'motion/react'
import type { Skill } from '../../types/portfolio'

export default function Skills({ skills }: { skills: Skill[] }) {
  const categories = [...new Set(skills.map(skill => skill.category))]

  return (
    <section
      id="skills"
      className="scroll-mt-24 px-6 py-24"
      style={{
        backgroundColor: 'var(--portfolio-background, #101116)',
        color: 'var(--portfolio-text, #e8eaf0)',
      }}
    >
      <div
        className="mx-auto w-full"
        style={{
          maxWidth: 'var(--portfolio-width, 1200px)',
        }}
      >
        {/* Section Heading */}
        <p
          className="text-sm uppercase tracking-[0.3em]"
          style={{ color: 'var(--portfolio-accent, #d5a85c)' }}
        >
          What I can do
        </p>

        <h2 className="mt-4 text-4xl font-bold sm:text-5xl">
          My Skills
        </h2>

        {/* Skill Categories */}
        {categories.map(category => (
          <div key={category} className="mt-12">
            <h3
              className="mb-7 text-xl font-semibold"
              style={{ color: 'var(--portfolio-accent, #d5a85c)' }}
            >
              {category}
            </h3>

            <div className="grid gap-8 sm:grid-cols-2">
              {skills
                .filter(skill => skill.category === category)
                .map(skill => (
                  <motion.div
                    key={skill.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                  >
                    {/* Skill Name and Percentage */}
                    <div className="mb-3 flex justify-between gap-4">
                      <span className="font-medium">
                        {skill.name}
                      </span>

                      <span
                        className="font-semibold"
                        style={{
                          color: 'var(--portfolio-accent, #d5a85c)',
                        }}
                      >
                        {skill.proficiency}%
                      </span>
                    </div>

                    {/* Progress Bar Background */}
                    <div
                      className="h-2 overflow-hidden rounded-full"
                      style={{
                        backgroundColor: 'var(--portfolio-text, #e8eaf0)',
                        opacity: 0.15,
                      }}
                    >
                      {/* Animated Progress */}
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{
                          width: `${skill.proficiency}%`,
                        }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 1,
                          ease: 'easeOut',
                        }}
                        className="h-full rounded-full"
                        style={{
                          backgroundColor: 'var(--portfolio-accent, #d5a85c)',
                        }}
                      />
                    </div>
                  </motion.div>
                ))}
            </div>
          </div>
        ))}

        {/* Empty State */}
        {skills.length === 0 && (
          <p className="mt-10 opacity-60">
            No skills have been added yet.
          </p>
        )}
      </div>
    </section>
  )
}