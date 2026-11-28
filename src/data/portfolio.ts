import type { PortfolioData } from '../types/portfolio'

export const initialPortfolio: PortfolioData = {
  profile: {
    name: 'Portfolio Owner',
    designation: 'Creative Professional',
    tagline: 'Turning ideas into meaningful digital experiences.',
    profileImage: 'https://placehold.co/600x750/20232d/ffffff?text=Profile+Photo',
    aboutImage: 'https://placehold.co/600x750/20232d/ffffff?text=About+Photo',
    email: 'hello@example.com',
    phone: '+94 00 000 0000',
    location: 'Sri Lanka',
    cvUrl: '#',
  },

  about: 'Welcome to my personal portfolio. This section introduces my background, interests, experience and professional journey.',

  skills: [
    { id: '1', name: 'Creative Thinking', category: 'Professional', proficiency: 90 },
    { id: '2', name: 'Communication', category: 'Professional', proficiency: 85 },
    { id: '3', name: 'Project Management', category: 'Professional', proficiency: 80 },
    { id: '4', name: 'Digital Technology', category: 'Technical', proficiency: 85 },
  ],

  education: [
    {
      id: '1',
      institution: 'University / Institution',
      qualification: 'Academic Qualification',
      period: '2022 - 2026',
      description: 'Add the details of the qualification here.',
    },
  ],

  experience: [
    {
      id: '1',
      company: 'Company Name',
      position: 'Professional Position',
      period: '2025 - Present',
      description: 'Add professional experience and responsibilities here.',
    },
  ],

  projects: [
    {
      id: '1',
      title: 'Featured Project',
      category: 'Development',
      description: 'A description of this project and its key features.',
      image: 'https://placehold.co/800x500/20232d/ffffff?text=Project+Preview',
      technologies: ['Technology 1', 'Technology 2'],
      projectUrl: '#',
      githubUrl: '#',
      featured: true,
    },
  ],

  socialLinks: [
    { id: '1', platform: 'LinkedIn', url: '#' },
    { id: '2', platform: 'GitHub', url: '#' },
    { id: '3', platform: 'Instagram', url: '#' },
  ],

  sections: [
    { id: 'hero', title: 'Home', visible: true, displayOrder: 1 },
    { id: 'about', title: 'About', visible: true, displayOrder: 2 },
    { id: 'skills', title: 'Skills', visible: true, displayOrder: 3 },
    { id: 'resume', title: 'Resume', visible: true, displayOrder: 4 },
    { id: 'projects', title: 'Portfolio', visible: true, displayOrder: 5 },
    { id: 'contact', title: 'Contact', visible: true, displayOrder: 6 },
  ],

  layout: {
    primaryColor: '#101116',
    backgroundColor: '#101116',
    textColor: '#e8eaf0',
    accentColor: '#d5a85c',
    fontFamily: 'Inter',
    heroLayout: 'split',
    containerWidth: '1200px',
  },
}