---
title: Go2 机器狗实战（三）：给机器狗装上眼睛，四路感知链路与实时可视化
published: 2026-12-09
draft: false
description: 承接前两篇的控制与 Agent 决策，这一篇补全感知层：状态采集、第一视角视频、3D 点云三路上行数据如何从真狗回到浏览器，附完整架构与关键代码。
tags:
  - 具身智能
  - Go2
  - WebSocket
  - DDS
  - 点云
  - 机器视觉
category: 具身智能
series: Go2 机器狗实战
seriesOrder: 3
slug: go2-ji-qi-gou-shi-zhan-san-gei-ji-qi-gou-zhuang-shang-yan-jing-si-lu-gan-zhi-lian-lu-yu-shi-shi-ke-shi-hua
---

> 具身智能系列第三篇。前两篇解决了"怎么让狗动"，这一篇解决"怎么知道狗看到了什么、自己处于什么状态"。状态、视频、点云三路上行数据，补上感知这块拼图，闭环才算真正合上。

## 一、为什么这一篇讲"感知"

具身智能的完整闭环是**感知 → 决策 → 执行**。回看这个系列：

| 篇目 | 解决的问题 | 数据方向 | 对应环节 |
|---|---|---|---|
| 第一篇 | 网页按钮控制真狗 | 下行：人 → 狗 | 执行 |
| 第二篇 | Agent 自然语言控狗 | 下行：语言 → 动作 | 决策 |
| **第三篇（本篇）** | 狗的状态与视野回到网页 | **上行：狗 → 人** | **感知** |

前两篇完成后，系统其实是个"哑巴"——指令发得出去，但狗过得好不好、看到了什么，网页一无所知。**感知链路就是把机器人的传感器数据搬回人的眼前**，让操作者能根据现场情况做下一步决策。

这次实现三路上行数据，各有各的脾气：

- **状态**是结构化小数据，几百字节，追求稳定
- **视频**是中等体积的连续帧，追求低延迟
- **点云**是原始数据怪兽，一帧几 MB，追求压缩

## 二、整体架构：从单向控制到双向闭环

原来只有"指令下行 + 回执上行"两条线，现在扩展成四路，云服务器 `relay.py` 成了所有数据的分流中心：

```
┌──────────────────── 浏览器前端 ────────────────────┐
│  动作演示        视频画面        点云数据          │
└──────┬──────────────▲──────────────▲──────────────┘
       │ ① 指令 JSON   │ ② 状态 JSON   │ ③ 视频  ④ 点云
       ▼               │               │
┌──────────────── 云服务器 relay.py :8765 ───────────┐
│       role 分流：client / robot / state / video / cloud  │
└──────┬──────────────▲──────────────▲──────────────┘
       ▼               │               │
┌──────────────── 虚拟机 go2_all.py ────────────────┐
│  ① 指令控制  ② 状态采集  ③ 相机取帧  ④ 点云订阅      │
└──────┬──────────────▲──────────────▲──────────────┘
       ▼               │               │
   Go2 机器狗  ←── DDS / CycloneDDS ──→  传感器
   192.168.123.18
```

关键设计：三路上行数据都走 WebSocket，但用不同的 `role` 身份连接，服务器按角色广播给所有前端。这样三条链路**互不干扰**——点云卡了不影响视频，视频断了状态照常显示。

## 三、状态采集：最轻的一路

### 线程隔离与快照

状态数据来自 Go2 的两个 DDS 话题：`rt/lf/sportmodestate`（姿态、高度、速度、温度）和 `rt/lf/lowstate`（电压）。订阅后每 0.5 秒把快照发一次：

```python
def on_sport(msg: SportModeState_):
    imu = msg.imu_state
    rpy = imu.rpy if imu is not None else [0.0, 0.0, 0.0]
    h = float(msg.body_height)
    pose = "standing" if h > 0.25 else ("lying" if h < 0.15 else "transition")
    state.update({
        "height": round(h, 3),
        "speed": round((float(msg.velocity[0])**2 + float(msg.velocity[1])**2) ** 0.5, 2),
        "pose": pose,
        "temp": int(imu.temperature),
    })
```

这里有个线程模型问题：DDS 回调在**子线程**触发，WebSocket 上报跑在 **asyncio 主线程**。两边不能直接操作同一个变量，否则会竞态。做法是用一个全局字典 `state` 做缓冲——回调只写，上报任务读的是 `dict(state)` 快照，天然隔离。

电量没有直接的 DDS 字段，用电压粗算：`(电压 - 28) / 5.6 × 100`，28V 算空电，33.6V 算满电。够用，但不精确。
![20261209-205901-paste](/assets/images/posts/2026-12-09-go2-ji-qi-gou-shi-zhan-san-gei-ji-qi-gou-zhuang-shang-yan-jing-si-lu-gan-zhi-lian-lu-yu-shi-shi-ke-shi-hua/20261209-205901-paste.png)
{页面展示}
## 四、视频链路：把延迟压下来

第一版视频用 `base64` 编码 JPEG，塞进 JSON 发送。能跑，但慢——base64 让体积膨胀 33%，前端每次还要全量解码 `data:image/jpeg;base64,...` 字符串。

优化后的链路：

```python
code, data = client.GetImageSample()   # 返回一帧 JPEG 的 bytes
frame = squeeze(bytes(data))           # PIL 压到 640x480、quality 60
await ws.send(frame)                   # 裸二进制，无 base64、无 JSON
```

`GetImageSample()` 是宇树 SDK `VideoClient` 的方法，一次调用取一帧 JPEG——**不是连续视频流**，所谓"实时画面"是靠脚本循环调用拼出来的。所以取帧放在独立线程，上报放主线程，中间用 `maxsize=1` 的队列只保留最新帧，绝不积压旧帧。

