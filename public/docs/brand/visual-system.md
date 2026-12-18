---
title: NEC 品牌视觉规范 · 蓝黑工业版
description: 色板 token、双模式规则、几何约束、组件用法与印前参考
order: 1
---

# NEC 品牌视觉规范 · 蓝黑工业版

> 版本 1.0 · 适用于官网、Hub、文档、PPT、队服、展板与赞助物料
> 一句话：**墨青打底，藏青立结构，破晓青只留给该亮的地方。**

## 1. 设计原则

1. **高反差、低装饰**：深色底 + 细线结构，靠排版和留白建立秩序，不靠渐变与阴影。
2. **一个锋芒色**：破晓青是唯一的强调色，出现频率不超过画面 10%。
3. **几何要硬**：2px 圆角、1px 边框、45° 切角；不使用大圆角、柔软投影、拟物质感。
4. **双模式同一身份**：暗色是展示端（主站、招新、赞助页），亮色是工作端（Hub、文档、表格）。

## 2. 色板

### 2.1 核心色

| Token | 色值 | HSL | 角色 | 使用面积 |
| --- | --- | --- | --- | --- |
| `--nec-bg-void` | `#070A1D` | `231 61% 7%` | 绝对底色（暗色背景） | 大面积 |
| `--nec-bg-ink` | `#0B1033` | `232 65% 12%` | 结构表面（数据条、次级区块、卡片） | 中面积 |
| `--nec-bg-navy` | `#141B5E` | `234 53% 22%` | 强区块（CTA 面板、品牌大色块、徽章底） | 点缀 |
| `--nec-border` | `#1E285E` | `231 52% 24%` | 1px 分隔线与描边 | 线 |
| `--nec-royal` | `#1A2FA0` | `231 72% 36%` | NEC 蓝：品牌主色、浅色模式主按钮 | 点缀 |
| `--nec-cyan` | `#1FA9E8` | `199 81% 52%` | 破晓青：强调色、主 CTA、编号焦点 | ≤10% |
| `--nec-cyan-hover` | `#4FC3F7` | `199 87% 64%` | 破晓青悬停态 | — |

### 2.2 文字阶

| Token | 色值 | 用途 |
| --- | --- | --- |
| `--nec-text-primary` | `#FFFFFF` | 暗底大标题、关键数字 |
| `--nec-text-strong` | `#E2E8F0` | 暗底条目引言 |
| `--nec-text-body` | `#CBD5E1` | 暗底正文 |
| `--nec-text-secondary` | `#94A3B8` | 暗底说明、图注以外的次级信息 |
| `--nec-text-muted` | `#5A6472` | 装饰性元信息（英文眉标、FIG 编号） |

### 2.3 投放比例

- **60%** 墨青 / 雾灰蓝底
- **30%** 藏青结构面 + 白色文字
- **10%** 破晓青（强调）+ NEC 蓝（品牌锚点）

破晓青不得用于大面积色块、背景、整段文字；它只出现在：主 CTA、栏目编号、等级文字、状态点、列表短横线、hover 态。

### 2.4 印前参考（CMYK 近似值，需打样确认）

| 色值 | CMYK 参考 | 说明 |
| --- | --- | --- |
| `#070A1D` | 75 / 68 / 0 / 89 | 大面积暗底建议改用「C60 M50 Y40 K100」避免叠印发灰 |
| `#0B1033` | 78 / 69 / 0 / 80 | |
| `#141B5E` | 79 / 71 / 0 / 63 | |
| `#1E285E` | 68 / 57 / 0 / 63 | 细线印刷建议至少 0.25pt |
| `#1A2FA0` | 84 / 71 / 0 / 37 | 有专色条件时优先专蓝，四色易偏紫 |
| `#1FA9E8` | 87 / 27 / 0 / 9 | 浅色底上印细字需加深一档 |
| `#4FC3F7` | 66 / 8 / 0 / 3 | |
| `#94A3B8` | 33 / 20 / 0 / 28 | |
| `#5A6472` | 59 / 49 / 0 / 55 | 小字不要用此色，改 `#94A3B8` |

队服、亚克力铭牌、贴纸这类实体物料上，**墨青与藏青比亮青更耐脏、更控色**；破晓青只做小面积点缀（编号、标识点、细线）。

## 3. 双模式规则

| 场景 | 底色 | 表面 | 强调 | 文字 |
| --- | --- | --- | --- | --- |
| 暗色展示端 | `#070A1D` | `#0B1033` / `#141B5E` | 破晓青 `#1FA9E8` | 白 → `#CBD5E1` |
| 亮色工作端 | `#F4F6FB` | `#FFFFFF` | NEC 蓝 `#1A2FA0`（主）+ 破晓青（交互态） | `#070A1D` → `#5A6472` |

切换只换底色与主色，**不换字体、不换几何、不换编号格式**——这是「同一个团队、不同工作模式」的识别锚点。

## 4. 几何

