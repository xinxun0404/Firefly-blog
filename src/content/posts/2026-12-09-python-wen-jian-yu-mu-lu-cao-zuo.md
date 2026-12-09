---
title: Python 文件与目录操作
published: 2026-12-09
draft: false
description: 从 open() 的四种读写模式讲起，掌握 with 语句、read 与 readlines 的区别，再用 os 模块搞定路径拼接与目录操作，最后用一个文件信息管理器把知识点串起来。
tags:
  - Python
  - 文件操作
  - os模块
category: AI 应用开发
seriesOrder: 3
slug: python-wen-jian-yu-mu-lu-cao-zuo
---


文件操作是写任何实用程序绕不开的基本功：存日志、读配置、批量处理数据，本质都是一件事——**把内存里的数据和磁盘上的文件来回搬运**。今天这篇把核心名词、易错点和一套完整的实战代码一次讲透，最后附课后习题。

---

## 一、核心概念：`open()` 与读写模式

打开文件靠 `open()` 函数，最关键的是第二个参数——**模式（mode）**。模式写错，轻则数据丢失，重则程序报错。

| 模式 | 含义 | 文件不存在时 | 文件已存在时 |
|---|---|---|---|
| `r` | 只读（默认） | 报错 `FileNotFoundError` | 从头读 |
| `w` | 只写（覆盖） | 自动创建 | **清空原内容**再写 |
| `a` | 追加写 | 自动创建 | 在末尾追加 |
| `x` | 独占创建 | 创建并写 | **报错**，不覆盖 |

> 经验法则：想"不存在就建、存在就追加"，直接用 `a` 模式最省心，它自带创建能力。

读取文本务必带上编码参数 `encoding="utf-8"`，否则在 Windows 上读中文极易乱码：

```python
f = open("data.txt", "r", encoding="utf-8")
content = f.read()
f.close()
```

## 二、`with` 语句：自动关闭文件

上面的写法要手动 `close()`，一旦中间抛异常就容易漏关。**`with` 上下文管理器**是标准写法——代码块结束后文件自动关闭：

```python
with open("data.txt", "r", encoding="utf-8") as f:
    content = f.read()
# 出了缩进块，文件已被自动 close()
```

## 三、读取的三种姿势

| 方法 | 返回值 | 适用场景 |
|---|---|---|
| `f.read()` | **字符串**（全文） | 一次性读全部内容 |
| `f.readline()` | 字符串（**一行**） | 逐行处理 |
| `f.readlines()` | **列表**，每个元素是一行 | 需要按行索引/遍历 |

注意 `readlines()` 返回的是列表，每个元素末尾带换行符 `\n`：

```python
with open("data.txt", "r", encoding="utf-8") as f:
    lines = f.readlines()
print(lines)
# ['第一行\n', '第二行\n', '第三行']

# 逐行打印且去掉多余空行
with open("data.txt", "r", encoding="utf-8") as f:
    for line in f:
        print(line.strip())
```

## 四、目录与路径操作：`os` 三件套

处理文件夹靠 `os` 模块。下面四个函数覆盖了 90% 的日常场景：

| 功能 | 函数 | 示例 |
|---|---|---|
| 判断是否存在 | `os.path.exists()` | 返回布尔值 `True`/`False` |
| 创建多层文件夹 | `os.makedirs()` | 路径中缺失的层级会一并创建 |
| 安全拼接路径 | `os.path.join()` | 自动适配系统分隔符 |
| 列出目录内容 | `os.listdir()` | 返回文件名列表 |

```python
import os

# 判断 + 创建目录
folder_name = "project_data"
if not os.path.exists(folder_name):
    os.makedirs(folder_name)

# 拼接出文件完整路径（比手加 "/" 更规范）
file_path = os.path.join(folder_name, "info.txt")

# 列出文件夹内所有文件
files = os.listdir(folder_name)
print(files)  # ['info.txt']
```

> `os.listdir()` 要求目录必须存在，否则抛 `FileNotFoundError`——所以标准流程是先 `exists` 判断、再 `makedirs`、最后操作。

## 五、完整实战：文件信息管理器

把上面的知识点串起来，这就是今天的综合练习成果——**先建目录、再写记录、然后读回、最后列目录**：

