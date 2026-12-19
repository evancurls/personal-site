/** Resume facts live here. Keep titles, dates, and bullets in sync with the PDF. */
export const profile = {
  name: 'Evan Inrig',
  tagline: 'Masters CS at USC.',
  email: 'evaninrig@gmail.com',
  github: 'https://github.com/evancurls',
  linkedin: 'https://www.linkedin.com/in/evaninrig',
  // Add a file under public/ and set this to './your-photo.jpg' when ready.
  photo: './profile.jpg',
  photoAlt: 'Portrait of Evan Inrig',
  resumeFile: './resume.pdf',
  copyrightStart: 2026,
}

export const experience = [
  {
    title: 'Sports Data Intern',
    organization: 'StatsPerform',
    dates: 'June 2025 - August 2026',
    bullets: [
      'Entered 120+ college-basketball rosters covering 1,500+ player records and established or refined 12+ college-football rosters covering 1,200+ player records.',
      'Created 250+ of 300-500 reviewed mappings and reconciled daily MLB feeds for 1+ month, directly correcting 200+ production-data discrepancies without an error-driven client ticket.',
    ],
  },
  {
    title: 'iOS App Developer',
    organization: 'Pepperdine University',
    dates: 'March 2025 - May 2026',
    bullets: [
      'Authored 1,000+ lines of Swift across four shipped screens, using SwiftUI representable wrappers to integrate interactive graphs, animations, user input, and persistent settings with legacy UIKit/Objective-C components.',
      'Resolved four major and approximately six smaller iOS 26 Liquid Glass regressions; verified fixes with simulator and interaction testing, crash monitoring, and a production-build check.',
    ],
  },
  {
    title: 'Computer Science Division Tutor/TA',
    organization: 'Malibu, CA',
    dates: 'January 2026 - April 2026',
    bullets: [
      'Provided tutoring and instructional support covering all computer science courses within the division.',
    ],
  },
  {
    title: 'Data Analyst Business Intelligence Intern',
    organization: 'Pepperdine University',
    dates: 'August 2024 - March 2025',
    bullets: [
      'Built three production Power BI reports with 18+ pages using SQL joins, temporary tables, subqueries, aggregations, and PowerQuery, helping phase out 5-8 outdated reports.',
      'Reformatted 10+ reports for accessible navigation and presented at three meetings; identified, corrected, and validated source logic before inaccurate admissions metrics reached production.',
    ],
  },
]

export const education = [
  {
    school: 'University of Southern California',
    location: 'Los Angeles, CA',
    dates: 'August 2026 - April 2028',
    degree: 'Masters in Computer Science (Data Science)',
    details: '',
  },
  {
    school: 'Pepperdine University',
    location: 'Malibu, CA',
    dates: 'August 2022 - April 2026',
    degree: 'Bachelor of Science in Computer Science and Mathematics',
    details: 'Outstanding Student in Computer Science, Dean’s List, Tuition Exchange Scholarship, GPA: 3.85',
  },
]

export const publications = [
  'Evan Inrig and Yixin Tan. “YOLOv8-Based Detection and Classification of Plant Cells in Light Micrographs.” In Proceedings of the International Symposium on Visual Computing. Springer, 2026.',
  'Evan Inrig and Benjamin Lucas. Tipping Points in Crayfish Management: Exploring Population Dynamics with the Bifurcations Activity in Slopes. Joint Mathematics Meetings, Washington DC, January 6, 2025. Poster Presentation.',
]

export const skills = [
  { label: 'Programming Languages', value: 'Python, Java, Swift, C++, JavaScript' },
  { label: 'Software Engineering', value: 'Data Structures & Algorithms, Object-Oriented Design, Version Control' },
  { label: 'Tools & Frameworks', value: 'Git, SwiftUI, UIKit, Pandas, NumPy, PyTorch, React, Node, RESTful API' },
  { label: 'Data(bases) & ML', value: 'SQL (Microsoft SQL Server), PyTorch, scikit-learn, OpenCV, YOLO, U-Net, PostgreSQL' },
  { label: 'Visualization and BI', value: 'Power BI' },
]
