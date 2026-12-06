---
title: Python 异常处理基础：try、except、finally 与 raise
published: 2026-12-06
draft: false
description: 记录 Python 异常处理基础知识，包括常见异常类型、try-except、finally、raise、异常对象捕获以及 traceback 异常追踪，并通过用户年龄验证系统练习异常处理的实际应用。
tags:
  - Python
  - 异常处理
  - try
  - except
  - finally
  - raise
  - traceback
category: AI 应用开发
series: Python 基础与工程能力
seriesOrder: 2
slug: python-exception-handling
---

## 一、什么是异常处理

### 1.1 异常（Exception）

异常（Exception）是指程序在运行过程中发生的错误或意外情况。

当程序遇到无法正常执行的操作时，就可能产生异常。如果没有对异常进行处理，程序可能会中断运行。

例如：

```python
a = 10
b = 0

print(a / b)
```

运行时会产生：

```text
ZeroDivisionError: division by zero
```

原因是程序尝试用一个数除以 0，这是不允许的操作。

### 1.2 为什么需要异常处理

在实际开发中，程序经常需要处理各种不确定情况，例如：

- 用户输入了不符合要求的数据。
- 用户输入的内容无法转换成指定类型。
- 程序访问的文件不存在。
- 程序访问了不存在的列表索引或字典键。
- 数学运算出现不合法的情况。

如果不处理这些异常，程序可能会因为一次错误输入而直接中断。

异常处理的作用就是：**捕获程序运行过程中出现的异常，并根据不同情况进行处理，让程序更加稳定。**

## 二、Python 常见异常类型

Python 中有很多内置异常，下面是学习过程中常见的几种。

| 异常类型 | 中文含义 | 常见产生原因 |
|---|---|---|
| `ZeroDivisionError` | 除零错误 | 使用 0 作为除数 |
| `ValueError` | 值错误 | 数据类型可以转换，但具体值不符合要求 |
| `TypeError` | 类型错误 | 对不合适的数据类型进行操作 |
| `NameError` | 名称错误 | 使用了没有定义的变量 |
| `IndexError` | 索引错误 | 列表索引超出范围 |
| `KeyError` | 键错误 | 访问字典中不存在的键 |
| `FileNotFoundError` | 文件未找到错误 | 访问的文件不存在 |

### 2.1 常见异常示例

**ZeroDivisionError**

```python
print(10 / 0)
```

除数不能为 0，因此会产生除零错误。

**ValueError**

```python
age = int("abc")
```

`"abc"` 无法转换为整数，因此产生值错误。

**TypeError**

```python
result = "hello" + 10
```

字符串和整数不能直接使用 `+` 进行拼接，因此产生类型错误。

**NameError**

```python
print(username)
```

如果没有提前定义 `username`，就会产生名称错误。

**IndexError**

```python
numbers = [10, 20, 30]

print(numbers[5])
```

列表中不存在索引为 `5` 的元素，因此产生索引错误。

**KeyError**

```python
user = {
    "name": "Tom",
    "age": 20
}

print(user["gender"])
```

字典中不存在 `gender` 这个键，因此产生键错误。

## 三、try-except 异常处理结构

### 3.1 try 的作用

`try` 用于放置可能发生异常的代码。

程序会先尝试执行 `try` 中的代码：

- 如果没有发生异常，就正常执行后续代码。
- 如果发生异常，就停止执行 `try` 中剩余的代码，转到匹配的 `except` 代码块。

基本结构：

```python
try:
    # 可能发生异常的代码
    pass

except 异常类型:
    # 异常发生时执行的代码
    pass
```

### 3.2 except 的作用

`except` 用于捕获和处理异常。

例如：

```python
try:
    number = int(input("请输入一个整数："))
    print(number)

except ValueError:
    print("输入错误，请输入整数！")
```

当输入 `abc` 时，`int()` 无法完成转换，就会产生 `ValueError`。

程序会跳过 `try` 中剩余的代码，转而执行 `except` 中的内容。

运行示例：

```text
请输入一个整数：abc
输入错误，请输入整数！
```

### 3.3 使用多个 except

当程序可能出现不同类型的异常时，可以使用多个 `except` 分别处理。

```python
try:
    a = int(input("请输入第一个数字："))
    b = int(input("请输入第二个数字："))

    result = a / b
    print(result)

except ValueError:
    print("请输入正确的整数！")

except ZeroDivisionError:
    print("除数不能为0！")
```

