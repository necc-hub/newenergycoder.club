export interface TeamMember {
  /** Stable, URL-safe ASCII identity shared across locales; never use display name as identity. */
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  tags?: string[];
  /** 技能条：name 为技能名，level 为 0-100 */
  skills?: { name: string; level: number }[];
  /** 成员参与的代表作/项目 */
  projects?: { id: string; name: string; role: string; url?: string }[];
  /** 头像视觉风格 */
  avatarStyle?: 'normal' | 'bilevel' | 'duotone';
  /** 头像在卡片中的裁剪焦点（CSS object-position），默认 center；如 'left top' 表示从左边裁剪优先保留左侧 */
  imagePosition?: string;
  /** 卡片内简介默认折叠隐藏，点击展开后显示；个人主页仍保留完整简介 */
  bioCollapsedByDefault?: boolean;
  /** 参与的 ROBOCON 赛季年份（如 [2024, 2025]），卡片与个人主页以徽章展示；无依据不填 */
  roboconSeasons?: number[];
  gitee?: string;
  github?: string;
  linkedin?: string;
  email?: string;
  bonjour?: string;
}

export interface Translations {
  // Navigation
  nav: {
    home: string;
    projects: string;
    events: string;
    resources: string;
    contact: string;
    team: string;
    sponsors: string;
    alumni: string;
    timeline: string;
    engineering: string;
    gallery: string;
    login: string;
    logout: string;
    joinClub: string;
    dashboard: string;
    innovation: string;
    learning: string;
  };

  // Gallery Page
  gallery: {
    title: string;
    description: string;
    allAlbums: string;
    photoCount: string;
    openLightbox: string;
    closeLightbox: string;
    previousPhoto: string;
    nextPhoto: string;
    loading: string;
    loadError: string;
    noPhotos: string;
    backToAlbums: string;
    viewCloudAlbum: string;
    videosTitle: string;
    videosDescription: string;
  };
  
  // Hero Section
  hero: {
    tagline: string;
    title: string;
    titleHighlight: string;
    description: string;
    joinCommunity: string;
    viewGithub: string;
    scanQRTitle: string;
    scanQRDesc: string;
    morphWords: string[];
    codingWorkshops: string;
    codingWorkshopsDesc: string;
    innovationProjects: string;
    innovationProjectsDesc: string;
    industryConnections: string;
    industryConnectionsDesc: string;
    stats: {
      commits: { value: number; suffix: string; label: string };
      contributors: { value: number; suffix: string; label: string };
      projects: { value: number; suffix: string; label: string };
    };
    techStack: string[];
  };
  
  // About Section
  about: {
    title: string;
    paragraph1: string;
    paragraph2?: string;
    paragraph3?: string;
    learnMore: string;
    projectOrigin: {
      title: string;
      description: string;
      content: string;
    };
    phase2: {
      title: string;
      description: string;
      content: string;
      viewRepos: string;
    };
    contributing: {
      title: string;
      description: string;
      howToContribute: string;
      steps: string[];
      codeOfConduct: string;
      reportIssues: string;
      submitPR: string;
    };
    license: {
      title: string;
      description: string;
      openSource: string;
      permissions: string[];
      limitations: string[];
      conditions: string[];
    };
  };

  // Manifesto Section
  manifesto: {
    title: string;
    p1: string;
    p2DifferentLabel: string;
    p2Different: string;
    p2SameLabel: string;
    p2Same: string;
    p3: string;
    slogan: string;
  };


