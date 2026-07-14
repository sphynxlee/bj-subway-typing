# BEIJING METRO TYPING｜北京站名打字练习

在真实北京地图上选择地铁线路，用英文或中文站名练习打字。每打对一个字，列车就往下一站推进一段。

对标灵感：[Taiwan Metro Typing](https://tw-metro-typing.yencheng.dev/)

## 功能

- 27 条运营线路 · 500+ 站（含 1–19 号线、市郊线、机场线、西郊线等；亦庄 T1 若公开图源未收录则暂缺）
- 真实经纬度投影地图 + 官方线路色
- 线路区间 / 方向 / 中英站名 / 30 秒或全线
- WPM·CPM、正确率、击站数与列车反馈
- 深色模式

## 文档

- [产品](docs/PRODUCT.md)
- [设计](docs/DESIGN.md)
- [数据](docs/DATA.md)
- [工程](docs/ENGINEERING.md)

## 本机运行

```bash
pnpm install
pnpm data:amap      # 刷新地铁 JSON（已提交时可跳过）
pnpm data:outline
pnpm dev
```

构建：

```bash
pnpm build
pnpm preview
```

## 部署

- 代码：https://github.com/sphynxlee/bj-subway-typing
- 生产站：https://bj-subway-typing.vercel.app
- CD：Vercel 项目 `sphynxlees-projects/bj-subway-typing`（Vite / `pnpm build` / `dist`）

若 CLI 未能自动绑 Git：在 [Vercel 项目 Settings → Git](https://vercel.com/sphynxlees-projects/bj-subway-typing/settings/git) 连接 `sphynxlee/bj-subway-typing`，之后 `main` 推送即自动部署。

本项目不是北京地铁官方服务，仅供打字练习。