这样就可以针对不同异常给出不同的提示信息。

### 3.4 except as e 的作用

在 `except` 后面使用 `as`，可以将捕获到的异常对象保存到一个变量中。

例如：

```python
try:
    age = int("abc")

except ValueError as e:
    print(e)
```

其中：

- `ValueError`：需要捕获的异常类型。
- `as`：将异常对象绑定到变量。
- `e`：保存异常对象的变量名。

`e` 不是 Python 的关键字，可以换成其他变量名，例如 `error`。

```python
except ValueError as error:
    print(error)
```

使用 `print(e)` 可以查看异常信息，有助于理解程序为什么出错。

## 四、finally 的作用

### 4.1 finally 是什么

`finally` 是异常处理结构中的一个部分。

它通常用于放置无论程序是否发生异常，都需要执行的收尾代码。

基本结构：

```python
try:
    # 可能发生异常的代码

except 异常类型:
    # 异常处理代码

finally:
    # 收尾代码
```

### 4.2 finally 示例

```python
try:
    number = int(input("请输入一个数字："))
    print(number)

except ValueError:
    print("输入错误！")

finally:
    print("程序执行结束！")
```

如果输入 `20`：

```text
20
程序执行结束！
```

如果输入 `abc`：

```text
输入错误！
程序执行结束！
```

可以看到，无论是否发生异常，正常的异常处理流程都会执行 `finally`。

### 4.3 finally 的常见用途

`finally` 常用于执行清理工作，例如：

- 关闭文件。
- 释放数据库连接。
- 释放其他需要手动管理的资源。

需要注意：`finally` 并不是绝对保证执行。如果程序被强制终止或解释器发生崩溃，就可能无法执行。

## 五、raise 主动抛出异常

### 5.1 raise 是什么

`raise` 用于主动抛出异常。

前面学习的 `try-except` 主要是捕获程序运行过程中出现的异常，而 `raise` 可以让开发者根据自己的业务规则主动制造异常。

例如：

```python
age = -5

if age < 0:
    raise ValueError("年龄不能小于0！")
```

运行后会产生：

```text
ValueError: 年龄不能小于0！
```

这里并不是 Python 自动判断年龄不合法，而是我们通过 `raise` 主动规定：年龄不能小于 0。

### 5.2 raise 与 except 配合使用

`raise` 可以和 `try-except` 一起使用。

```python
try:
    age = -5

    if age < 0:
        raise ValueError("年龄不能小于0！")

except ValueError as e:
    print(e)
```

运行结果：

```text
年龄不能小于0！
```

当 `raise` 执行后，`try` 中后面的代码不会继续执行，而是跳转到匹配的 `except`。

### 5.3 raise 的常见用途

在实际开发中，可以使用 `raise` 主动检查业务数据是否符合要求。

例如：

```python
username = ""

if username == "":
    raise ValueError("用户名不能为空！")
```

这可以避免不符合业务规则的数据继续进入后续程序。

## 六、traceback 异常追踪

### 6.1 traceback 是什么

`traceback` 是 Python 的一个标准库模块，主要用于查看程序发生异常时的详细追踪信息。

它可以帮助开发者定位异常发生的位置。

### 6.2 traceback.print_exc()

`traceback.print_exc()` 可以打印当前异常的完整追踪信息。

```python
import traceback

try:
    number = int("abc")

except ValueError:
    traceback.print_exc()
```

输出中通常包含：

- 异常发生的文件名。
- 异常发生的代码行号。
- 异常类型。
- 具体错误信息。

### 6.3 traceback.format_exc()

`traceback.format_exc()` 可以将当前异常的完整追踪信息转换成字符串。

```python
import traceback

try:
    number = int("abc")

except ValueError:
    error_info = traceback.format_exc()
    print(error_info)
```

它可以用于将异常信息保存到日志中，方便后续排查问题。

需要注意：`traceback` 主要用于定位和记录异常，并不会自动修复异常。

## 七、异常处理综合案例：用户年龄验证系统

前面分别学习了 `try`、`except`、`finally` 和 `raise`，现在将这些知识点组合起来，完成一个简单的年龄验证系统。

### 7.1 需求分析

程序需要实现以下功能：

1. 使用 `input()` 获取用户输入的年龄。
2. 使用 `int()` 将输入转换成整数。
3. 如果输入的不是整数，捕获 `ValueError`。
4. 如果年龄小于 0，使用 `raise` 主动抛出异常。
5. 如果年龄大于等于 18，输出成年提示。
6. 如果年龄小于 18 且大于等于 0，输出未成年提示。
7. 使用 `finally` 输出程序结束提示。