  // Team Section
  team: {
    title: string;
    description: string;
    shortDescription: string;
    maintainerTitle: string;
    sigMaintainerTitle: string;
    earlyFounderTitle: string;
    developerTitle: string;
    designerTitle: string;
    contributorTitle: string;
    sponsorTitle: string;
    viewFullTeam: string;
    teamPhoto: string;
    teamPhotoDescription: string;
    analytics: {
      title: string;
      description: string;
      totalMembers: string;
      activeContributors: string;
      giteeReference: string;
      lastUpdated: string;
      roleDistribution: string;
      contributionStats: string;
      showAllContributors: string;
      collapseContributors: string;
      mainResponsibilities: string;
      maintainerResponsibilities: string;
      sigMaintainerResponsibilities: string;
      earlyFounderResponsibilities: string;
      developerResponsibilities: string;
      designerResponsibilities: string;
      contributorResponsibilities: string;
    };
    maintainers: TeamMember[];
    sigMaintainers: TeamMember[];
    earlyFounders: TeamMember[];
    developers: TeamMember[];
    designers: TeamMember[];
    contributors: TeamMember[];
    /**
     * 赞助商的可译字段（不含 id/image/website/level，那些在 constants/team.ts 的 sponsorMetas）。
     * 数组顺序必须与 sponsorMetas 一一对应。
     */
    sponsors: Array<{
      role: string;
      bio: string;
      tags: string[];
      supports: Array<{ item: string; quantity?: string }>;
    }>;
    /** 赞助案例页的本地收集案例与静态文案 */
    sponsorCases: {
      eyebrow: string;
      title: string;
      description: string;
      countLabel: string;
      supportLabel: string;
      landingLabel: string;
      outcomeLabel: string;
      linksLabel: string;
      viewWebsite: string;
      categories: {
        funding: string;
        technology: string;
        platform: string;
      };
      /** 顺序与 SPONSOR_CASES 一一对应 */
      items: Array<{
        name: string;
        tier: string;
        intro: string;
        support: string[];
        landing: string;
        outcomes: string[];
        links: Array<{ label: string }>;
      }>;
    };
    /** 赞助商区块的 UI 文案 */
    sponsorSection: {
      title: string;
      subtitle: string;
      levelNames: {
        strategic: string;
        gold: string;
        silver: string;
        bronze: string;
        partner: string;
      };
      goldGroupTitle: string;
      silverBronzeGroupTitle: string;
      supportLabel: string;
      visitWebsite: string;
      ctaTitle: string;
      ctaDescription: string;
      ctaButton: string;
    };
    /** 成员筛选按钮的 i18n 标签 */
    filterLabels: {
      all: string;
      maintainers: string;
      sigMaintainers: string;
      earlyFounders: string;
      developers: string;
      designers: string;
      contributors: string;
    };
    /** 成员探索区 */
    memberExplorer: {
      title: string;
      description: string;
      searchLabel: string;
      searchPlaceholder: string;
      resultCount: string;
      clearFilters: string;
      noResults: string;
      viewProfile: string;
      relationFilter: string;
      groupLabel: string;
      graph: {
        title: string;
        description: string;
        projectMode: string;
        directionMode: string;
        selectLabel: string;
        noRelations: string;
        graphNotShown: string;
        relatedMembers: string;
        memberListLabel: string;
        projectEvidence: string;
        directionEvidence: string;
        openProfile: string;
      };
    };
    /** 成员档案页 */
    memberProfile: {
      backToTeam: string;
      notFoundTitle: string;
      notFoundDescription: string;
      untitledSkills: string;
      untitledProjects: string;
      noPublicContact: string;
      copyLink: string;
      linkCopied: string;
      copyInvitation: string;
      invitationCopied: string;
      copyFailed: string;
      invitationTitle: string;
      collaboratorsTitle: string;
      noCollaborators: string;
      sharedProjects: string;
      sharedDirections: string;
      profileTitle: string;
      techDirections: string;
      derivedDirections: string;
      skillsTitle: string;
      tagsTitle: string;
      projectsTitle: string;
      projectDetails: string;
      viewAllProjects: string;
      techMapTitle: string;
    };
    /** 团队分析指标 */
    insights: {
      title: string;
      directionCoverage: string;
      directionCoverageDescription: string;
      projectParticipation: string;
      projectParticipationDescription: string;
      profileCompleteness: string;
      profileCompletenessDescription: string;
      hasSkills: string;
      hasProjects: string;
      hasContact: string;
      multiDirectionNote: string;
      contributionSnapshot: string;
      noDirectionData: string;
      noProjectData: string;
    };
    /** 技术方向内部 id 的显示名称 */
    directionNames: Record<string, string>;
    /** 团队统计区块的硬编码 UI 文案 */
    statsLabels: {
      maintainers: string;
      maintainersDesc: string;
      sigMaintainers: string;
      sigMaintainersDesc: string;
      earlyFounders: string;
      earlyFoundersDesc: string;
      developers: string;
      developersDesc: string;
      designers: string;
      designersDesc: string;
      contributors: string;
      contributorsDesc: string;
      roleTypeHeader: string;
      countHeader: string;
      percentageHeader: string;
    };
  };
  
