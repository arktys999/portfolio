// The Public Résumé's own content (see GLOSSARY.md). Everything the site
// already knows (your Name, email, Profile Links, education, skills and
// certifications) comes from site.ts, so change those there.
//
// Make the PDF with `npm run resume` (writes public/resume.pdf). To see your
// edits live while you write, run `PORTFOLIO_RESUME=1 npm run dev` and open
// http://localhost:4321/resume-template/
//
// Never put your phone number or street address in this file: it's public.
// Anything marked TODO is placeholder text.

export interface ResumeProject {
  /** The Project's folder name in src/content/projects/, e.g. 'cbas371-project'. */
  id: string;
  /** 1–2 short lines in your own words: what you did and what came of it. */
  bullets: string[];
}

export interface ResumeExperience {
  role: string;
  organization: string;
  /** Shown as written, e.g. 'Jun 2025 – Present'. */
  dates: string;
  bullets: string[];
}

export const resume = {
  // The Projects to list, in this order. Their title, tools and Project Page
  // link come from each Project's index.md.
  projects: [
    {
      id: 'cbas371-project',
      bullets: [
        'TODO: what you did, e.g. "Captured a WPA2 four-way handshake and ran a dictionary attack with hashcat."',
        'TODO: what came of it or what it showed.',
      ],
    },
  ] satisfies ResumeProject[],

  // Jobs, volunteering, clubs, newest first. Leave the list empty ([]) and the
  // Experience section disappears.
  experience: [
    {
      role: 'TODO: Role',
      organization: 'TODO: Organization',
      dates: 'TODO: Mon YYYY – Present',
      bullets: ['TODO: one line on what you did there.'],
    },
  ] satisfies ResumeExperience[],
};