### 7.2 完整代码

```python
try:
    age = int(input("请输入年龄："))

    if age < 0:
        raise ValueError("年龄不能小于0！")

    if age >= 18:
        print("注册成功，已成年！")
    else:
        print("注册成功，未成年！")

except ValueError as e:
    print(e)

finally:
    print("年龄验证结束！")
```

### 7.3 运行结果

**情况一：输入合法的成年年龄**

```text
请输入年龄：20
注册成功，已成年！
年龄验证结束！
```

**情况二：输入合法的未成年年龄**

```text
请输入年龄：15
注册成功，未成年！
年龄验证结束！
```

**情况三：输入负数**

```text
请输入年龄：-5
年龄不能小于0！
年龄验证结束！
```

**情况四：输入非数字**

```text
请输入年龄：abc
invalid literal for int() with base 10: 'abc'
年龄验证结束！
```

注意：第四种情况中，`int()` 自己产生了 `ValueError`，因此程序捕获并打印了 Python 提供的原始错误信息。如果希望显示统一的中文提示，可以进一步改进异常处理逻辑。

### 7.4 代码执行流程

```text
开始
  |
  v
输入年龄
  |
  v
int() 转换为整数
  |
  v
是否发生 ValueError？
  |
  +---- 是 ----> except 捕获异常
  |                   |
  |                   v
  |              输出异常信息
  |
  +---- 否 ----> 判断年龄是否小于0
                      |
                      +---- 是 ----> raise 抛出异常
                      |                  |
                      |                  v
                      |             except 捕获异常
                      |
                      +---- 否 ----> 判断是否成年
                                         |
                                    +----+----+
                                    |         |
                                  年满18岁   未满18岁
                                    |         |
                                 输出成年   输出未成年
                                    |         |
                                    +----+----+
                                         |
                                         v
                                   finally 执行
                                         |
                                         v
                                        结束
```

## 八、学习过程中容易混淆的知识点

### 8.1 input() 获取的数据默认是字符串

```python
age = input("请输入年龄：")
```

即使输入 `18`，得到的也是字符串 `"18"`。

如果需要进行数字比较或计算，需要使用 `int()` 转换：

```python
age = int(input("请输入年龄："))
```

### 8.2 raise 和 except 的区别

| 关键字 | 作用 |
|---|---|
| `raise` | 主动抛出异常 |
| `except` | 捕获并处理异常 |

可以简单理解为：

- `raise`：告诉程序这里出现了一个异常。
- `except`：接住异常，并执行对应的处理代码。

### 8.3 try 中发生异常后，后面的代码不会继续执行

例如：

```python
try:
    print("第一步")

    raise ValueError("出现异常")

    print("第二步")

except ValueError:
    print("捕获异常")
```

运行结果：

```text
第一步
捕获异常
```

因为 `raise` 已经抛出异常，所以 `print("第二步")` 不会执行。

### 8.4 不要随意使用空 except

不建议这样写：

```python
try:
    number = int(input("请输入数字："))

except:
    print("程序出错了")
```

因为空的 `except` 会捕获范围很广的异常，可能隐藏真正的问题。

建议尽量明确指定需要捕获的异常类型：

```python
except ValueError:
    print("输入格式不正确！")
```
## 九、今日学习总结

今天主要学习了 Python 异常处理的基础知识。

| 知识点 | 核心作用 |
|---|---|
| Exception | 异常，程序运行过程中出现的错误或意外情况 |
| try | 尝试执行可能发生异常的代码 |
| except | 捕获并处理异常 |
| finally | 执行收尾代码 |
| raise | 主动抛出异常 |
| as e | 获取捕获到的异常对象 |
| traceback | 查看和记录异常追踪信息 |

通过今天的学习，我初步掌握了 Python 异常处理的基本结构，并完成了一个用户年龄验证系统。

**学习体会：**

异常处理不仅仅是为了让程序不报错，更重要的是让程序能够面对错误输入和意外情况时，按照预期的方式进行处理。

在实际的 AI 应用开发中，用户输入、文件读取、接口调用、数据转换等操作都可能发生异常，因此掌握异常处理是编写稳定 Python 程序的重要基础。

接下来需要继续通过实际代码练习，熟悉异常处理的使用场景，提高独立编写和阅读 Python 程序的能力。
