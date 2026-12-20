export function getManualChunk(id) {
  // Keep React runtime and the router stack together to avoid cross-chunk
  // initialization ordering issues in production.
  // 精确匹配 react/react-dom/react-router/scheduler，避免宽泛的 includes("react")
  // 把 @radix-ui/react-* 内部依赖、@floating-ui/react-dom、lucide-react、@gsap/react
  // 等全部吸进首屏必加载的 react-vendor chunk。
  if (
    /node_modules[\\/]react[\\/]/.test(id) ||
    /node_modules[\\/]react-dom[\\/]/.test(id) ||
    /node_modules[\\/]scheduler[\\/]/.test(id) ||
    id.includes("node_modules/react-router") ||
    id.includes("node_modules/@remix-run/router")
  ) {
    return "react-vendor"
  }

  // Radix/浮层公共依赖独立成 chunk，让弹窗、下拉菜单等按页面懒加载
  if (id.includes("@floating-ui") || id.includes("react-remove-scroll") || id.includes("react-style-singleton") || id.includes("get-nonce") || id.includes("aria-hidden") || id.includes("detect-node-es")) {
    return "radix-core"
  }

  if (id.includes("@radix-ui/react-dialog")) {
    return "radix-dialog"
  }
  if (id.includes("@radix-ui/react-dropdown-menu")) {
    return "radix-dropdown"
  }
  if (id.includes("@radix-ui/react-select")) {
    return "radix-select"
  }
  if (id.includes("@radix-ui/react-tabs")) {
    return "radix-tabs"
  }
  if (id.includes("@radix-ui/react-toast")) {
    return "radix-toast"
  }
  if (id.includes("@radix-ui/react-tooltip")) {
    return "radix-tooltip"
  }
  if (id.includes("@radix-ui")) {
    return "radix-base"
  }
  if (id.includes("lucide-react")) {
    return "icons"
  }

  if (id.includes("framer-motion")) {
    return "animations"
  }

  if (id.includes("tailwind-merge")) {
    return "tailwind-merge"
  }
  if (id.includes("tailwindcss-animate")) {
    return "tailwind-animate"
  }
  if (id.includes("@tailwindcss/typography")) {
    return "tailwind-typography"
  }
  if (id.includes("clsx") || id.includes("class-variance-authority")) {
    return "style-utils"
  }

  if (id.includes("zustand")) {
    return "state-management"
  }

  if (id.includes("react-markdown")) {
    return "react-markdown"
  }
  if (id.includes("remark-gfm")) {
    return "remark-gfm"
  }
  if (id.includes("remark") || id.includes("rehype")) {
    return "markdown-processors"
  }

  if (id.includes("react-syntax-highlighter") || id.includes("prismjs")) {
    return "syntax-highlighter"
  }

  if (id.includes("@vercel/analytics")) {
    return "vercel-analytics"
  }
  if (id.includes("@vercel/speed-insights")) {
    return "vercel-insights"
  }
  if (id.includes("@sentry/react")) {
    return "sentry-react"
  }
  if (id.includes("@sentry/tracing")) {
    return "sentry-tracing"
  }
  if (id.includes("@sentry")) {
    return "sentry-core"
  }

  if (id.includes("react-i18next")) {
    return "react-i18next"
  }
  if (id.includes("i18next")) {
    return "i18next-core"
  }

  if (id.includes("react-helmet-async")) {
    return "react-helmet"
  }

  if (id.includes("node_modules")) {
    return undefined
  }
}
