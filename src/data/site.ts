// Everything about *you* lives here. Edit this file to change the intro,
// About section and footer. Anything marked TODO is placeholder text.

export const site = {
  name: 'Brady Gallagher',
  handle: 'arktys',
  // Typed out after `$ whoami` in the intro.
  tagline: 'cybersecurity student · home lab tinkerer · game dev · photographer',
  intro:
    'Cybersecurity student at Clark College building home labs, games and photo series. Looking for security internships.',
  // One line under the heading on the Project Index (the "Projects" page).
  projectIndexIntro: "TODO: e.g. Everything I've built, broken and photographed.",
  email: 'hello@arktys.dev',
  // Shown above your email in the contact section.
  availability: 'TODO: e.g. Open to internships and entry-level security roles.',
  // Put the public version of your résumé (no phone or street address) at public/resume.pdf
  resume: '/resume.pdf',
};

export const about = {
  bio: [
    'TODO: a short paragraph about who you are and how you got into security.',
    'TODO: a second paragraph on what you enjoy outside security: games, photography, and why they matter to you.',
  ],
  skills: [
    { group: 'Security', items: ['Network segmentation', 'Log analysis', 'Linux hardening'] },
    { group: 'Tools', items: ['Wireshark', 'Nmap', 'pfSense', 'Proxmox'] },
    { group: 'Code', items: ['Python', 'Bash', 'GDScript'] },
  ],
  certifications: [
    { name: 'CompTIA A+', status: 'earned' as const },
    { name: 'CompTIA Network+', status: 'in-progress' as const },
    { name: 'CompTIA Security+', status: 'in-progress' as const }
  ],
  education: [{ school: 'Clark College', detail: 'BAS in Cybersecurity expected Spring 2027' }],
  // Your Profile Photo: put a square image named profile.jpg (or .png / .webp)
  // in src/content/homepage/assets/. No file there means no photo is shown.
  profilePhotoAlt: 'TODO: e.g. Portrait of Brady smiling outdoors',
};

// Profile Links (see GLOSSARY.md): your accounts elsewhere, shown once in the footer.
export const profileLinks = [
  { label: 'github', url: '#' }, // TODO
  { label: 'linkedin', url: '#' }, // TODO
  { label: 'tryhackme', url: '#' }, // TODO
  { label: 'itch.io', url: '#' }, // TODO
  { label: 'photography', url: '#' }, // TODO
];