```python
import os

# ========== 第一步：准备目录 ==========
folder_name = "project_data"
if not os.path.exists(folder_name):
    os.makedirs(folder_name)
    print(f"📁 文件夹 {folder_name} 创建成功！")
else:
    print(f"📁 文件夹 {folder_name} 已存在。")

# ========== 第二步：写入文件 ==========
file_path = os.path.join(folder_name, "info.txt")
with open(file_path, "a", encoding="utf-8") as f:
    f.write("学习记录：已掌握文件读取、写入、路径和目录操作。\n")
print(f"📝 内容已写入 {file_path}")

# ========== 第三步：读取文件 ==========
print("\n📖 文件内容如下：")
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()
    print(content)

# ========== 第四步：列出目录内容 ==========
print("\n📂 文件夹内的所有内容：")
files = os.listdir(folder_name)
print(files)
```

运行结果（PyCharm 控制台）：

```text
📁 文件夹 project_data 创建成功！
📝 内容已写入 project_data\info.txt

📖 文件内容如下：
学习记录：已掌握文件读取、写入、路径和目录操作。

📂 文件夹内的所有内容：
['info.txt']
```

---

## 六、课后习题

### 卡片式选择题

**1. `with open` 的最大好处是什么？**

| 选项 | 内容 |
|---|---|
| A | 让文件读取速度变快 |
| B | 代码块结束后，文件会自动关闭 |
| C | 可以不用写 `open()` 函数 |
| D | 可以自动创建文件夹 |

**2. 哪行代码能把 `info.txt` 的全部内容读取到一个字符串变量里？**

| 选项 | 内容 |
|---|---|
| A | `content = f.read()` |
| B | `content = f.readline()` |
| C | `content = f.readlines()` |
| D | `content = f.write()` |

**3. 把文件夹名和文件名拼成完整路径，最规范的写法是？**

| 选项 | 内容 |
|---|---|
| A | `path = folder + "/" + file` |
| B | `path = os.path.join(folder, file)` |
| C | `path = os.path.cat(folder, file)` |
| D | `path = folder \ file` |

**4. 如果 `data` 文件夹不存在，执行 `os.listdir("data")` 会怎样？**

| 选项 | 内容 |
|---|---|
| A | 返回空列表 `[]` |
| B | 自动创建 `data` 文件夹 |
| C | 报错 `FileNotFoundError` |
| D | 返回 `None` |

**5. `f.readlines()` 的返回值类型是？**

| 选项 | 内容 |
|---|---|
| A | 字符串 |
| B | 一个列表，每个元素是一行文字 |
| C | 元组 |
| D | 直接打印出三行文字、没有符号 |

### 参考答案

| 题号 | 答案 | 一句话点破 |
|---|---|---|
| 1 | **B** | `with` 负责上下文管理，自动关文件 |
| 2 | **A** | `read()` 返回字符串；`readlines()` 返回列表 |
| 3 | **B** | `os.path.join()` 自动适配系统分隔符 |
| 4 | **C** | 目录不存在，`listdir` 找不到路直接抛异常 |
| 5 | **B** | `readlines()` 返回列表，元素带 `\n` |

### 实战填空：文件信息管理器

把空缺处补全（提示词见每行注释）：

```python
import os

folder_name = "project_data"

# 1. 判断是否存在：_______
if not os.path.exists(folder_name):
    # 2. 创建文件夹：_______
    os.makedirs(folder_name)
    print(f"📁 文件夹 {folder_name} 创建成功！")

# 3. 拼接路径：_______
file_path = os.path.join(folder_name, "info.txt")

# 4. 打开文件并写入内容：_______ / _______
with open(file_path, "a", encoding="utf-8") as f:
    f.write("学习记录：已掌握文件操作。\n")

# 5. 一次性读取全部内容：_______
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()
    print(content)

# 6. 列出目录内容：_______
files = os.listdir(folder_name)
print(files)
```

> **填空答案**：① `os.path.exists()` ② `os.makedirs()` ③ `os.path.join()` ④ `open()` + `f.write()` ⑤ `f.read()` ⑥ `os.listdir()`
![20261209-203726-paste](/assets/images/posts/2026-12-09-python-wen-jian-yu-mu-lu-cao-zuo/20261209-203726-paste.png)
![20261209-203745-paste](/assets/images/posts/2026-12-09-python-wen-jian-yu-mu-lu-cao-zuo/20261209-203745-paste.png)

---

## 小结

- **写模式记牢**：`w` 覆盖、`a` 追加/创建、`x` 独占创建、`r` 只读。
- **读取分清返回类型**：`read()` → 字符串，`readlines()` → 列表。
- **路径拼接用 `os.path.join()`**，判断/建目录用 `os.path.exists()` + `os.makedirs()`，列目录用 `os.listdir()`。
- **永远用 `with open(...)`** 管理文件，省心又安全。
