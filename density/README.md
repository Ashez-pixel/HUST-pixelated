# 像素华科 · 像素密度样例

打开 pixel-hust-density.html。默认使用 A 版的原像素密度。B 版仅供对照。点击 A 或 B，或按键盘 A、B 切换。六个定位按钮只变更相机中心和缩放，不另载地标图。用滚轮或双指缩放，用拖动或方向键平移，按 F 查看样例全景。

范围从图书馆、校史馆到南一楼、南大门和关山口，静态斜视。原始投影裁取左上角 (1320,680)、宽 2400 高 1200 的窗口。渲染器按同一镜头两次栅格化，B 的采样间隔减半，长宽各两倍。坐标、楼体尺寸、树木和道路位置不变。小型手绘雕像、校名和灯具仍沿用原有像素图案。

使用 Node.js 和 sharp 运行 node density/render.cjs 重新生成，运行 node density/test.cjs 对照 V0.5 原图并模拟交互。样例仅使用本地已有数据。OSM 派生地图数据 © OpenStreetMap contributors，ODbL 1.0，见 https://www.openstreetmap.org/copyright 。