  // CTA Section
  cta: {
    title: string;
    description: string;
    getStarted: string;
  };
  
  // Join Page
  joinPage: {
    title: string;
    subtitle: string;
    form: {
      name: string;
      email: string;
      phone: string;
      experience: string;
      interests: string;
      submit: string;
      submitting: string;
      success: string;
      error: string;
    };
    benefits: {
      title: string;
      networking: string;
      learning: string;
      projects: string;
      career: string;
    };
    wechat: {
      title: string
      description: string
      id: string
      copyButton: string
      copied: string
      qrHint: string
      memberQrTitle: string
      backendQrTitle: string
      backendQrHint: string
      addTips: string
      addTipsList: string[]
    }
    roadmap: {
      title: string
      description: string
      steps: Array<{
        title: string
        description: string
        duration: string
      }>
    }
    cta: {
      title: string
      description: string
      addWechat: string
      viewProject: string
      tip: string
    };
  };
  
  // Common
  common: {
    loading: string;
    error: string;
    success: string;
    cancel: string;
    confirm: string;
    save: string;
    edit: string;
    delete: string;
    back: string;
    next: string;
    previous: string;
  };
  
  // 404 Page
  notFound: {
    title: string;
    description: string;
    returnHome: string;
  };
  
  // Projects Page
  projects: {
    title: string;
    description: string;
    filterTitle: string;
    expandFilters: string;
    collapseFilters: string;
    filterAll: string;
    filterAI: string;
    filterIoT: string;
    filterEmbedded: string;
    filterRobotics: string;
    filterResearch: string;
    filterWeb: string;
    filterMobile: string;
    filterOther: string;
    filterDocs: string;
    viewProject: string;
    viewCode: string;
    technologies: string;
    author: string;
    date: string;
    // 页面结构与详情（2026-11 改版）
    heroBadge: string;
    heroHint: string;
    searchPlaceholder: string;
    noResults: string;
    resetFilters: string;
    statusActive: string;
    statusDevelopment: string;
    statusSeasonal: string;
    statusArchived: string;
    liveDemo: string;
    viewDetails: string;
    detailsTitle: string;
    overviewTitle: string;
    sharedTitle: string;
    sharedHint: string;
    audienceTitle: string;
    contributeTitle: string;
    statusLabel: string;
    startedLabel: string;
    linksTitle: string;
    copyLink: string;
    copied: string;
    sourceNote: string;
    ctaTitle: string;
    ctaDescription: string;
    ctaButton: string;
    ctaContribute: string;
    statProjects: string;
    statDomains: string;
    statLive: string;
    featuredTitle: string;
    featuredDescription: string;
    browseRepos: string;
    viewAllProjects: string;
  };
  
