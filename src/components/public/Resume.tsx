import { motion } from 'motion/react'
import type { Education, Experience } from '../../types/portfolio'

interface Props {
  education: Education[]
  experience: Experience[]
}

export default function Resume({ education, experience }: Props) {
  return (
    <section
      id="resume"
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
          My journey
        </p>

        <h2 className="mt-4 text-4xl font-bold sm:text-5xl">
          Resume
        </h2>

        <div className="mt-14 grid gap-14 md:grid-cols-2">
          {/* Education */}
          <div>
            <h3 className="mb-8 text-2xl font-semibold">
              Education
            </h3>

            {education.map(item => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="mb-8 border-l-2 pl-6"
                style={{
                  borderColor: 'var(--portfolio-accent, #d5a85c)',
                }}
              >
                <span
                  className="text-sm font-medium"
                  style={{ color: 'var(--portfolio-accent, #d5a85c)' }}
                >
                  {item.period}
                </span>

                <h4 className="mt-2 text-xl font-semibold">
                  {item.qualification}
                </h4>

                <p className="mt-2 opacity-70">
                  {item.institution}
                </p>

                {item.description && (
                  <p className="mt-3 leading-7 opacity-60">
                    {item.description}
                  </p>
                )}
              </motion.div>
            ))}

            {education.length === 0 && (
              <p className="opacity-60">
                No education records have been added yet.
              </p>
            )}
          </div>

          {/* Experience */}
          <div>
            <h3 className="mb-8 text-2xl font-semibold">
              Experience
            </h3>

            {experience.map(item => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="mb-8 border-l-2 pl-6"
                style={{
                  borderColor: 'var(--portfolio-accent, #d5a85c)',
                }}
              >
                <span
                  className="text-sm font-medium"
                  style={{ color: 'var(--portfolio-accent, #d5a85c)' }}
                >
                  {item.period}
                </span>

                <h4 className="mt-2 text-xl font-semibold">
                  {item.position}
                </h4>

                <p className="mt-2 opacity-70">
                  {item.company}
                </p>

                {item.description && (
                  <p className="mt-3 leading-7 opacity-60">
                    {item.description}
                  </p>
                )}
              </motion.div>
            ))}

            {experience.length === 0 && (
              <p className="opacity-60">
                No experience records have been added yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}