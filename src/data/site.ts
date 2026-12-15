// Everything about *you* lives here. Edit this file to change the intro,
// About section and footer. Anything marked TODO is placeholder text.

export const site = {
  // Your Name (real name): the big heading, the footer and tab titles.
  name: 'Brady Gallagher',
  // Your Display Name: the name the site goes by (header logo, whoami line).
  displayName: 'arktys',
  // Your Handle: your account name elsewhere, shown as @arktys999 in About.
  handle: 'arktys999',
  // Typed out after `$ whoami` in the intro.
  tagline: 'cybersecurity student · home lab tinkerer · IT support · photographer',
  intro:
    'Cybersecurity student at Clark College building home labs, games, and more! Currently looking for security internships.',
  // One line under the heading on the Project Index (the "Projects" page).
  projectIndexIntro: "Everything I've built, broken and photographed. Check out the different tabs for different types of projects!",
  email: 'hello@arktys.dev',
  // Shown above your email in the contact section.
  availability: 'Open to IT positions, internships and entry-level security roles.',
  // Put the public version of your résumé (no phone or street address) at public/resume.pdf
  resume: '/resume.pdf',
};

export const about = {
  bio: [
    'My journey into information security starts when I was in 3rd grade. In the 3rd grade, I started making games with an MIT app called Scratch. However, I got bored of using block code to make games and decided to move to a real programming language. I started programming with python in the fourth grade and I fully completed an online python course when I was in 5th grade. Eventually I had to decide wether I was going to go to school for computer science or cybersecurity. With AI on the horizon, I ended up choosing cybersecurity and I have not regretted it!',
    'Outside of security, I love programming. I have a lot of videogame-related projects that are not coded using AI. I also really enjoy fixing old computers and building my homelab. Aside from computers, I enjoy many hobbies like disc golfing and skating!',
  ],
  skills: [
    { group: 'Security', items: ['Network segmentation', 'Log analysis', 'Linux hardening'] },
    { group: 'Tools', items: ['Wireshark', 'Nmap', 'pfSense', 'Proxmox'] },
    { group: 'Code', items: ['Python', 'Java', "Agentic Coding"] },
  ],
  certifications: [
    { name: 'CompTIA A+', status: 'earned' as const },
    { name: 'CompTIA Network+', status: 'in-progress' as const },
    { name: 'CompTIA Security+', status: 'in-progress' as const }
  ],
  education: [{ school: 'Clark College', detail: 'BAS in Cybersecurity expected Spring 2027' }],
  // Your Profile Photo: put a square image named profile.jpg (or .png / .webp)
  // in src/content/homepage/assets/. No file there means no photo is shown.
  profilePhotoAlt: 'A portrait of Arktys on a sunny day',
};

// Profile Links (see GLOSSARY.md): your accounts elsewhere, shown once in the footer.
export const profileLinks = [
  { label: 'github', url: 'https://github.com/arktys999' },
  { label: 'linkedin', url: 'https://www.linkedin.com/in/brady-gallagher-a64379389' }
];
