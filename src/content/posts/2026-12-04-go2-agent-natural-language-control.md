---
title: Go2 机器狗实战（二）：给 Agent 装上手，用一句话控制真狗
published: 2026-12-04
draft: false
description: 承接上一篇 WebSocket 远程控制，记录如何把大语言模型 Agent 部署到云服务器、与虚拟机相连，并打通 Agent、服务器、虚拟机、真狗四者的互通链路，最终用自然语言让真狗站立、卧倒、打招呼、比爱心。附完整架构与关键代码。
tags:
  - 具身智能
  - Agent
  - Go2
  - WebSocket
  - DDS
category: 具身智能
series: Go2 机器狗实战
seriesOrder: 2
slug: go2-agent-natural-language-control
---
---
title: "Go2 机器狗实战（二）：给 Agent 装上手，用一句话控制真狗"
description: "承接上一篇 WebSocket 远程控制，记录如何把大语言模型 Agent 部署到云服务器、与虚拟机相连，并打通 Agent、服务器、虚拟机、真狗四者的互通链路，最终用自然语言让真狗站立、卧倒、打招呼、比爱心。附完整架构与关键代码。"
pubDate: 2026-12-04
tags:
  - 具身智能
  - Agent
  - Go2
  - WebSocket
  - DDS
category: 具身智能
series: Go2 机器狗实战
---

> 具身智能系列第二篇。上一篇用网页按钮 + WebSocket 控制了真狗，这次给它装上"大脑"——说一句话，Agent 自己决定调用哪个动作。

## 一、整体架构与互通关系

这篇的主角是**四个角色怎么连起来**：用户浏览器、云服务器上的 Agent、Ubuntu 虚拟机、真狗。

最终形态是三段通信，每段用不同协议：

| 段落 | 协议 | 承载内容 |
|---|---|---|
| 浏览器 → 云服务器 Agent | `WebSocket` | 自然语言、Agent 回答 |
| 云服务器 → 虚拟机 | `WebSocket` | 动作指令、执行回执 |
| 虚拟机 → 真狗 | `DDS` | 运动控制、状态上报 |

```
用户浏览器「让狗站起来」
   │  WebSocket  (经 Caddy :80 反代)
   ▼
┌─────────────────────────────────────────┐
│ 云服务器 193.112.22.14                   │
│  ┌───────────────────────────────────┐  │
│  │ Agent Runtime (:8787)             │  │
│  │  DeepSeek 理解意图 → controlGo2   │  │
│  └───────────────┬───────────────────┘  │
│                  │ 作为 client 连入      │
│  ┌───────────────▼───────────────────┐  │
│  │ Relay (:8765)  WebSocket 广播中继 │  │
│  └───────────────┬───────────────────┘  │
└──────────────────┼──────────────────────┘
                   │ role=robot&id=robotA
                   ▼
┌─────────────────────────────────────────┐
│ Ubuntu 虚拟机 (192.168.56.101)           │
│  go2_real_robot.py                      │
│  收指令 → unitree_sdk2py → 动作方法      │
└──────────────────┼──────────────────────┘
                   │ DDS (CycloneDDS / UDP 多播)
                   ▼
            GO2 机器狗 (192.168.123.18)
```

**一句话串起来**：用户说话 → `Agent` 用模型判断该做什么 → 调 `controlGo2` 工具以 `client` 身份连 `relay` 发指令 → `relay` 广播给虚拟机里的 `robot` 客户端 → 虚拟机调 `unitree_sdk2py` → 通过 `DDS` 让真狗动 → 回执原路返回。

> **重要**：密钥（`.env` 里的 `DEEPSEEK_API_KEY`）务必放进 `.gitignore`，绝不要提交到公开仓库。

## 二、把 Agent 部署到服务器

源码放 `/home/ubuntu/agent-go2/`，配置写在 `runtime/.env`：

```bash
DEEPSEEK_API_KEY=your_deepseek_api_key
DEEPSEEK_MODEL=deepseek-v4-pro
PORT=8787
WEB_PASSWORD=change-me
AGENT_CWD=/home/ubuntu/agent-runtime-workspace
```

