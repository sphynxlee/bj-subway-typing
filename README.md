# BEIJING SUBWAY TYPING｜北京地铁站名打字

在真实北京地图上选择地铁线路，用英文或中文站名练习打字。每打对一个字，列车就往下一站推进一段。

## 功能

- 27 条运营线路 · 500+ 站（含 1–19 号线、市郊线、机场线、西郊线等；亦庄 T1 若公开图源未收录则暂缺）
- 高德底图 + 官方线路色
- 线路区间 / 方向 / 中英站名 / 30 秒或全线
- WPM·CPM、正确率、完成站数与列车反馈
- 深色模式

## 文档

- [产品](docs/PRODUCT.md)
- [设计](docs/DESIGN.md)
- [数据](docs/DATA.md)
- [工程](docs/ENGINEERING.md)

## 本机运行

```bash
pnpm install
pnpm data:amap      # 刷新地铁 JSON（可跳过，仓库内已有数据）
pnpm data:outline   # 刷新中国省市底图
pnpm dev
```

构建：

```bash
pnpm build
pnpm preview
```

本项目不是北京地铁官方服务，仅供打字练习。
