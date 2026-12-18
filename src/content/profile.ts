/** Resume facts live here. Keep titles, dates, and bullets in sync with the PDF. */
export const profile = {
  name: 'Evan Inrig',
  tagline: 'Computer science & data science.',
  email: 'inrig003@gmail.com',
  github: 'https://github.com/evancurls',
  linkedin: 'https://www.linkedin.com/in/evaninrig',
  // Add a file under public/ and set this to './your-photo.jpg' when ready.
  photo: null as string | null,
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
      'Built player and team mappings across two large-scale sport databases using shared keys for cross-system communication.',
      'Entered and validated live roster data over play-by-play feeds, ensured data integrity was accurate before reaching clients.',
      'Reduced support tickets to a single case over the course of the internship through rigorous quality checks.',
    ],
  },
  {
    title: 'iOS App Developer',
    organization: 'Pepperdine University',
    dates: 'March 2025 - May 2026',
    bullets: [
      'Contributed to Slopes, a teaching tool and iOS app published to the App Store.',
      'Spearheaded a new integration of UIKit and SwiftUI, enhancing app performance and user satisfaction by over 30%.',
      'Refactored cross-functional architecture to SwiftUI via Git, enabling future feature expansion and improved maintainability.',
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
      'Built and maintained data validation pipelines in Microsoft SQL Server across an organization-wide database: dozens of tables, thousands of columns, and the full historical student record.',
      'Restructured data visualizations in Power BI across school reports, managing sophisticated datasets with clean, integrated visuals.',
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
  { label: 'Tools & Frameworks', value: 'Git, SwiftUI, UIKit, Pandas, NumPy, Docker (basic), Linux, Bash, React, Node, RESTful API' },
  { label: 'Data(bases) & ML', value: 'SQL (Microsoft SQL Server), PyTorch, scikit-learn, OpenCV, YOLO, U-Net, PostgreSQL' },
  { label: 'Cloud', value: 'AWS Certified Cloud Practitioner (In Progress, Expected Winter 2026)' },
  { label: 'Visualization and BI', value: 'Power BI' },
]