前端构建到 `/var/www/agent-runtime/`，用 `pm2` 托管进程：

```bash
pm2 start ./node_modules/.bin/tsx --name agent-runtime -- apps/server.ts
pm2 save
```

`Caddy` 挂在 `:80`，一边托管静态页面，一边把 `WebSocket` 反代到 `8787`：

```caddyfile
:80 {
    handle /agent-runtime/ws {
        reverse_proxy 127.0.0.1:8787
    }
    handle /agent-runtime/* {
        uri strip_prefix /agent-runtime
        root * /var/www/agent-runtime
        try_files {path} /index.html
        file_server
    }
}
```

## 三、服务器与虚拟机相连

这段用现成的 `relay.py`——一个 `WebSocket` 广播中继，监听 `8765`。虚拟机以 `robot` 身份连入：

```
ws://193.112.22.14:8765/ws?role=robot&id=robotA
```

`go2_real_robot.py` 收到指令后映射成 SDK 方法：

```python
SERVER = "ws://193.112.22.14:8765/ws"

CMD_MAP = {
    "stand": "StandUp",      # 站立
    "liedown": "StandDown",  # 卧倒
    "hello": "Hello",        # 打招呼
    "sit": "Sit",            # 坐下
    "rise": "RiseSit",       # 起坐
    "damp": "Damp",          # 阻尼放松
    "heart": "Heart",        # 比爱心（SDK 原生支持）
}

async def run(robot_id, sport):
    url = f"{SERVER}?role=robot&id={robot_id}"
    async with connect(url) as ws:
        async for msg in ws:
            data = json.loads(msg)
            method = CMD_MAP.get(data.get("cmd"))
            if method:
                getattr(sport, method)()
            await ws.send(json.dumps({"id": data.get("id"), "ok": bool(method)}))
```

用 `systemd` 保证掉线自动重连：

```ini
[Service]
Type=simple
User=embodiedai
ExecStart=/usr/bin/python3 -u /home/embodiedai/go2_real_robot.py enp0s9 robotA
Restart=always
RestartSec=10
```

## 四、打通 Agent 与 relay：关键缺口

最容易被忽略的问题：**虚拟机连的是 `relay`（8765），Agent 在 `8787`**，两者之间没有连接——Agent 手里没有"发指令给 relay"的工具。

这就是 Agent 开发的核心：**工具是 Agent 的手**。模型再聪明，没工具只能"说"不能"做"。

`runtime/tools/controlGo2.ts`：

```typescript
const actionSchema = z
  .enum(["stand", "liedown", "hello", "sit", "rise", "damp", "heart"])
  .describe("stand=站立, liedown=卧倒, hello=打招呼, heart=比爱心");

export function createControlGo2Tool(): Tool<{ action: z.infer<typeof actionSchema> }> {
  const base = process.env.GO2_RELAY_URL || "ws://127.0.0.1:8765/ws";
  return {
    name: "controlGo2",
    description: "控制 GO2 机器狗。「比心」→ heart",
    schema: z.object({ action: actionSchema }),
    async run(input) {
      const msgId = Date.now() + Math.floor(Math.random() * 1000);
      return await new Promise<string>((resolve) => {
        const ws = new WebSocket(`${base}?role=client&id=agent-${msgId}`);
        ws.on("open", () => ws.send(JSON.stringify({
          id: msgId, cmd: input.action, who: "agent"
        })));
        ws.on("message", (raw) => {
          const data = JSON.parse(raw.toString());
          if (data.id !== msgId) return;   // 只认自己的回执
          resolve(data.ok ? "✅ 已执行" : "❌ 失败");
        });
        ws.on("error", (e) => resolve(`❌ 连接失败：${e.message}`));
      });
    },
  };
}
```

一个工具 = **名字 + 给模型看的说明 + 入参 schema + 真正干活的 `run()`**。`description` 决定模型会不会用、用得对不对。

然后在 `server.ts` 注册，并改系统提示词告诉模型"何时用它"：

```typescript
const registry = new ToolRegistry()
  .register(createControlGo2Tool());
```

