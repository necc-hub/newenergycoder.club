import { SPONSOR_CASES, type SponsorCategory } from '../../../data/sponsorCases';

const ZH_CATEGORY_LABELS: Record<SponsorCategory, string> = {
  funding: '资金赞助',
  technology: '技术与物资',
  platform: '算力与平台',
};

const ZH_CASE_TRANSLATIONS: Array<{
  name: string;
  tier: string;
  intro: string;
  support: string[];
  landing: string;
  outcomes: string[];
  links: Array<{ label: string }>;
}> = SPONSOR_CASES.map((item, index) => ({
  name: [
    '开源之夏',
    '立创开源硬件平台',
    'GPUfree 算力自由',
    '脉塔智能',
    '艾迈斯',
    '易百纳社区',
    '明基',
  ][index] ?? item.name,
  tier: [
    '金牌赞助 · ¥12,000',
    '银牌赞助 · ¥8,000',
    '算力伙伴',
    '技术与物资支持',
    '技术与物资支持',
    '平台与社区支持',
    '设备支持',
  ][index] ?? item.tier,
  intro: item.intro,
  support: item.support,
  landing: item.landing,
  outcomes: item.outcomes,
  links: item.links?.map((link) => ({
    label: [
      '开源之夏官网',
      '立创开源广场',
      'GPUfree 官网',
      '脉塔智能官网',
      '艾迈斯官网',
      '易百纳社区',
      '明基官网',
    ][index] ?? link.label,
  })) ?? [],
}));

export const zhSponsorCasesTranslations = {
  eyebrow: '03 // LOCAL CASES',
  title: '赞助记录与落地用途',
  description:
    '以下为团队内部合作记录，保留支持内容、落地情况与官方入口。公开入口用于了解合作方，不等同于交付证明；金额、票据和物资清单按记录口径展示，公开凭证持续补充。',
  countLabel: '共 {count} 家 · 团队页 logo 可定位到此处',
  supportLabel: '支持内容',
  landingLabel: '落地情况',
  outcomeLabel: '案例成果',
  linksLabel: '相关链接',
  viewWebsite: '访问官网',
  categories: ZH_CATEGORY_LABELS,
  items: ZH_CASE_TRANSLATIONS,
};
