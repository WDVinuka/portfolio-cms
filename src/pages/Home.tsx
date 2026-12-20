import {
  useEffect,
  useState,
  type ReactNode,
  type CSSProperties,
} from 'react'

import type { PortfolioData } from '../types/portfolio'
import { initialPortfolio } from '../data/portfolio'
import { supabase } from '../lib/supabase'

import Navbar from '../components/public/Navbar'
import Hero from '../components/public/Hero'
import About from '../components/public/About'
import Skills from '../components/public/Skills'
import Resume from '../components/public/Resume'
import Projects from '../components/public/Projects'
import Contact from '../components/public/Contact'
import Footer from '../components/public/Footer'

export default function Home() {
  const [data, setData] = useState<PortfolioData>(initialPortfolio)

  // Category cover images
  const [categoryCovers, setCategoryCovers] = useState({
    photography: '',
    cinematography: '',
  })

  useEffect(() => {
    let isMounted = true

    const loadPortfolioData = async () => {
      // Load profile information
      const { data: profile, error: profileError } = await supabase
        .from('profile')
        .select('*')
        .limit(1)
        .maybeSingle()

      if (profileError) {
        console.error(
          'Unable to load portfolio profile:',
          profileError.message,
        )
      }

      // Load About Me content
      const { data: about, error: aboutError } = await supabase
        .from('about')
        .select('id, content')
        .limit(1)
        .maybeSingle()

      if (aboutError) {
        console.error(
          'Unable to load About Me content:',
          aboutError.message,
        )
      }

      // Load visible skills
      const { data: skills, error: skillsError } = await supabase
        .from('skills')
        .select('id, name, category, proficiency')
        .eq('is_visible', true)
        .order('display_order', { ascending: true })

      if (skillsError) {
        console.error(
          'Unable to load skills:',
          skillsError.message,
        )
      }

      // Load visible education records
      const { data: education, error: educationError } = await supabase
        .from('education')
        .select('id, institution, qualification, period, description')
        .eq('is_visible', true)
        .order('display_order', { ascending: true })

      if (educationError) {
        console.error(
          'Unable to load education:',
          educationError.message,
        )
      }

      // Load visible experience records
      const { data: experience, error: experienceError } = await supabase
        .from('experience')
        .select('id, company, position, period, description')
        .eq('is_visible', true)
        .order('display_order', { ascending: true })

      if (experienceError) {
        console.error(
          'Unable to load experience:',
          experienceError.message,
        )
      }

      // Load visible projects
      const { data: projects, error: projectsError } = await supabase
        .from('projects')
        .select(
          'id, title, category, description, image, technologies, project_url, github_url, featured',
        )
        .eq('is_visible', true)
        .order('display_order', { ascending: true })

      if (projectsError) {
        console.error(
          'Unable to load projects:',
          projectsError.message,
        )
      }

      // Load appearance settings and category cover images
      const { data: appearance, error: appearanceError } = await supabase
        .from('site_settings')
        .select(
          'primary_color, background_color, text_color, accent_color, font_family, hero_layout, container_width, photography_cover_image, cinematography_cover_image',
        )
        .limit(1)
        .maybeSingle()

      if (appearanceError) {
        console.error(
          'Unable to load appearance settings:',
          appearanceError.message,
        )
      }

      // Load visible social links
      const { data: socialLinks, error: socialLinksError } = await supabase
        .from('social_links')
        .select('id, platform, url')
        .eq('is_visible', true)
        .order('display_order', { ascending: true })

      if (socialLinksError) {
        console.error(
          'Unable to load social links:',
          socialLinksError.message,
        )
      }

      // Load public section settings
      const { data: sections, error: sectionsError } = await supabase
        .from('sections')
        .select('id, section_key, title, is_visible, display_order')
        .order('display_order', { ascending: true })

      if (sectionsError) {
        console.error(
          'Unable to load sections:',
          sectionsError.message,
        )
      }

      // Do not update state if the component has unmounted
      if (!isMounted) return

      // Update category cover images
      if (!appearanceError && appearance) {
        setCategoryCovers({
          photography: appearance.photography_cover_image ?? '',
          cinematography:
            appearance.cinematography_cover_image ?? '',
        })
      }

      // Update portfolio data
      setData(current => ({
        ...current,

        // Profile information
        profile: profile
          ? {
              ...current.profile,
              name: profile.name ?? current.profile.name,
              designation:
                profile.designation ?? current.profile.designation,
              tagline: profile.tagline ?? current.profile.tagline,
              profileImage:
                profile.profile_image ?? current.profile.profileImage,
              aboutImage:
                profile.about_image ?? current.profile.aboutImage,
              email: profile.email ?? current.profile.email,
              phone: profile.phone ?? current.profile.phone,
              location: profile.location ?? current.profile.location,
              cvUrl: profile.cv_url ?? current.profile.cvUrl,
            }
          : current.profile,

        // About Me
        about: aboutError
          ? current.about
          : about?.content ?? current.about,

        // Skills
        skills: skillsError
          ? current.skills
          : (skills ?? []).map(skill => ({
              id: skill.id,
              name: skill.name,
              category: skill.category,
              proficiency: skill.proficiency,
            })),

        // Education
        education: educationError
          ? current.education
          : (education ?? []).map(item => ({
              id: item.id,
              institution: item.institution,
              qualification: item.qualification,
              period: item.period,
              description: item.description ?? '',
            })),

        // Experience
        experience: experienceError
          ? current.experience
          : (experience ?? []).map(item => ({
              id: item.id,
              company: item.company,
              position: item.position,
              period: item.period,
              description: item.description ?? '',
            })),

        // Projects
        projects: projectsError
          ? current.projects
          : (projects ?? []).map(project => ({
              id: project.id,
              title: project.title,
              category: project.category,
              description: project.description,
              image: project.image,
              technologies: project.technologies ?? [],
              projectUrl: project.project_url ?? '#',
              githubUrl: project.github_url ?? '#',
              featured: project.featured ?? false,
            })),

        // Social links
        socialLinks: socialLinksError
          ? current.socialLinks
          : (socialLinks ?? []).map(link => ({
              id: link.id,
              platform: link.platform,
              url: link.url,
            })),

        // Section settings
        sections: sectionsError || !sections?.length
          ? current.sections
          : sections.map(section => ({
              id: section.section_key,
              title: section.title,
              visible: section.is_visible,
              displayOrder: section.display_order,
            })),

        // Appearance settings
        layout: appearanceError || !appearance
          ? current.layout
          : {
              primaryColor:
                appearance.primary_color ??
                current.layout.primaryColor,
              backgroundColor:
                appearance.background_color ??
                current.layout.backgroundColor,
              textColor:
                appearance.text_color ??
                current.layout.textColor,
              accentColor:
                appearance.accent_color ??
                current.layout.accentColor,
              fontFamily:
                appearance.font_family ??
                current.layout.fontFamily,
              heroLayout:
                appearance.hero_layout ??
                current.layout.heroLayout,
              containerWidth:
                appearance.container_width ??
                current.layout.containerWidth,
            },
      }))
    }

    void loadPortfolioData()

    return () => {
      isMounted = false
    }
  }, [])

  // Public portfolio sections
  const sectionComponents: Record<string, ReactNode> = {
    hero: (
      <Hero
        profile={data.profile}
        socialLinks={data.socialLinks}
        heroLayout={data.layout.heroLayout}
      />
    ),

    about: (
      <About
        profile={data.profile}
        about={data.about}
      />
    ),

    skills: <Skills skills={data.skills} />,

    resume: (
      <Resume
        education={data.education}
        experience={data.experience}
      />
    ),

    // Projects with dedicated category cover images
    projects: (
      <Projects
        projects={data.projects}
        photographyCoverImage={categoryCovers.photography}
        cinematographyCoverImage={categoryCovers.cinematography}
      />
    ),

    contact: <Contact profile={data.profile} />,
  }

  // Sort and display visible sections
  const orderedSections = [...data.sections]
    .filter(section => section.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder)

  // Apply appearance settings to the public portfolio
  const portfolioStyles = {
    '--portfolio-primary': data.layout.primaryColor,
    '--portfolio-background': data.layout.backgroundColor,
    '--portfolio-text': data.layout.textColor,
    '--portfolio-accent': data.layout.accentColor,
    '--portfolio-font': data.layout.fontFamily,
    '--portfolio-width': data.layout.containerWidth,
    backgroundColor: data.layout.backgroundColor,
    color: data.layout.textColor,
    fontFamily: data.layout.fontFamily,
    minHeight: '100vh',
  } as CSSProperties

  return (
    <main style={portfolioStyles}>
      <Navbar
        profile={data.profile}
        sections={data.sections}
      />

      {orderedSections.map(section => (
        <div key={section.id}>
          {sectionComponents[section.id]}
        </div>
      ))}

      <Footer
        profile={data.profile}
        socialLinks={data.socialLinks}
      />
    </main>
  )
}