  // Events Page
  events: {
    title: string;
    description: string;
    filterTitle: string;
    expandFilters: string;
    collapseFilters: string;
    upcoming: string;
    past: string;
    noUpcoming: string;
    noPast: string;
    registerNow: string;
    learnMore: string;
    viewDetails: string;
    eventDate: string;
    location: string;
    participants: string;
    category: string;
    filterAll: string;
    filterWorkshop: string;
    filterHackathon: string;
    filterSeminar: string;
    filterCompetition: string;
    filterNetworking: string;
    filterCulture: string;
    necDailyNote: string;
    necRecordNote: string;
    promo: {
      eyebrow: string;
      title: string;
      description: string;
      mediaTitle: string;
      mediaDescription: string;
      imagesTitle: string;
      imagesDescription: string;
      copiesTitle: string;
      copiesDescription: string;
      copy: string;
      copied: string;
      copyFailed: string;
      openOriginal: string;
      downloadImage: string;
      downloadVideo: string;
      viewGallery: string;
      viewGuide: string;
      sourceLabel: string;
      guidesTitle: string;
      officialTitle: string;
      officialDescription: string;
      scanHint: string;
      note: string;
    };
  };

  // Feishu Form
  join: {
    form: {
      title: string
      subtitle: string
      basicInfo: {
        title: string
        description: string
        name: string
        email: string
        phone: string
        organization: string
        namePlaceholder: string
        emailPlaceholder: string
        phonePlaceholder: string
        organizationPlaceholder: string
      }
      roleInfo: {
      title: string
      description: string
      role: string
      rolePlaceholder: string
      experience: string
      experiencePlaceholder: string
      identityLabel: string
      student: string
      professional: string
      freelancer: string
      other: string
    }
      techStack: {
        title: string
        description: string
        frontend: string
        backend: string
        embedded: string
        ai: string
        other: string
        otherPlaceholder: string
        options: string[]
      }
      experience: {
      title: string
      description: string
      motivation: string
      motivationPlaceholder: string
      experienceLabel: string
      motivationLabel: string
      contributionLabel: string
      experiencePlaceholder: string
      contributionPlaceholder: string
    }
      timeExpectation: {
      title: string
      description: string
      expectationsLabel: string
      expectationsPlaceholder: string
      availabilityLabel: string
      selectPlaceholder: string
      option1to2: string
      option3to5: string
      option6to10: string
      option10plus: string
    }
      submit: {
        button: string
        submitting: string
        success: string
        successMessage: string
        error: string
        errorMessage: string
        consentPrefix: string
        consentLink: string
        consentSuffix: string
        consentRequired: string
      }
    }
  };

  // Resources Page
  resources: {
    title: string;
    description: string;
    officialTitle: string;
    officialDescription: string;
    filterTitle: string;
    expandFilters: string;
    collapseFilters: string;
    searchPlaceholder: string;
    filterAll: string;
    filterTutorials: string;
    filterTools: string;
    filterBooks: string;
    filterCourses: string;
    filterDocumentation: string;
    noResults: string;
    viewResource: string;
    downloadResource: string;
    freeResource: string;
    paidResource: string;
    difficulty: string;
    beginner: string;
    intermediate: string;
    advanced: string;
    category: string;
    author: string;
    rating: string;
    sortBy: string;
    sortOrder: string;
    sortByRating: string;
    sortByTitle: string;
    sortByDifficulty: string;
    sortByType: string;
    ascending: string;
    descending: string;
    totalResources: string;
  };
  
  // Contact Page
  contact: {
    title: string;
    description: string;
    getInTouch: string;
    contactInfo: string;
    followUs: string;
    channelsDescription: string;
    followUsDescription: string;
    form: {
      name: string;
      email: string;
      subject: string;
      message: string;
      namePlaceholder: string;
      emailPlaceholder: string;
      subjectPlaceholder: string;
      messagePlaceholder: string;
      sendMessage: string;
      sending: string;
      messageSent: string;
      messageError: string;
      introText: string;
      toastSuccessDescription: string;
      toastErrorDescription: string;
    };
    info: {
      address: string;
      phone: string;
      email: string;
      hours: string;
    };
    infoLabels: {
      address: string;
      phone: string;
      email: string;
      hours: string;
    };
    social: {
      gitee: string;
      wechat: string;
      email: string;
    };
    businessOperations: {
      title: string;
      description: string;
      business: {
        label: string;
        role: string;
        email: string;
        phone: string;
      };
      operations: {
        label: string;
        role: string;
        email: string;
      };
      community: {
        label: string;
        email: string;
      };
    };
    application: {
      title: string;
      description: string;
      applyNow: string;
    };
  };
  
