import { SPONSOR_CASES, type SponsorCategory } from '../../../data/sponsorCases';

const EN_CATEGORY_LABELS: Record<SponsorCategory, string> = {
  funding: 'Funding',
  technology: 'Technology & Materials',
  platform: 'Compute & Platforms',
};

const EN_CASE_TRANSLATIONS: Array<{
  name: string;
  tier: string;
  intro: string;
  support: string[];
  landing: string;
  outcomes: string[];
  links: Array<{ label: string }>;
}> = SPONSOR_CASES.map((item, index) => ({
  name: [
    'OSPP (Summer of Open Source)',
    'OSHWHUB (LCSC Open Source Hardware)',
    'GPUfree Compute',
    'MyActuator',
    'AMASS',
    'Ebaina Community',
    'BenQ',
  ][index] ?? item.name,
  tier: [
    'Gold Sponsor · ¥12,000',
    'Silver Sponsor · ¥8,000',
    'Compute Partner',
    'Technology & Materials Support',
    'Technology & Materials Support',
    'Platform & Community Support',
    'Equipment Support · Details Pending',
  ][index] ?? item.tier,
  intro: [
    'A joint open-source program by ISCAS, Huawei, and Nanjing Institute of Software Technology, offering real open-source project experience to university students.',
    'An open-source hardware community under LCSC, providing EDA tools, PCB prototyping, component sourcing, and a platform for publishing and sharing hardware projects.',
    'A GPU compute platform for universities and research teams, supporting model training and inference for student projects.',
    'A robotics joint and actuator provider integrating brushless motors, drivers, and gearboxes for collaborative, quadruped, and mobile robots.',
    'A high-current connector and wiring brand serving RC, robotics, and new-energy equipment applications.',
    'An embedded and domestic SoC community with development-board documentation, tutorials, project notes, and technical support.',
    'A display brand covering professional monitors, projectors, and interactive display solutions.',
  ][index] ?? item.intro,
  support: [
    [
      'Funding of ¥12,000 for student open-source projects and competition preparation',
      'Open-source project channels and community mentor resources',
      'Completion records that strengthen members’ engineering portfolios',
    ],
    [
      'Funding of ¥8,000 for hardware prototyping iterations',
      'PCB prototyping and component sourcing channels',
      'Publishing and featured placement for open-source hardware projects',
    ],
    [
      'Free GPU compute credits',
      'Model training and inference environments',
      'Compute support programs for student teams',
    ],
    [
      'Robotics joint and actuator selection support',
      'Motor and driver samples with debugging support',
      'Control protocol integration and parameter tuning advice',
    ],
    [
      'High-current connectors and plugs',
      'Wiring harness and power distribution advice',
      'Safe component selection for high-current circuits',
    ],
    [
      'Embedded development boards and technical documentation',
      'Community tutorials and technical Q&A resources',
      'Domestic SoC solution discussion channels',
    ],
    [
      'Proposed: display equipment for debugging and presentations',
      'Support items and delivery status to be confirmed',
    ],
  ][index] ?? item.support,
  landing: [
    'Members submitted project proposals to OSPP as students and completed development under mentor guidance. Funds were staged by project milestone into boards, prototypes, and integration materials.',
    'Our circuit boards follow the LCSC ecosystem from design to prototyping: schematics and PCBs are built in EasyEDA, validated as samples, then reusable board documentation is published to OSHWHUB.',
    'When local compute is insufficient for visual recognition and algorithm tuning, GPUfree credits run model training and verification, compressing the path from data to deployable model into the competition schedule.',
    'Robot joints impose hard constraints on size, torque, and response. During selection and integration, we worked with MyActuator to fold actuator parameters into mechanical and electrical design, shortening prototype iterations.',
    'Robot chassis and main power rails require stable high-current connections. We adopted AMASS connectors in power distribution to reduce contact resistance and unplug failures, enabling fast maintenance before matches.',
    'While selecting vision and host-computer solutions, we used Ebaina board documentation and field notes; community Q&A shortened driver adaptation and peripheral debugging.',
    'Specific models, quantities, delivery status and actual use will be added after confirmation by both parties.',
  ][index] ?? item.landing,
  outcomes: [
    [
      'Member participation in OSPP projects is verifiable through public selection reports',
      'Completed project development and milestone closure under mentor guidance, forming documented engineering experience',
    ],
    [
      'Control and driver boards prototyped with component sourcing (June 2026 invoice of RMB 840.88 is a team record)',
      'Reusable board documentation compiled into the public ROBOCON 2026 engineering repository',
    ],
    [
      'Vision and AI model training and validation tasks run on GPU compute (RMB 1,000 compute voucher is a team record)',
      'Credit redemption details and training task list to be published once compiled',
    ],
    [
      'RMD motors and drivers integrated into robot servo-system integration (RMB 10,000 purchase credit is a team record)',
      'Motor model list and credit redemption records to be published once compiled',
    ],
    [
      'XT30 / MR30 connectors used on robot power rails for rapid pre-match maintenance',
      'Nov 2024 procurement of 971 pcs / RMB 994.28 with delivery photos on record (team record, listed separately from RMB 600 free support)',
    ],
    [
      'NearLink car and controller integration validated; NearLink controller project open-sourced in a public repository',
      'Board documentation and community Q&A distilled into driver adaptation and embedded learning references',
    ],
    [
      'Completed a ~2-week BenQ 28-inch monitor review trial on a lab debugging desk in June 2025, with a public CSDN review post',
      'Trial covered humanoid R&D and embedded development with positive eye-comfort feedback; long-term sponsorship details remain unconfirmed',
    ],
  ][index] ?? item.outcomes,
  links: item.links?.map((link) => ({
    label: [
      'OSPP website',
      'OSHWHUB',
      'GPUfree website',
      'MyActuator website',
      'AMASS website',
      'Ebaina Community',
      'BenQ website',
    ][index] ?? link.label,
  })) ?? [],
}));

export const enSponsorCasesTranslations = {
  eyebrow: '03 // LOCAL CASES',
  title: 'Sponsorship Records & Usage',
  description:
    'These internal team records preserve support, usage and official destinations. Official links introduce the partners and are not delivery evidence. Amounts, invoices and equipment lists follow the record basis; public evidence is being added progressively.',
  countLabel: '{count} partners · team-page logos link to these cases',
  supportLabel: 'Support provided',
  landingLabel: 'How it was used',
  outcomeLabel: 'Case outcomes',
  linksLabel: 'Related links',
  viewWebsite: 'Visit website',
  categories: EN_CATEGORY_LABELS,
  items: EN_CASE_TRANSLATIONS,
};