前端这边，收到二进制帧后用 `URL.createObjectURL` 直接显示，比 data URI 快得多：

```javascript
if (e.data instanceof Blob) {
  const url = URL.createObjectURL(e.data);
  img.src = url;
  if (lastUrl) URL.revokeObjectURL(lastUrl);
  lastUrl = url;
}
```

三处优化加起来，帧率从个位数提到稳定的 `8fps`，延迟肉眼可见地降下来了。
![20261209-205731-paste](/assets/images/posts/2026-12-09-go2-ji-qi-gou-shi-zhan-san-gei-ji-qi-gou-zhuang-shang-yan-jing-si-lu-gan-zhi-lian-lu-yu-shi-shi-ke-shi-hua/20261209-205731-paste.png)

## 五、点云链路：从几 MB 压到几十 KB

### 降采样与量化

点云是三路里数据最大的。Go2 雷达发布的 `rt/utlidar/cloud_deskewed` 一帧有几万个点，每个点 `x/y/z/intensity` 四个 `float32` 共 16 字节——原样发浏览器，网络和中继都扛不住。

**第一步：降采样 + 量化**

```python
xyz = np.frombuffer(arr[:, :12].tobytes(), dtype="<f4").reshape(-1, 3)
xyz = xyz[::20]                          # 每 20 个点取 1 个
q = np.clip(xyz * 100, -32768, 32767).astype("<i2")  # float 米 → int16 厘米
frame = b"PCLD" + struct.pack("<H", len(q)) + q.tobytes()
```

一帧压到 4000 个点、每点 6 字节，总共约 24KB——比原始几 MB 小了两个数量级。

**第二步：不需要建图**

这里有个认知误区：以为要拿到点云必须先启动 SLAM 建图。实际上雷达开机就持续发布点云，建图服务只是订阅者之一。直接订阅 `rt/utlidar/cloud_deskewed` 就能拿到数据，省掉了整套 ROS2 + RViz2 的桥接。

### 前端 3D 渲染

**第三步：前端 3D 渲染**

前端用一个 `canvas` 手写透视投影，把 `x/y/z` 投到 2D 屏幕，按 `z` 高度着色，支持拖动旋转和滚轮缩放。纯原生实现，不依赖任何外部 3D 库——汇报现场断网也能显示。

`PCLD` 这个魔数还有个妙用：视频帧是 JPEG（开头 `0xFFD8`），点云帧开头是 `PCLD`，前端读前 4 字节就能区分两类二进制数据。
![20261209-205633-paste](/assets/images/posts/2026-12-09-go2-ji-qi-gou-shi-zhan-san-gei-ji-qi-gou-zhuang-shang-yan-jing-si-lu-gan-zhi-lian-lu-yu-shi-shi-ke-shi-hua/20261209-205633-paste.png)

## 六、中继服务器的扩展

`relay.py` 从最初的"指令广播器"扩展成五路分流中心：

| role | 连接方 | 数据 |
|---|---|---|
| `client` | 浏览器 | 接收所有广播 |
| `robot` | 虚拟机 | 收指令、发回执 |
| `state` | 虚拟机 | 状态 JSON |
| `video` | 虚拟机 | 二进制 JPEG |
| `cloud` | 虚拟机 | 二进制 PCLD |

两处关键改动：广播从串行 `for` 循环改成 `asyncio.gather` 并发，避免慢客户端拖住其他人；`serve()` 加 `max_size=None`，否则 websockets 默认的 1MB 上限会拒绝大帧。

## 七、踩过的坑

**延迟的锅不在网络。** 一开始点按钮半天没反应，查下来是两个原因叠加：后端对才艺动作先 `StandUp()` 再 `sleep(3)` 等站稳，而前端动画又卡在回执之后才播——3 秒物理时间加上往返，体感就是"点了没反应"。解法是前端点击即播动画，不等回执。

**自动重启的幽灵进程。** 虚拟机上有个 systemd 服务 `go2-real-robot.service`，`Restart=always`，杀掉真狗脚本它自动拉起，一直占着 `robotA` 身份报 `send request error`。最后 `systemctl stop` + `disable` 才解决。

**外来的模拟器抢指令。** 服务器上有另一个 `role=robot` 的连接以 `VM-Sim` 身份接入，只支持少数动作，导致点"比心"收到 `ok:false`。这类问题说明广播架构下**身份隔离**很重要——生产环境应该给 robot 加白名单。

## 八、写在最后

做完这一篇，再看具身智能的闭环就清晰了：**执行**让物理世界改变，**感知**让数字世界知道改变的结果。缺了感知，机器人只是个远程遥控的玩具；补上感知，操作者才能根据现场画面和状态做实时判断，这才是"智能体"而不是"遥控车"。

三路上行数据里，我最喜欢点云——把几百万字节的激光雷达数据压成几十 KB，穿过云服务器送到浏览器，再用手写的投影算法画成能旋转的 3D 图形。这中间每一步都是工程权衡：**什么该丢、什么该留、什么可以近似**。具身智能的魅力大概就在这里，它不是纯算法，而是算法、系统和物理世界的交界。

代码已开源：[Gitee 仓库](https://gitee.com/li-jingxings-search/embodied-intelligence)。前两篇见《Go2 机器狗实战》系列。

---

> 本文是具身智能系列第三篇。完整链路已在真机验证通过：页面按钮控制 18 种动作、状态面板实时跳动、第一视角画面流畅回传、3D 点云可交互旋转。
