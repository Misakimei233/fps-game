# Dust II · A 点竞技对战（Web 3D FPS）

在线试玩：https://game.misakimei.top/

基于 Three.js + `three-mesh-bvh` 构建的浏览器端 CS2 风格 Dust II A 点爆破竞技 FPS，包含完整的第一人称武器模型（AK-47 / AWP 开镜 / 匕首 / 战术手套 / C4）、5 名战术 AI Bot（走 A 大与 A 小拉枪、找掩体与下包）、攻防互换回合制、小地图雷达、击杀播报与空间遮挡音效。

## 主要优化与部署适配

- **Cloudflare Workers 静态资源优化**：将 Dust II A 点地图 GLB 内嵌的 46 张 PBR WebP 贴图优化至 1024px 级高压缩比（32.25 MB → 14.92 MB），满足 Cloudflare Workers 25 MiB 单文件限制并显著缩短首屏加载时间。
- **中文竞技界面与品牌定制**：本地化入口与关键播报提示，移除外部平台冗余钩子与重型测试依赖，精简打包链路。
- **即开即玩部署配置**：内置 `wrangler.jsonc` 与 `.node-version`，推送至 GitHub 即可由 Cloudflare Workers 自动构建并发布至 `game.misakimei.top`。

## 本地运行与构建

```bash
pnpm install
pnpm dev      # 本地预览 http://localhost:5188
pnpm build    # 生产构建输出至 dist/
```

## 操作说明

- `WASD` 移动 · `Shift` 下蹲 · `Ctrl` 静步 · `Space` 跳跃
- `1 / 2 / 3` 切换 AK-47 / AWP / 匕首 · 左键开火 · 右键 AWP 开镜 · `R` 换弹 · `E` 长按下包/拆包
