export interface Profile {
  name: string
  designation: string
  tagline: string
  profileImage: string
  aboutImage: string
  email: string
  phone: string
  location: string
  cvUrl: string
}

export interface Skill {
  id: string
  name: string
  category: string
  proficiency: number
}

export interface Education {
  id: string
  institution: string
  qualification: string
  period: string
  description: string
}

export interface Experience {
  id: string
  company: string
  position: string
  period: string
  description: string
}

export interface Project {
  id: string
  title: string
  category: string
  description: string
  image: string
  technologies: string[]
  projectUrl: string
  githubUrl: string
  featured: boolean
}

export interface SocialLink {
  id: string
  platform: string
  url: string
}

export interface SectionSettings {
  id: string
  title: string
  visible: boolean
  displayOrder: number
}

export interface LayoutSettings {
  primaryColor: string
  backgroundColor: string
  textColor: string
  accentColor: string
  fontFamily: string
  heroLayout: string
  containerWidth: string
}

export interface PortfolioData {
  profile: Profile
  about: string
  skills: Skill[]
  education: Education[]
  experience: Experience[]
  projects: Project[]
  socialLinks: SocialLink[]
  sections: SectionSettings[]
  layout: LayoutSettings
}