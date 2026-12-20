/**
 * GSAP 插件集中注册（side-effect 模块）。
 *
 * 历史上插件在 main.tsx 顶层注册，导致 gsap 被打进入口 chunk，
 * 所有路由首屏都要下载。现在改为：任何用到 gsap 的组件 import 本模块，
 * 插件注册跟随该路由的懒加载 chunk 一起加载，入口 chunk 不再包含 gsap。
 *
 * 用法：import '@/lib/gsapSetup'  （依赖模块副作用，Rollup 不会 tree-shake 掉）
 */
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { Flip } from 'gsap/Flip'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip)
}

export { gsap, ScrollTrigger, SplitText, Flip }
