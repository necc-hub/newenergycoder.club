import { maintainers, sigMaintainers, earlyFounders, developers, designers, contributors } from '../constants/team';
import { Translations } from '../types/translations';
import { learningTranslations } from '../constants/learning';
import { enSponsorCasesTranslations } from '../constants/sponsorCasesEn';

export const enTranslations: Translations = {
  join: {
    form: {
      title: 'Join New Energy Coder Club',
      subtitle: 'Fill out this form to become a member of our community',
      basicInfo: {
        title: 'Basic Information',
        description: 'Please provide your basic contact information',
        name: 'Full Name',
        email: 'Email Address',
        phone: 'Phone Number',
        organization: 'Organization/Company',
        namePlaceholder: 'Enter your full name',
        emailPlaceholder: 'Enter your email address',
        phonePlaceholder: 'Enter your phone number',
        organizationPlaceholder: 'Enter your organization or company'
      },
      roleInfo: {
        title: 'Role Information',
        description: 'Tell us about your professional background',
        role: 'Role',
        rolePlaceholder: 'Enter your role',
        experience: 'Experience',
        experiencePlaceholder: 'Describe your experience',
        identityLabel: 'Identity',
        student: 'Student',
        professional: 'Professional',
        freelancer: 'Freelancer',
        other: 'Other'
      },
      techStack: {
        title: 'Technical Skills',
        description: 'Select your areas of expertise',
        frontend: 'Frontend Development',
        backend: 'Backend Development',
        embedded: 'Embedded Systems',
        ai: 'AI/Machine Learning',
        other: 'Other',
        otherPlaceholder: 'Specify other skills',
        options: ['Frontend', 'Backend', 'Mobile', 'AI/ML', 'DevOps', 'Data Science']
      },
      experience: {
        title: 'Experience & Motivation',
        description: 'Share your background and goals',
        motivation: 'Motivation',
        motivationPlaceholder: 'Why do you want to join?',
        experienceLabel: 'Technical Experience',
        motivationLabel: 'Motivation',
        contributionLabel: 'Expected Contribution',
        experiencePlaceholder: 'Describe your technical background',
        contributionPlaceholder: 'How do you plan to contribute?'
      },
      timeExpectation: {
        title: 'Time Commitment',
        description: 'Help us understand your availability',
        expectationsLabel: 'Expectations',
        expectationsPlaceholder: 'What do you expect from the club?',
        availabilityLabel: 'Weekly Availability (hours)',
        selectPlaceholder: 'Select your availability',
        option1to2: '1-2 hours',
        option3to5: '3-5 hours',
        option6to10: '6-10 hours',
        option10plus: '10+ hours'
      },
      submit: {
        button: 'Submit Application',
        submitting: 'Submitting...',
        success: 'Application Submitted',
        successMessage: 'Thank you for your application! We will review it and get back to you soon.',
        error: 'Submission Failed',
        errorMessage: 'There was an error submitting your application. Please try again.',
        consentPrefix: 'I have read and agree to the ',
        consentLink: 'Privacy Policy',
        consentSuffix: ', and allow the club to process the information above (name, email, phone, organization, tech stack, etc.) for review and contact purposes.',
        consentRequired: 'Please agree to the Privacy Policy first'
      }
    }
  },
  nav: {
    home: 'Home',
    team: 'Team',
    sponsors: 'Sponsorship Cases',
    alumni: 'Alumni',
    timeline: 'Timeline',
    engineering: 'Engineering',
    projects: 'Projects',
    innovation: 'Innovation Results',
    events: 'Events',
    resources: 'Resources',
    contact: 'Contact',
    gallery: 'Gallery',
    login: 'Log in',
    logout: 'Log out',
    joinClub: 'Join Club',
    dashboard: 'Dashboard',
    learning: 'Learn',
  },
  gallery: {
    title: 'Gallery',
    description: 'Capturing the moments of the NEC robotics community at ROBOCON competitions and beyond, where code meets machinery.',
    allAlbums: 'All Albums',
    photoCount: 'photos',
    openLightbox: 'View Full Size',
    closeLightbox: 'Close',
    previousPhoto: 'Previous',
    nextPhoto: 'Next',
    loading: 'Loading...',
    loadError: 'Failed to load image',
    noPhotos: 'No photos yet',
    backToAlbums: 'Back to Albums',
    viewCloudAlbum: 'View Cloud Album',
    videosTitle: 'Venue Videos',
    videosDescription: 'On-site footage from the ROBOCON 2026 national competition.'
  },
  hero: {
    tagline: 'From broke student stipend to competition robots',
    title: 'Code is born on the',
    titleHighlight: 'engineering floor',
    description: 'Join a community of developers passionate about creating innovative software solutions for renewable energy, sustainability, and a greener tomorrow.',
    joinCommunity: 'Explore Open Source',
    viewGithub: 'View on Gitee',
    scanQRTitle: 'New here? Scan to connect',
    scanQRDesc: 'Scan with WeChat to add our community buddy (note your name + school/field)',
    morphWords: ['Open Source', 'Green Energy Tech', 'Robotics Engineering', 'Embedded Systems', 'AI Pair Programming'],
    codingWorkshops: 'Coding Workshops',
    codingWorkshopsDesc: 'Weekly sessions to learn sustainable tech development',
    innovationProjects: 'Innovation Projects',
    innovationProjectsDesc: 'Collaborate on open-source green energy solutions',
    industryConnections: 'Industry Connections',
    industryConnectionsDesc: 'Network with leading energy sector professionals',
    stats: {
      commits: { value: 1351, suffix: '+', label: 'Commits' },
      contributors: { value: 45, suffix: '+', label: 'Contributors' },
      projects: { value: 15, suffix: '', label: 'Open Source Projects' }
    },
    techStack: ['Embedded C/C++', 'ROS/ROS2', 'Mechanical Design', 'Python', 'STM32', 'Machine Vision', 'PCB Design']
  },
  about: {
    title: 'About Our Club',
    paragraph1: 'New Energy Coder Club (NEC) is a hands-on technical community of student developers and engineers. We work on real engineering problems across robotics, embedded systems, energy monitoring, and edge computing: from 48V power architecture design to local-first 3D solar array visualization, from ROBOCON robot competitions to open-source hardware drivers. We believe the best sustainable-technology education happens where circuit boards, code, and real data meet.',
    learnMore: 'Learn More About Us',
    projectOrigin: {
      title: 'Open Source Repository',
      description: 'Code, docs, and collaboration',
      content: 'All NEC practices revolve around our Gitee open-source repository. From the first all-nighter competition proposal in 2024 to today\'s projects spanning robotics, embedded systems, and energy monitoring, we turn every engineering experience into reusable code, documentation, and training materials. Feel free to visit the repository, check the implementations, open issues, or submit PRs.'
    },
    phase2: {
      title: 'Phase 2: Engineering Depth',
      description: 'From a single project to multi-stack parallel development',
      content: 'Building on early projects, we are pushing deeper into engineering: deploying edge-computing nodes in microgrids, real-time control algorithms for robotic scenes, local-first renewable-energy data visualization, and the full mechanical-electronic-visual pipeline for ROBOCON. All outcomes are open-sourced on Gitee — feel free to browse the code, open issues, or submit PRs.',
      viewRepos: 'Browse Gitee Repositories'
    },
    contributing: {
      title: 'Contributing Guidelines',
      description: 'We welcome contributions from developers of all skill levels who share our passion for sustainable technology.',
      howToContribute: 'How to Contribute',
      steps: [
        'Fork the repository and create a new branch for your feature',
        'Follow our coding standards and best practices',
        'Write comprehensive tests for your code',
        'Submit a pull request with a clear description',
        'Participate in code review discussions'
      ],
      codeOfConduct: 'Please follow our Code of Conduct to maintain a welcoming environment for all contributors.',
      reportIssues: 'Report bugs and suggest features through our issue tracker.',
      submitPR: 'Submit pull requests following our contribution workflow.'
    },
    license: {
      title: 'Open Source License',
      description: 'Our projects are released under open source licenses to promote collaboration and innovation.',
      openSource: 'We believe in the power of open source to drive sustainable technology forward.',
      permissions: [
        'Commercial use',
        'Modification',
        'Distribution',
        'Private use'
      ],
      limitations: [
        'Liability',
        'Warranty'
      ],
      conditions: [
        'License and copyright notice',
        'State changes',
        'Disclose source'
      ]
    }
  },
  manifesto: {
    title: 'Our Manifesto',
    p1: 'We met where code meets dreams — students debugging late into the night, developers in pursuit of elegance, and believers in sustainable technology obsessed with one question: how to make the world more efficient and cleaner.',
    p2DifferentLabel: 'We are different',
    p2Different: 'Majors, backgrounds — even our favorite programming languages may differ.',
    p2SameLabel: 'We are the same',
    p2Same: 'We believe in tech for good, in the power of youth, and that sustainability is not a choice, but a must.',
    p3: 'Here, curiosity is the passport and practice the common tongue. We are not just building products — we are building the greener, fairer, smarter future we believe in.',
    slogan: 'We are a verb.'
  },
  team: {
    title: 'Who Are We?',
    shortDescription: 'Meet the people building the community — current maintainers, SIG maintainers, early founders, developers, designers, and contributors.',
    description: 'We are a group meeting at the intersection of code and dreams. There are students debugging late at night, developers chasing elegance, and sustainability believers obsessed with "how to make the world more efficient and cleaner". We differ — in majors, backgrounds, and even the programming languages we love. Yet we are the same — we believe in technology for good, in the power of youth, and that sustainability is not a choice but a necessity. Here, curiosity is a passport and practice is the common language. We are not only building products; we are building a greener, fairer, and smarter future. We are a verb in action.',
    maintainerTitle: 'Current Maintainers',
    sigMaintainerTitle: 'SIG Maintainers',
    earlyFounderTitle: 'Early Founders',
    developerTitle: 'Developer',
    designerTitle: 'Designer',
    contributorTitle: 'Contributor',
    sponsorTitle: 'Sponsor',
    viewFullTeam: 'View Full Team',
    teamPhoto: 'Team Photo',
    analytics: {
      title: 'Team Analytics',
      description: 'Team composition analysis based on commits across all Gitee and GitHub branches',
      totalMembers: 'Total Members',
      activeContributors: 'Active Contributors',
      giteeReference: 'Reference: Gitee project contributor page',
      lastUpdated: 'Last Updated',
      roleDistribution: 'Role Distribution',
      contributionStats: 'Contribution Statistics',
      showAllContributors: 'Show all {count}',
      collapseContributors: 'Collapse',
      mainResponsibilities: 'Main Responsibilities',
      maintainerResponsibilities: 'Project management, code review, technical decisions',
      sigMaintainerResponsibilities: 'Technical direction ownership, task breakdown, and group coordination',
      earlyFounderResponsibilities: 'Early exploration, engineering baseline, and community building',
      developerResponsibilities: 'Feature development, bug fixes, technical implementation',
      designerResponsibilities: 'Interface design, user experience, visual standards',
      contributorResponsibilities: 'Documentation, testing feedback, community support'
    },
    teamPhotoDescription: 'Precious photos of team members during project development, recording our collaborative efforts and wonderful times together.',
    maintainers,
    sigMaintainers,
    earlyFounders,
    developers,
    designers,
    contributors,
    sponsors: [
      // Order must match sponsorMetas in constants/team.ts
      {
        role: 'Motor Partner',
        bio: 'Professional motor solutions provider focused on high-performance brushless motors and drive systems.',
        tags: ['Motors', 'Drive Systems'],
        supports: [
          { item: 'AK-series motors', quantity: 'Competition project support' },
          { item: 'Driver kits' },
          { item: 'Technical consulting' }
        ]
      },
      {
        role: 'Computing Partner',
        bio: 'Provides GPU compute resources to support AI model training and research.',
        tags: ['GPU Compute', 'AI Training'],
        supports: [
          { item: 'GPU compute credits', quantity: '¥1,000 quota' },
          { item: 'Model training resources' },
          { item: 'Research compute support' }
        ]
      },
      {
        role: 'Cloud Partner',
        bio: 'Huawei Cloud provides dev boards and cloud computing resources for embedded and edge computing.',
        tags: ['Dev Boards', 'Cloud Computing'],
        supports: [
          { item: 'Orange Pi dev boards', quantity: 'Project support' },
          { item: 'Cloud server resources' },
          { item: 'Technical documentation' }
        ]
      },
      {
        role: 'Hardware Partner',
        bio: '华艺塑业 specializes in carbon fiber and engineering plastics machining for custom robot structural parts.',
        tags: ['Carbon Fiber', 'Structural Machining'],
        supports: [
          { item: 'Carbon fiber sheet machining' },
          { item: 'Acrylic cutting' },
          { item: 'Structural prototyping' }
        ]
      },
      {
        role: 'Strategic Partner',
        bio: 'Co-hosted by ISCAS, Huawei, and Nanjing Institute of Software Technology, focused on open-source talent development.',
        tags: ['Student Programs', 'Tech Incubation'],
        supports: [
          { item: 'Open-source project funding', quantity: 'Annual project slots' },
          { item: 'Mentor matching' },
          { item: 'Community event support' }
        ]
      },
      {
        role: 'Strategic Partner',
        bio: 'School of Optoelectronic Engineering, Changzhou Institute of Technology — provides institute-level strategic support including lab resources, competition mentoring and interdisciplinary practice.',
        tags: ['Institute Support', 'Lab Resources', 'Competition Mentoring'],
        supports: [
          { item: 'Laboratory and venue resources' },
          { item: 'Competition mentoring and technical guidance' },
          { item: 'Interdisciplinary practice scenarios' }
        ]
      },
      {
        role: 'Gold Sponsor',
        bio: 'Focused on R&D and applications of intelligent spatial perception and 3D reconstruction.',
        tags: ['3D Printing', 'Innovative Tech'],
        supports: [
          { item: 'Spatial memory modules' },
          { item: 'Technical consulting' }
        ]
      },
      {
        role: 'Gold Sponsor',
        bio: 'JLC Open Source Hardware Platform (OSHWHUB) provides one-stop EDA, PCB prototyping and component supply; NEC control and driver boards were fabricated and assembled through it, with hardware files published open-source.',
        tags: ['PCB Prototyping', 'Open Hardware', 'Invoice on File'],
        supports: [
          { item: 'Control and driver board prototyping' },
          { item: 'Education-priced fabrication', quantity: 'RMB 840.88 invoice, Jun 2026' },
          { item: 'PCB prototyping credits and component sourcing' },
          { item: 'OSHWHUB featured placement' }
        ]
      },
      {
        role: 'Motor Partner',
        bio: '脉塔智能 specializes in RMD motors and drive solutions for high-performance servo systems.',
        tags: ['RMD Motors', 'Servo Systems'],
        supports: [
          { item: 'RMD motor purchase credit', quantity: '¥10,000' },
          { item: 'Driver technical support' },
          { item: 'Bulk purchase discounts' }
        ]
      },
      {
        role: 'Tool Partner',
        bio: '萝卜小酱 is a professional precision tool brand focused on electronics repair and robot assembly tools.',
        tags: ['Precision Tools', 'Screwdrivers'],
        supports: [
          { item: 'Precision screwdriver sets', quantity: 'Team standard issue' },
          { item: 'Soldering tool kits' },
          { item: 'Repair workbenches' }
        ]
      },
      {
        role: 'Connector Partner · Signed Agreement',
        bio: 'High-current connector and wiring brand. The November 2024 agreement covered RMB 600 of free connectors; two 2026 requirement rounds ordered 971 pieces for RMB 994.28 at guide price, with fitted photos and a ten-item copy sheet delivered.',
        tags: ['Connectors', 'Signed Agreement', 'Fitted Photos'],
        supports: [
          { item: 'RMB 600 free connector support', quantity: 'Nov 2024 agreement' },
          { item: 'Two guide-price procurement rounds', quantity: '971 pcs / RMB 994.28' },
          { item: 'XT30 / MR30 fitting photos and copy sheet' }
        ]
      },
      {
        role: 'Technical Community Partner',
        bio: 'Embedded and domestic SoC community. A NearLink development car arrived in April 2025 through the openEuler community fabrication budget; a NearLink working group was formed and controller joint debugging completed.',
        tags: ['NearLink Dev Board', 'Tech Community', 'In-kind'],
        supports: [
          { item: 'NearLink development car' },
          { item: 'Development docs and community Q&A' },
          { item: 'Controller joint debugging' }
        ]
      },
      {
        role: 'Equipment Partner',
        bio: 'Display brand currently retained as a public partner listing. Display equipment for visual debugging and presentations is a proposed direction; items, delivery status and actual use require confirmation.',
        tags: ['Displays', 'Details Pending', 'Public Partner Listing'],
        supports: [
          { item: 'Proposed: displays for debugging and showcase' },
          { item: 'Support items and delivery status to be confirmed' }
        ]
      },
      {
        role: 'Education Discount Support · 2025–2026',
        bio: 'DJI provided education discount support in the 2025–2026 season for NEC robotics competition and engineering practice. This entry records the confirmed education discount only and does not extend to other benefit commitments.',
        tags: ['Education Discount', 'Confirmed Support', '2025–2026'],
        supports: [
          { item: '2025–2026 season education discount', quantity: 'Confirmed support' },
          { item: 'Competition and engineering equipment support enquiry' }
        ]
      },
      {
        role: 'Contact Stage · Not Counted as Confirmed Support',
        bio: 'Marketing desk contacted with proposals for robot, jersey, banner placement and a technical write-up; one brand note was published. The team separately bought one 8010 joint motor; no product support was confirmed.',
        tags: ['Contact Stage', 'Joint Motors', 'Brand Note'],
        supports: [
          { item: 'Xiaohongshu brand note', quantity: 'Published' },
          { item: 'Education pricing / sample discussion' },
          { item: 'Jersey and banner placement proposal' }
        ]
      },
      {
        role: 'Negotiation Stage · Not Counted as Confirmed Support',
        bio: 'Cooperation with Wera precision tools is under negotiation around team assembly and maintenance needs. This entry is for tracking only; no product support has been confirmed and it is not counted as received support. Logo to be replaced once official materials are available.',
        tags: ['Negotiation Stage', 'Precision Tools', 'Team Assembly'],
        supports: [
          { item: 'Precision tool cooperation under negotiation' },
          { item: 'Team assembly and maintenance tool requirements' }
        ]
      },
      {
        role: 'Real-Time OS Partner',
        bio: 'Domestic open-source real-time operating system RT-Thread provides the OS foundation for robot electronics and real-time control; the team MICA mixed-criticality deployment project validates RT-Thread as the real-time domain.',
        tags: ['Real-Time OS', 'RTOS', 'Embedded'],
        supports: [
          { item: 'RT-Thread OS and BSP support' },
          { item: 'MICA mixed-criticality deployment validation' },
          { item: 'Embedded real-time control technical materials' }
        ]
      }
    ],
    sponsorCases: enSponsorCasesTranslations,
    sponsorSection: {
      title: 'Partners & Sponsors',
      subtitle: 'Thanks to these organizations for technical support and resource sponsorship',
      levelNames: {
        strategic: 'Strategic Partner',
        gold: 'Gold Sponsor',
        silver: 'Silver Sponsor',
        bronze: 'Bronze Sponsor',
        partner: 'Community Partner'
      },
      goldGroupTitle: 'Gold Sponsors',
      silverBronzeGroupTitle: 'Silver & Bronze',
      supportLabel: 'What they provide',
      visitWebsite: 'Visit website',
      ctaTitle: 'Become a Partner',
      ctaDescription: 'Support open-source engineering education, grow with NEC',
      ctaButton: 'Contact Us'
    },
    filterLabels: {
      all: 'All Members',
      maintainers: 'Current Maintainers',
      sigMaintainers: 'SIG Maintainers',
      earlyFounders: 'Early Founders',
      developers: 'Developers',
      designers: 'UI/UX',
      contributors: 'Contributors'
    },
    statsLabels: {
      maintainers: 'Current Maintainers',
      maintainersDesc: 'Maintainers leading community governance and coordination',
      sigMaintainers: 'SIG Maintainers',
      sigMaintainersDesc: 'Leads for each technical SIG',
      earlyFounders: 'Early Founders',
      earlyFoundersDesc: 'Members who helped establish the community',
      developers: 'Developers',
      developersDesc: 'Technical developers',
      designers: 'Designers',
      designersDesc: 'UI/UX designers',
      contributors: 'Contributors',
      contributorsDesc: 'Community contributors',
      roleTypeHeader: 'Role',
      countHeader: 'Count',
      percentageHeader: 'Share'
    },
    directionNames: {
      control: 'Control Systems',
      embedded: 'Embedded Development',
      vision: 'Machine Vision',
      mechanical: 'Mechanical Structure',
      algorithm: 'Algorithms & Control',
      ai: 'Artificial Intelligence',
      robotics: 'Robotics Middleware',
      fullstack: 'Full-Stack Development',
      hardware: 'Hardware Design',
      industrial: 'Industrial Design',
      devops: 'DevOps / Toolchain',
      communication: 'Communication Protocols',
      system: 'System Architecture',
      localization: 'Localization & Navigation',
    },
    memberExplorer: {
      title: 'Find a Collaborator',
      description: 'Discover members by name, role, skills, or projects',
      searchLabel: 'Search',
      searchPlaceholder: 'Name, role, skill, or project...',
      resultCount: '{count} members',
      clearFilters: 'Clear filters',
      noResults: 'No matching members',
      viewProfile: 'View profile',
      relationFilter: 'Relation scope',
      groupLabel: 'Member group',
      graph: {
        title: 'Collaboration Graph',
        description: 'Member connections based on shared projects and technical directions',
        projectMode: 'Projects',
        directionMode: 'Directions',
        selectLabel: 'Select focus',
        noRelations: 'No relation network matches the current data',
        graphNotShown: 'not shown in graph',
        relatedMembers: 'Related members',
        memberListLabel: 'Connected members',
        projectEvidence: 'Shared projects',
        directionEvidence: 'Shared directions',
        openProfile: 'Open profile',
      },
    },
    memberProfile: {
      backToTeam: 'Back to team',
      notFoundTitle: 'Member not found',
      notFoundDescription: 'This member profile does not exist or is not public yet.',
      untitledSkills: 'No skills listed',
      untitledProjects: 'No projects listed',
      noPublicContact: 'No public contact available',
      copyLink: 'Copy profile link',
      linkCopied: 'Link copied',
      copyInvitation: 'Copy invitation',
      invitationCopied: 'Invitation copied',
      copyFailed: 'Copy failed; select the text below manually',
      invitationTitle: 'Collaboration invitation',
      collaboratorsTitle: 'Direct collaborators',
      noCollaborators: 'Not enough public information to show connections',
      sharedProjects: 'Shared projects',
      sharedDirections: 'Shared directions',
      profileTitle: 'Member Profile',
      techDirections: 'Technical directions',
      derivedDirections: 'Derived from skill tags',
      skillsTitle: 'Skill levels',
      tagsTitle: 'Skill tags',
      projectsTitle: 'Projects',
      projectDetails: 'Project role',
      viewAllProjects: 'View all projects',
      techMapTitle: 'Technical direction map',
    },
    insights: {
      title: 'Team Insights',
      directionCoverage: 'Direction coverage',
      directionCoverageDescription: 'Members per direction and share (members may belong to multiple directions)',
      projectParticipation: 'Project participation',
      projectParticipationDescription: 'Public projects with at least one associated member',
      profileCompleteness: 'Profile completeness',
      profileCompletenessDescription: 'Members with skills, projects, or public contact info',
      hasSkills: 'Has skills',
      hasProjects: 'Has projects',
      hasContact: 'Has public contact',
      multiDirectionNote: 'Note: members may belong to multiple directions; percentages do not sum to 100%.',
      contributionSnapshot: 'Contribution snapshot',
      noDirectionData: 'No direction data',
      noProjectData: 'No project data',
    },
  },
  cta: {
    title: 'Ready to Make an Impact?',
    description: 'Join our community of developers creating sustainable technology solutions.',
    getStarted: 'Get Started Today'
  },
  joinPage: {
    title: 'Join Our Club',
    subtitle: 'Become part of our sustainable coding community',
    form: {
      name: 'Name',
      email: 'Email',
      phone: 'Phone',
      experience: 'Experience',
      interests: 'Interests',
      submit: 'Submit',
      submitting: 'Submitting...',
      success: 'Submitted successfully',
      error: 'Submission failed'
    },
    benefits: {
      title: 'Member Benefits',
      networking: 'Networking',
      learning: 'Learning Opportunities',
      projects: 'Project Participation',
      career: 'Career Development'
    },
    wechat: {
      title: 'WeChat Group',
      description: 'Join our WeChat group for the latest updates, project discussions, and community activities',
      id: 'New Energy Programming Club',
      copyButton: 'Copy Group Name',
      copied: 'Copied!',
      qrHint: 'Scan the QR code above to add our community buddy on WeChat',
      memberQrTitle: 'New Member WeChat Group',
      backendQrTitle: 'Backend Group Sign-up',
      backendQrHint: 'Scan to fill in the Feishu form and apply for the backend group',
      addTips: 'How to join:',
      addTipsList: [
        'Copy the group name above',
        'Open WeChat',
        'Search for the group name',
        'Apply to join'
      ]
    },
    roadmap: {
      title: 'Joining Process',
      description: 'Follow these simple steps to become part of our community',
      steps: [
        {
          title: 'Get to Know Us',
          description: 'Browse project introductions and team culture',
          duration: '5-10 minutes'
        },
        {
          title: 'Technical Preparation',
          description: 'Prepare basic development environment and skills',
          duration: '1-2 hours'
        },
        {
          title: 'Submit Application',
          description: 'Fill out the join application form',
          duration: '10-15 minutes'
        },
        {
          title: 'Wait for Review',
          description: 'Team reviews your application',
          duration: '1-3 business days'
        },
        {
          title: 'Welcome Aboard',
          description: 'Receive invitation and start collaboration journey',
          duration: 'Instant'
        }
      ]
    },
    cta: {
      title: 'Ready to Start?',
      description: 'Take the first step towards innovation and collaboration',
      addWechat: 'Add WeChat Contact',
      viewProject: 'View Our Projects',
      tip: '💡 Pro tip: Adding our WeChat contact is the fastest way to get started!'
    }
  },
  common: {
    loading: 'Loading...',
    error: 'An error occurred',
    success: 'Success!',
    cancel: 'Cancel',
    confirm: 'Confirm',
    save: 'Save',
    edit: 'Edit',
    delete: 'Delete',
    back: 'Back',
    next: 'Next',
    previous: 'Previous'
  },

  notFound: {
    title: 'Page Not Found',
    description: 'The page you\'re looking for doesn\'t exist.',
    returnHome: 'Return to Home'
  },
  projects: {
    title: 'The NEC HUB Project Library',
    description:
      'Every project maps to a real repository: mechanical drawings, embedded code, simulation models, season retrospectives and skill libraries. Take what you need, reuse it — or come and take one over.',
    filterTitle: 'Filter Projects',
    expandFilters: 'Expand Filters',
    collapseFilters: 'Collapse Filters',
    filterAll: 'All',
    filterAI: 'AI & Skill Libraries',
    filterIoT: 'IoT & Industrial',
    filterEmbedded: 'Embedded Systems',
    filterRobotics: 'Robotics & Competition',
    filterResearch: 'Research & Systems',
    filterWeb: 'Web & Platforms',
    filterMobile: 'Mobile Apps',
    filterOther: 'Other',
    filterDocs: 'Docs & Knowledge',
    viewProject: 'Open Live',
    viewCode: 'View Code',
    technologies: 'Tech Stack',
    author: 'Maintainers',
    date: 'Started',
    heroBadge: 'NEC HUB · Open Source Project Library',
    heroHint: 'Open any project to see what the repo holds, who it suits and how to join in.',
    searchPlaceholder: 'Search projects, tech or maintainers…',
    noResults: 'No projects match. Try another keyword or category.',
    resetFilters: 'Reset filters',
    statusActive: 'Active',
    statusDevelopment: 'In development',
    statusSeasonal: 'Seasonal',
    statusArchived: 'Archived · open for takeover',
    liveDemo: 'Open Live',
    viewDetails: 'Details',
    detailsTitle: 'Project details',
    overviewTitle: 'What this project does',
    sharedTitle: 'What you can take from the repo',
    sharedHint: 'Everything below comes from the project repository and is free to explore and reuse',
    audienceTitle: 'Who it suits',
    contributeTitle: 'How you can join in',
    statusLabel: 'Current status',
    startedLabel: 'Started',
    linksTitle: 'Links',
    copyLink: 'Copy project link',
    copied: 'Link copied',
    sourceNote:
      'Descriptions are summarised from each project’s README and docs. Where they differ from the latest repository state, the repository wins.',
    ctaTitle: 'Have an idea, or want to claim a brief?',
    ctaDescription:
      'Most NEC projects start with a “shall we try this?”. Bring your own idea, or pick a small task from an existing repo’s issues and brief list.',
    ctaButton: 'Join NEC',
    ctaContribute: 'Contribution Guide',
    statProjects: 'projects',
    statDomains: 'domains',
    statLive: 'live to try',
    featuredTitle: '🔥 Featured Projects',
    featuredDescription:
      'From competition season engineering to a lab warehouse system — these are projects genuinely running in our repos. Open one to see the code and docs.',
    browseRepos: 'All NEC HUB Repositories',
    viewAllProjects: 'View all projects'
  },
  events: {
    title: 'NEC Daily / 活动日常',
    description: 'The everyday rhythm of NEC: A416 stand-ups, bench tests, season prep and race-day notes — only sourced, verifiable team records.',
    filterTitle: 'Filter Events',
    expandFilters: 'Expand Filters',
    collapseFilters: 'Collapse Filters',
    upcoming: 'Upcoming',
    past: 'Past',
    noUpcoming: 'No upcoming events',
    noPast: 'No past events',
    registerNow: 'Register Now',
    learnMore: 'Learn More',
    viewDetails: 'View Details',
    eventDate: 'Date',
    location: 'Location',
    participants: 'Participants',
    category: 'Category',
    filterAll: 'All',
    filterWorkshop: 'Workshop',
    filterHackathon: 'Hackathon',
    filterSeminar: 'Seminar',
    filterCompetition: 'Competition',
    filterNetworking: 'Networking',
    necDailyNote: 'A416 lab routine',
    necRecordNote: 'NEC season record',
    promo: {
      eyebrow: 'Media Kit',
      title: 'Promo Assets · Douyin / Xiaohongshu Kit',
      description:
        'Venue videos, official photos and copy-paste captions gathered in one place for Douyin, Xiaohongshu and Bilibili. Everything is sourced from the in-site gallery and CDN originals — no invented account pages.',
      mediaTitle: 'Venue Videos',
      mediaDescription: 'On-site footage from the ROBOCON 2026 national selection. Play inline or download the original for clipping.',
      imagesTitle: 'Promo Images',
      imagesDescription: 'Portrait previews. Open or download the original and crop to 3:4 / 9:16 for posting.',
      copiesTitle: 'Captions (tap to copy)',
      copiesDescription: 'Title, body and hashtags per platform. Tap Copy and paste into the app to publish.',
      copy: 'Copy caption',
      copied: 'Caption copied — ready to post',
      copyFailed: 'Copy failed; long-press the text to copy manually',
      openOriginal: 'View original',
      downloadImage: 'Download',
      downloadVideo: 'Download video',
      viewGallery: 'Source album in Gallery',
      viewGuide: 'ROBOCON 2026 guide',
      sourceLabel: 'Source',
      guidesTitle: 'Pairs well with',
      officialTitle: 'Official channels',
      officialDescription: 'Bilibili and Xiaohongshu below are official channels (links provided by the club). WeChat has no public direct link yet — scan the page-footer QR code, or search “新能源编程俱乐部” inside the app.',
      note: 'Sources: in-site gallery CDN originals, venue videos and the ROBOCON 2026 guide. Keep attribution when posting; images © NEC and the competition organisers.',
      scanHint: 'WeChat: scan the page-footer QR code (see llms-full.txt). Douyin and Xiaohongshu pages: use the Official channels links in this section.',
    }
  },
  resources: {
    title: 'Learning Resources',
    description: 'Access curated resources for sustainable technology development',
    officialTitle: 'Key NEC Assets',
    officialDescription: 'Projects, docs, team and media channels — direct access to NEC official entries.',
    filterTitle: 'Filter Resources',
    expandFilters: 'Expand Filters',
    collapseFilters: 'Collapse Filters',
    searchPlaceholder: 'Search resources...',
    filterAll: 'All',
    filterTutorials: 'Tutorials',
    filterTools: 'Tools',
    filterBooks: 'Books',
    filterCourses: 'Courses',
    filterDocumentation: 'Documentation',
    noResults: 'No resources found',
    viewResource: 'View Resource',
    downloadResource: 'Download',
    freeResource: 'Free',
    paidResource: 'Paid',
    difficulty: 'Difficulty',
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
    category: 'Category',
    author: 'Author',
    rating: 'Rating',
    sortBy: 'Sort By',
    sortOrder: 'Sort Order',
    sortByRating: 'Rating',
    sortByTitle: 'Title',
    sortByDifficulty: 'Difficulty',
    sortByType: 'Type',
    ascending: 'Ascending',
    descending: 'Descending',
    totalResources: '{count} resources total'
  },
  contact: {
    title: 'Contact',
    description: 'Get in touch with our team for questions, collaborations, or partnerships',
    getInTouch: 'Get In Touch',
    contactInfo: 'Contact Information',
    followUs: 'Follow Us',
    channelsDescription: 'You can also reach us through the following channels.',
    followUsDescription: 'Stay connected with us on social media for updates and news.',
    form: {
      name: 'Name',
      email: 'Email',
      subject: 'Subject',
      message: 'Message',
      namePlaceholder: 'Your name',
      emailPlaceholder: 'your.email@example.com',
      subjectPlaceholder: 'How can we help?',
      messagePlaceholder: 'Tell us more about your inquiry...',
      sendMessage: 'Send Message',
      sending: 'Sending...',
      messageSent: 'Message sent successfully!',
      messageError: 'Failed to send message. Please try again.',
      introText: "Fill out the form below and we'll get back to you as soon as possible.",
      toastSuccessDescription: "We'll get back to you as soon as possible.",
      toastErrorDescription: 'Please check your connection and try again.'
    },
    info: {
      address: 'No. 666, Liaohai Road, Xinbei District, Changzhou City, Jiangsu Province',
      phone: '+86 15896000818',
      email: 'community@newenergycoder.club',
      hours: 'Monday - Friday: 9AM - 6PM'
    },
    infoLabels: {
      address: 'Address',
      phone: 'Phone',
      email: 'Email',
      hours: 'Office Hours'
    },
    social: {
      gitee: 'Gitee',
      wechat: 'WeChat',
      email: 'Email'
    },
    businessOperations: {
      title: 'Business & Operations',
      description: 'For sponsorships and community matters, please contact the relevant coordinator.',
      business: {
        label: 'Business & Sponsorship',
        role: 'Huang Yi · NEC-2027 ROBOCON Vice Captain / Business Liaison',
        email: 'yi.huang@newenergycoder.club',
        phone: '+86 19851680404'
      },
      operations: {
        label: 'Operations & Lab',
        role: 'Chong Yao · Events & Laboratory Coordination',
        email: 'chongyao@newenergycoder.club'
      },
      community: {
        label: 'Community Email',
        email: 'community@newenergycoder.club'
      }
    },
    application: {
      title: 'NEC Site Listing Application',
      description: 'Apply to be listed on the NEC official site to showcase your projects and achievements.',
      applyNow: 'Apply Now'
    }
  },
  // Getting Started page translations
  gettingStarted: {
    hero: {
      title: 'New Energy Coder Club',
      description: 'Explore the possibilities of new energy technology. Start changing the world with code.',
      buttons: {
        joinClub: 'Join Club',
        viewProjects: 'View Projects',
        visitSite: 'Visit Official Site'
      }
    },
    stats: {
      learnersTitle: 'Learners',
      learnersDesc: 'Active learners',
      completedProjectsTitle: 'Projects Completed',
      completedProjectsDesc: 'Completed projects',
      averageRatingTitle: 'Average Rating',
      averageRatingDesc: 'Learner satisfaction',
      successRateTitle: 'Success Rate',
      successRateDesc: 'Learning success rate'
    },
    directions: {
      title: 'Choose Your Tech Direction',
      description: 'Select the learning path that best matches your interests and career plan.',
      coreSkills: 'Core Skills',
      projectsSuffix: ' projects',
      startLearning: 'Start Learning',
      embedded: {
        title: 'Embedded Development',
        description: 'Learn embedded systems development and master core technologies that combine hardware and software.',
        skills: ['C/C++', 'FreeRTOS', 'Hardware Debugging', 'Communication Protocols'],
        duration: '6-8 months'
      },
      gui: {
        title: 'GUI Development',
        description: 'Master cross-platform graphical interface development to build beautiful and practical desktop applications.',
        skills: ['Qt/QML', 'UI Design', 'Cross-Platform Development', 'User Experience'],
        duration: '4-6 months'
      },
      algorithm: {
        title: 'Algorithms & Data Structures',
        description: 'Dive deep into algorithm design and optimization to enhance problem-solving and programming thinking.',
        skills: ['Algorithm Design', 'Data Structures', 'Performance Optimization', 'Mathematical Modeling'],
        duration: '8-12 months'
      },
      structurePrint: {
        title: 'Structural Printing Development',
        description: 'Design, slicing, and control development for 3D structural printing',
        skills: ['CAD Modeling', 'Slicing Software', 'Material Process', 'G-code/Control'],
        duration: '5-7 months'
      }
    },
    quickGuides: {
      title: 'Quick Start Guides',
      description: 'Follow our guides to quickly begin your journey in new energy programming.',
      stepsLabel: 'Steps:',
      items: {
        setup: {
          title: 'Environment Setup',
          description: 'Quickly set up your development environment and start coding.',
          steps: [
            'Choose suitable development tools',
            'Install required packages',
            'Configure your environment',
            'Run your first program'
          ],
          estimatedTime: '30 minutes'
        },
        firstGoodIssue: {
          title: 'Your First Good Issue',
          description: 'Find and resolve your first Good Issue to start contributing to open-source projects.',
          steps: [
            'Browse the project issue list',
            'Filter by Good First Issue label',
            'Understand the problem description and requirements',
            'Fork the project and create a branch',
            'Implement the solution',
            'Submit a Pull Request'
          ],
          estimatedTime: '25 minutes'
        },
        firstProject: {
          title: 'First Project',
          description: 'Get hands-on with a real project and learn core development flow.',
          steps: [
            'Choose a starter project',
            'Understand the project structure',
            'Write core code',
            'Test and debug',
            'Deploy the project'
          ],
          estimatedTime: '2 hours'
        },
        community: {
          title: 'Join the Community',
          description: 'Engage with the learning community to get more support and exchange ideas.',
          steps: [
            'Register a club account',
            'Complete your profile',
            'Join a study group',
            'Participate in discussions'
          ],
          estimatedTime: '15 minutes'
        }
      }
    },
    baseTutorials: {
      title: 'Basic Tutorials',
      description: 'Start from zero to learn programming basics and core concepts.',
      introTitle: 'Introduction to Programming',
      introDesc: 'Basic concepts and mindset; explore application areas and prospects of energy programming.',
      fundamentalsTitle: 'Programming Fundamentals',
      fundamentalsDesc: 'Variables, functions, control structures; master core concepts and syntax.',
      startLearning: 'Start Learning'
    },
    trainingResources: {
      title: 'Training Resources',
      description: 'Rich resources to help you improve skills quickly.',
      githubRepoTitle: 'GitHub Repository',
      githubRepoDesc: 'View project source code and contribute.',
      visitGithub: 'Visit GitHub',
      docsTitle: 'Technical Documentation',
      docsDesc: 'Detailed technical docs and API references.',
      viewDocs: 'View Docs',
      videosTitle: 'Video Tutorials',
      videosDesc: 'Watch hands-on project video tutorials.',
      watchVideos: 'Watch Videos',
      communityTitle: 'Community Discussions',
      communityDesc: 'Join community discussions and exchanges.',
      joinDiscussion: 'Join Discussion'
    }
  },
  dashboard: {
    title: 'Dashboard',
    welcome: 'Welcome back,',
    memberSince: 'Member since',
    logout: 'Log out',
    myProjects: {
      title: 'My Projects',
      description: 'Manage and track your contributions to our open-source projects',
      noProjects: 'No projects yet',
      viewGithub: 'View on Gitee'
    },
    upcomingEvents: {
      title: 'Upcoming Events',
      description: 'Stay updated with upcoming workshops and events',
      noEvents: 'No upcoming events',
      viewAll: 'View All Events'
    },
    myActivity: {
      title: 'My Activity',
      description: 'Track your contributions and engagement with the community',
      contributions: 'Contributions',
      eventsAttended: 'Events Attended',
      projectsCompleted: 'Projects Completed'
    },
    quickActions: {
      title: 'Quick Actions',
      submitProject: 'Submit New Project',
      registerEvent: 'Register for Event',
      viewResources: 'View Resources',
      contactUs: 'Contact Us'
    }
  },
  footer: {
    clubName: 'New Energy Coder Club',
    description: 'Building sustainable technology through collaborative development',
    navigation: 'Navigation',
    resources: 'Resources',
    contact: 'Contact',
    learningMaterials: 'Learning Materials',
    electronicsBasics: 'Engineering Knowledge',
    electronicsQuiz: 'Engineering Quiz',
    releaseNotes: 'Release Notes',
    joinClub: 'Join Club',
    gettingStarted: 'Getting Started',
    techRoadmap: {
      title: 'Tech Roadmap',
      description: 'Explore our technology learning paths'
    },
    address: 'Yuheng A416 Warehouse Laboratory, Liaohai Road Campus, Changzhou Institute of Technology, No. 666, Liaohai Road, Xinbei District, Changzhou City, Jiangsu Province',
    copyright: '© 2025 New Energy Coder Club. All rights reserved.'
  },
  displayRatio: {
    title: 'Display Ratio Adjuster',
    description: 'Adjust card display ratios and view visual effects under different ratios',
    aspectRatioLabel: 'Display Ratio',
    viewDetails: 'View Details',
    noMatchingContent: 'No matching content found',
    aspectRatios: {
      square: 'Square (1:1)',
      video: 'Video Ratio (16:9)',
      traditional: 'Traditional Ratio (4:3)',
      portrait: 'Portrait Ratio (3:4)',
      widescreen: 'Widescreen Ratio (16:10)',
      ultrawide: 'Ultrawide Ratio (21:9)'
    }
  },
  
  // Learning path and tech roadmap translations
  learning: learningTranslations.en
};
