# BEIJING SUBWAY TYPING

Practice typing Beijing subway station names on a real city map. Pick a line, type in English or Chinese, and the train advances as you get each character right.

[中文说明](#中文)

## Features

- 27 operating lines · 500+ stations (Lines 1–19, suburban, airport, Xijiao, etc.; Yizhuang T1 may be missing when absent from the public source)
- Amap basemap + official line colors
- Line runs / direction / EN·ZH station names / 30s · 60s · full-line modes
- WPM·CPM, accuracy, stations cleared, journey trail + train marker
- Dark mode
- Tiered result screen (with confetti on high scores)

## Docs

- [Product](docs/PRODUCT.md)
- [Design](docs/DESIGN.md)
- [Data](docs/DATA.md)
- [Engineering](docs/ENGINEERING.md)

## Local development

```bash
pnpm install
pnpm data:amap      # refresh metro JSON (optional; repo already includes data)
pnpm data:outline   # refresh China province outline
pnpm dev            # http://127.0.0.1:5173/
```

Build:

```bash
pnpm build
pnpm preview
```

Branching: develop on `dev`, open a PR into `main`.

## Contact

GitHub: [sphynxlee](https://github.com/sphynxlee)

## Disclaimer

This is **not** an official Beijing Subway product. For typing practice only. Map and line data come from Amap and public Beijing Metro references.

---

## 中文

在真实北京地图上选择地铁线路，用英文或中文站名练习打字。每打对一个字，列车就往下一站推进一段。

### 功能

- 27 条运营线路 · 500+ 站（含 1–19 号线、市郊线、机场线、西郊线等；亦庄 T1 若公开图源未收录则暂缺）
- 高德底图 + 官方线路色
- 线路区间 / 方向 / 中英站名 / 30 秒 · 60 秒 · 全线
- WPM·CPM、正确率、完成站数，以及线路进度与列车标记
- 深色模式
- 结果页按准度分档（高分撒花）

### 文档

- [产品](docs/PRODUCT.md)
- [设计](docs/DESIGN.md)
- [数据](docs/DATA.md)
- [工程](docs/ENGINEERING.md)

### 本机运行

```bash
pnpm install
pnpm data:amap      # 刷新地铁 JSON（可跳过，仓库内已有数据）
pnpm data:outline   # 刷新中国省市底图
pnpm dev            # http://127.0.0.1:5173/
```

构建：

```bash
pnpm build
pnpm preview
```

开发习惯：在 `dev` 分支开发提交，再 PR 到 `main`。

### 联系

GitHub：[sphynxlee](https://github.com/sphynxlee)

### 声明

本项目**不是**北京地铁官方服务，仅供打字练习。地图和线路数据来自高德与公开北京地铁资料。