- 圆角：`2px`（`rounded-[2px]`）。编辑型页面不使用 8px 以上圆角。
- 边框：`1px solid #1E285E`，用于分隔区块与图框；不使用投影表达层级。
- 切角：主 CTA 用 45° 切角（10px），只用于按钮，避免影响文字可读性。
- 栅格：8pt 基准；区块纵向间距 64 / 96 / 128，条目之间用 1px 线而非卡片阴影区分。

```tsx
// 45° 切角
const CUT_CORNER = {
  clipPath:
    'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)',
}
```

## 5. 排版

| 层级 | 桌面 | 移动 | 字重 | 说明 |
| --- | --- | --- | --- | --- |
| H1 | 48–60px | 36–40px | 900 | 行高 1.05，字距 −0.02em，最多两行 |
| H2 | 24–30px | 22–24px | 700 | 与上一区块用 1px 线分隔 |
| 正文 | 18px | 16px | 400 | 行宽 60–75 字符（约 8/12 栏） |
| 条目名 | 24px | 22px | 700 | 合作方/项目名 |
| 元信息 | 12px | 12px | 400 | 等宽字体，字距 0.18em |

字体建议：

- 中文：思源黑体 SC / 阿里巴巴普惠体（网页用系统无衬线回退）
- 等宽：JetBrains Mono / IBM Plex Mono（编号、图注、英文眉标）

编号格式统一为 `NN // TAG`：

```
01 // WHY
02 // CASE FILES
03 // HOW
04 // CONTACT
FIG.01 / TECH SHARING
```

## 6. 组件用法

### 主 CTA

```tsx
<Button
  className="rounded-[2px] bg-nec-cyan font-bold text-nec-ink hover:bg-nec-cyan-hover"
  style={CUT_CORNER}
>
  22230635@czu.cn
</Button>
```

- 底色破晓青 + 墨青粗体字，**不要**白字（对比不足且失去工业感）
- 一屏最多一个主 CTA

### 次 CTA

```tsx
<Button
  variant="outline"
  className="rounded-[2px] border-nec-line bg-transparent text-white hover:border-nec-cyan hover:text-nec-cyan-hover"
>
  +86 158 9600 0818
</Button>
```

### 栏目眉标

```tsx
<div className="flex items-baseline gap-3">
  <span className="font-mono text-xs tracking-[0.18em] text-nec-cyan">02 // CASE FILES</span>
  <span className="text-sm text-nec-sub">合作方档案</span>
</div>
```

### 数据条

```tsx
<section className="border-y border-nec-line bg-nec-ink">
  <div className="container grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
    <div className="md:border-l md:border-nec-line md:pl-5 md:first:border-l-0 md:first:pl-0">
      <p className="font-mono text-3xl font-bold">7</p>
      <p className="mt-2 text-sm text-white">家合作方</p>
      <p className="mt-1 text-xs text-nec-sub">资金、器件、算力与设备</p>
    </div>
  </div>
</section>
```

### 列表短横线

```tsx
<li className="flex gap-3 text-base leading-relaxed text-nec-body">
  <span aria-hidden className="mt-2.5 h-px w-5 shrink-0 bg-nec-cyan" />
  <span>免费 GPU 算力额度</span>
</li>
```

### 图注

```tsx
<figcaption className="mt-2 font-mono text-xs tracking-wide text-nec-mute">
  FIG.01 / TECH SHARING
</figcaption>
```

## 7. 物料落地

- **队服**：藏青 `#141B5E` 为底，破晓青只做小标或袖口线；避免整件亮青。
- **亚克力铭牌 / 展板**：墨青底 + 1px 冷灰线 + 破晓青编号，字号按 3 米可视距离放大 1.5 倍。
- **贴纸**：单色墨青 + 破晓青；不做渐变。
- **PPT**：封面用墨青满版 + 白色标题 + `01 //` 眉标；正文页用亮色纸面，标题 NEC 蓝，强调破晓青。
- **赞助物料**：合作方 logo 一律放在白色底块上（`#FFFFFF`，2px 圆角，内边距 8px），保证任何深底下都可读。

## 8. 不要这样做

- 不要用大面积亮青做背景或整段文字。
- 不要在暗底上用小号 `#5A6472` 文字（对比不足，改 `#94A3B8`）。
- 不要混用超过 2px 的圆角、彩色阴影、玻璃拟态。
- 不要给破晓青按钮配白字。
- 不要在同一个页面同时出现品牌绿与破晓青——绿色只保留给语义状态（成功、进度、等级）。
- 不要把合作方 logo 直接叠在深色照片上。

## 9. 代码索引

| 内容 | 位置 |
| --- | --- |
| CSS 变量与主题映射 | `src/index.css`（`:root` / `.dark`） |
| Tailwind 颜色组 | `tailwind.config.js`（`nec.*`） |
| 参考实现 | `src/pages/SponsorsPage.tsx` |
| 合作方数据 | `src/data/sponsorCases.ts` |

Tailwind 类名对照：

```
bg-nec-void  bg-nec-ink  bg-nec-navy
border-nec-line
text-nec-cyan  text-nec-cyan-hover
text-nec-fg  text-nec-strong  text-nec-body  text-nec-sub  text-nec-mute
```