```typescript
systemPrompt: "用户要求站立、趴下、打招呼、比心时，直接用 controlGo2 工具。"
```

> 注册工具却不改提示词，模型可能"视而不见"。加新动作要**三处同步改**：Agent 枚举、提示词、虚拟机 `CMD_MAP`。

实测「比个心」的事件流：

```
tool_call:    controlGo2({action: heart})
tool_result:  ✅ 机器狗已执行：比爱心（heart）
final_answer: 机器狗已经比心啦 ❤️🐕
```

## 五、虚拟机与真狗：DDS 这一段

真狗的 `192.168.123.18` 和虚拟机 `enp0s9`（`192.168.123.100`）在同一网段。初始化 `DDS` 通道时指定这块网卡：

```python
from unitree_sdk2py.core.channel import ChannelFactoryInitialize
from unitree_sdk2py.go2.sport.sport_client import SportClient

ChannelFactoryInitialize(0, "enp0s9")   # 0 = DDS domain id

sport = SportClient()
sport.SetTimeout(10.0)
sport.Init()
```

**这段是 `DDS`，不是 `ROS`**。判断依据是 `ChannelFactoryInitialize`——这是 DDS 域初始化；如果是 `ROS2` 必然是 `import rclpy`，项目里一个都没有。

有意思的是 **`ROS2` 底层也是 `DDS`**，直接用官方 `SDK` 相当于少包一层，更轻、更直接。

连真狗前先确认物理层：

```bash
ping 192.168.123.18
```

通了再启服务：

```bash
pkill -f go2_demo_robot.py          # 停演示，避免抢 robotA
sudo systemctl enable --now go2-real-robot
tail -f ~/go2_real_robot.log
```

> **安全**：真狗动作是真电机在转。第一次先测「站立」，别上来就「比心」——那会先起身再动作，有延时。确保四脚着地、周围无障碍、手边能急停。

## 六、知识点速记

**Agent 工具调用的心智模型**：

```
用户说人话 → 模型理解意图 → 决定调哪个工具+填参数
          → 工具真去干活 → 结果塞回对话 → 模型给回答
```

**模型在中间，外面包着 loop / tools / 可观察**——这是理解 Agent 架构的钥匙。

**四者职责对照**：

| 角色 | 职责 | 关键代码 |
|---|---|---|
| 浏览器 | 输入自然语言、展示回答 | `WebSocket` 连 `8787` |
| Agent | 理解意图、决策调工具 | `controlGo2.ts` |
| 云服务器 | 消息中转 | `relay.py` (:8765) |
| 虚拟机 | 把指令翻译成 SDK 调用 | `go2_real_robot.py` |
| 真狗 | 执行动作 | `SportClient.StandUp()` |

**常用命令**：

```bash
pm2 restart agent-runtime --update-env     # 重启 Agent
sudo systemctl enable --now go2-real-robot # 启真狗
tail -f ~/go2_real_robot.log               # 真狗日志
pm2 logs agent-runtime --lines 30          # Agent 日志
```
**实验真实截图**：
![20261204-170727-paste](/assets/images/posts/2026-12-04-go2-agent-natural-language-control/20261204-170727-paste.png)

agent与虚拟机互通【图1】

![20261204-170946-paste](/assets/images/posts/2026-12-04-go2-agent-natural-language-control/20261204-170946-paste.jpg)

agent发送“比心”，机器狗做出相应动作【图2】

## 写在最后

从"点按钮"到"说话就动"，核心代码改动其实就一个 `controlGo2` 工具，但背后是**四个角色怎么连起来**的问题：Agent 部署在云端、虚拟机主动连服务器、Agent 以 `client` 身份接入中继、虚拟机用 `DDS` 驱动真狗。

最大体会：**Agent 的价值不在模型本身，而在你给它装了什么手**。模型负责"想"，工具负责"做"，中间用清晰接口隔开。这套架构学习成本不高，却能把"能聊天的网页"变成"能干活的助手"。

---

> 系列第一篇：[Go2 机器狗实战：基于 WebSocket 与 Unitree SDK2 实现远程控制](/posts/go2-websocket-remote-control/)