  // Dashboard
  dashboard: {
    title: string;
    welcome: string;
    memberSince: string;
    logout: string;
    myProjects: {
      title: string;
      description: string;
      noProjects: string;
      viewGithub: string;
    };
    upcomingEvents: {
      title: string;
      description: string;
      noEvents: string;
      viewAll: string;
    };
    myActivity: {
      title: string;
      description: string;
      contributions: string;
      eventsAttended: string;
      projectsCompleted: string;
    };
    quickActions: {
      title: string;
      submitProject: string;
      registerEvent: string;
      viewResources: string;
      contactUs: string;
    };
  };
  
  // Footer
  footer: {
    clubName: string;
    description: string;
    navigation: string;
    resources: string;
    contact: string;
    learningMaterials: string;
    electronicsBasics: string;
    electronicsQuiz: string;
    releaseNotes: string;
    joinClub: string;
    gettingStarted: string;
    techRoadmap: {
      title: string;
      description: string;
    };
    address: string;
    copyright: string;
  };
  
  // Display Ratio Page
  displayRatio: {
    title: string;
    description: string;
    aspectRatioLabel: string;
    viewDetails: string;
    noMatchingContent: string;
    aspectRatios: {
      square: string;
      video: string;
      traditional: string;
      portrait: string;
      widescreen: string;
      ultrawide: string;
    };
  };

  // Getting Started Page
  gettingStarted: {
    hero: {
      title: string;
      description: string;
      buttons: {
        joinClub: string;
        viewProjects: string;
        visitSite: string;
      };
    };
    stats: {
      learnersTitle: string;
      learnersDesc: string;
      completedProjectsTitle: string;
      completedProjectsDesc: string;
      averageRatingTitle: string;
      averageRatingDesc: string;
      successRateTitle: string;
      successRateDesc: string;
    };
    directions: {
      title: string;
      description: string;
      coreSkills: string;
      projectsSuffix: string;
      startLearning: string;
      embedded: {
        title: string;
        description: string;
        skills: string[];
        duration: string;
      };
      gui: {
        title: string;
        description: string;
        skills: string[];
        duration: string;
      };
      algorithm: {
        title: string;
        description: string;
        skills: string[];
        duration: string;
      };
      structurePrint: {
        title: string;
        description: string;
        skills: string[];
        duration: string;
      };
    };
    quickGuides: {
      title: string;
      description: string;
      stepsLabel: string;
      items: {
        setup: {
          title: string;
          description: string;
          steps: string[];
          estimatedTime: string;
        };
        firstGoodIssue: {
          title: string;
          description: string;
          steps: string[];
          estimatedTime: string;
        };
        firstProject: {
          title: string;
          description: string;
          steps: string[];
          estimatedTime: string;
        };
        community: {
          title: string;
          description: string;
          steps: string[];
          estimatedTime: string;
        };
      };
    };
    baseTutorials: {
      title: string;
      description: string;
      introTitle: string;
      introDesc: string;
      fundamentalsTitle: string;
      fundamentalsDesc: string;
      startLearning: string;
    };
    trainingResources: {
      title: string;
      description: string;
      githubRepoTitle: string;
      githubRepoDesc: string;
      visitGithub: string;
      docsTitle: string;
      docsDesc: string;
      viewDocs: string;
      videosTitle: string;
      videosDesc: string;
      watchVideos: string;
      communityTitle: string;
      communityDesc: string;
      joinDiscussion: string;
    };
  };
  
  // 学习路径和技术路线翻译类型
  learning: {
    pageTitle: string;
    pageSubtitle: string;
    navigation: {
      overview: string;
      embedded: string;
      mechanical: string;
      design: string;
      resources: string;
      quickStart: string;
    };
    directions: {
      embedded: {
        title: string;
        subtitle: string;
        description: string;
        keySkills: string;
        careerPath: string;
        salaryRange: string;
      };
      mechanical: {
        title: string;
        subtitle: string;
        description: string;
        keySkills: string;
        careerPath: string;
        salaryRange: string;
      };
      design: {
        title: string;
        subtitle: string;
        description: string;
        keySkills: string;
        careerPath: string;
        salaryRange: string;
      };
    };
    phases: {
      foundation: {
        title: string;
        description: string;
        duration: string;
        objectives: string;
      };
      intermediate: {
        title: string;
        description: string;
        duration: string;
        objectives: string;
      };
      advanced: {
        title: string;
        description: string;
        duration: string;
        objectives: string;
      };
      expert: {
        title: string;
        description: string;
        duration: string;
        objectives: string;
      };
    };
    steps: {
      theory: string;
      practice: string;
      project: string;
      review: string;
      assessment: string;
    };
    difficulty: {
      easy: string;
      medium: string;
      hard: string;
      expert: string;
    };
    resourceTypes: {
      documentation: string;
      video: string;
      book: string;
      course: string;
      practice: string;
      tool: string;
      community: string;
    };
    resources: {
      title: string;
      subtitle: string;
      filterBy: string;
      filterByType: string;
      filterByDifficulty: string;
      filterByLanguage: string;
      filterByDirection: string;
      showFreeOnly: string;
      estimatedTime: string;
      difficulty: string;
      language: string;
      lastUpdated: string;
      viewResource: string;
      addToLearningPlan: string;
      recommended: string;
      free: string;
      paid: string;
    };
    quickStart: {
      title: string;
      subtitle: string;
      chooseDirection: string;
      requirements: string;
      operatingSystem: string;
      software: string;
      hardware: string;
      steps: string;
      step: string;
      estimatedTime: string;
      minutes: string;
      firstProject: string;
      projectDifficulty: string;
      projectTime: string;
      hours: string;
      viewOnGitHub: string;
      startNow: string;
      nextSteps: string;
    };
    learningPlan: {
      title: string;
      subtitle: string;
      createPlan: string;
      editPlan: string;
      deletePlan: string;
      planName: string;
      targetDirection: string;
      currentLevel: string;
      targetLevel: string;
      timeCommitment: string;
      hoursPerWeek: string;
      estimatedCompletion: string;
      progress: string;
      completed: string;
      inProgress: string;
      notStarted: string;
      markAsCompleted: string;
      addNote: string;
      viewDetails: string;
    };
    assessment: {
      title: string;
      subtitle: string;
      startAssessment: string;
      question: string;
      of: string;
      next: string;
      previous: string;
      submit: string;
      results: string;
      yourLevel: string;
      recommendations: string;
      retakeAssessment: string;
      shareResults: string;
    };
    common: {
      viewMore: string;
      viewLess: string;
      learnMore: string;
      getStarted: string;
      download: string;
      share: string;
      bookmark: string;
      unbookmark: string;
      copy: string;
      copied: string;
      loading: string;
      error: string;
      retry: string;
      cancel: string;
      confirm: string;
      save: string;
      edit: string;
      delete: string;
      search: string;
      filter: string;
      sort: string;
      reset: string;
    };
    messages: {
      noResourcesFound: string;
      noPlansFound: string;
      planSaved: string;
      planDeleted: string;
      resourceAdded: string;
      resourceRemoved: string;
      assessmentCompleted: string;
      progressUpdated: string;
      networkError: string;
      serverError: string;
    };
  };
}

export type Language = 'en' | 'zh';