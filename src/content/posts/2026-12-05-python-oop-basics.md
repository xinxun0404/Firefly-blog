---
title: Python 面向对象编程（OOP）
published: 2026-12-05
draft: false
description: 学习 Python 面向对象编程基础，理解类、对象、属性、方法、self、继承、方法重写和 super()，并通过员工薪资管理系统练习类的设计与继承。
tags:
  - Python
  - OOP
  - 面向对象编程
  - 类与对象
category: AI 应用开发
series: Python 基础与工程能力
slug: python-oop-basics
---
## 一、什么是 OOP？

OOP 是 Object-Oriented Programming 的缩写，中文叫作**面向对象编程**。

它是一种编程思想，核心是将现实生活中的事物抽象成程序中的对象。

例如：

- 学生：有姓名、年龄等属性，可以学习、考试。
- 狗：有名字、品种等属性，可以吃东西、叫。
- 员工：有姓名、工号、工资等属性，可以打印信息、计算薪资。

在面向对象编程中，通常使用类（Class）创建对象（Object），再通过属性和方法描述对象的特征与行为。

## 二、类（Class）和对象（Object）

### 1. 类是什么？

类可以理解为创建对象的设计模板。

例如，我们要创建很多学生，每个学生都有姓名和年龄。如果每次都单独编写代码，会非常麻烦。

这时可以先定义一个 Student 类：

```python
class Student:
    pass
```

这里的 `class` 是 Python 定义类的关键字，`Student` 是类名。

`pass` 表示暂时不执行任何操作，用来占据代码位置。

### 2. 对象是什么？

对象是根据类创建出来的具体实例。

例如：

```python
class Student:
    pass

student1 = Student()
student2 = Student()
```

这里：

- `Student` 是类。
- `student1` 是一个对象。
- `student2` 是另一个对象。

同一个类可以创建多个不同的对象。

可以这样理解：

> 类是设计图，对象是根据设计图制造出来的具体产品。

## 三、属性（Attribute）

### 1. 什么是属性？

属性用于描述对象具有什么特征，也就是对象所保存的数据。

例如，一个学生有姓名和年龄，那么姓名和年龄就可以作为学生对象的属性。

```python
class Student:
    def __init__(self, name, age):
        self.name = name
        self.age = age

student = Student("小明", 20)

print(student.name)
print(student.age)
```

输出：

```text
小明
20
```

### 2. 理解 self.name = name

这是面向对象编程中非常重要的一行代码。

```python
self.name = name
```

可以拆成两部分：

- `self`：表示当前正在操作的对象。
- `name`：右边的 `name` 是传入的参数。
- `self.name`：表示当前对象的 name 属性。

因此，`self.name = name` 的意思是：

**把传入的 name 参数保存到当前对象的 name 属性中。**

例如：

```python
student1 = Student("小明", 20)
student2 = Student("小红", 19)
```

两个对象分别保存自己的姓名和年龄，互不影响。

### 3. 对象之间的属性相互独立

```python
class Phone:
    def __init__(self, brand):
        self.brand = brand

phone1 = Phone("苹果")
phone2 = Phone("华为")

phone1.brand = "小米"

print(phone1.brand)
print(phone2.brand)
```

输出：

```text
小米
华为
```

虽然两个对象来自同一个类，但它们拥有各自的实例属性。

修改 `phone1.brand` 不会影响 `phone2.brand`。

## 四、方法（Method）

### 1. 什么是方法？

方法就是定义在类里面的函数，用来描述对象能够执行的行为。

例如：

- 狗可以叫：`bark()`
- 人可以打招呼：`greet()`
- 学生可以学习：`study()`

示例：

```python
class Dog:
    def bark(self):
        print("汪汪汪！")

dog = Dog()
dog.bark()
```

输出：

```text
汪汪汪！
```

这里的 `bark` 是程序员自己定义的方法名称，并不是 Python 内置的特殊函数。

### 2. greet() 方法

`greet` 是英文中的问候，通常可以用来表示打招呼的方法。

```python
class Person:
    def __init__(self, name):
        self.name = name

    def greet(self):
        print("你好，我叫" + self.name)

person = Person("小明")
person.greet()
```

输出：

```text
你好，我叫小明
```

这里真正负责字符串拼接的是 `+`，而不是 `greet()`。

也可以使用 f-string：

```python
def greet(self):
    print(f"你好，我叫{self.name}")
```

### 3. 属性和方法的区别

| 对比 | 属性 | 方法 |
|---|---|---|
| 作用 | 描述对象有什么 | 描述对象能做什么 |
| 本质 | 对象的数据 | 类中的函数 |
| 示例 | `name`、`age` | `bark()`、`greet()` |
| 调用方式 | `person.name` | `person.greet()` |

记忆方法：

**属性描述对象的特征，方法描述对象的行为。**

## 五、self 是什么？

`self` 表示当前正在操作的对象。

例如：

```python
class Student:
    def __init__(self, name):
        self.name = name

    def study(self):
        print(f"{self.name}正在学习")

student1 = Student("小明")
student2 = Student("小红")

student1.study()
student2.study()
```

输出：

```text
小明正在学习
小红正在学习
```

当 `student1` 调用 `study()` 时，`self` 指向 `student1`。

当 `student2` 调用 `study()` 时，`self` 指向 `student2`。

### 为什么调用方法时不用手动传入 self？

例如：

```python
student1.study()
```

Python 会自动将当前对象传递给实例方法。

可以把它理解为：

```python
Student.study(student1)
```

因此，我们在定义实例方法时通常需要写上 `self`，但通过对象调用时不需要自己传入它。

## 六、__init__() 初始化方法

### 1. 什么是 __init__()？

`__init__()` 是 Python 类中的特殊方法，通常称为初始化方法。

当创建对象时，Python 会自动调用它，用来初始化对象的属性。

例如：

```python
class Student:
    def __init__(self, name, age):
        self.name = name
        self.age = age

student = Student("小明", 20)
```

创建对象时：

```python
Student("小明", 20)
```

Python 会自动调用 `__init__()`，并将传入的参数用于初始化对象。

### 2. 为什么需要 __init__()？

如果没有初始化方法，我们可能需要创建对象后再逐个设置属性：

```python
class Student:
    pass

student = Student()
student.name = "小明"
student.age = 20
```

而使用 `__init__()` 后，可以在创建对象时直接完成初始化：

```python
class Student:
    def __init__(self, name, age):
        self.name = name
        self.age = age

student = Student("小明", 20)
```

这样代码更加简洁，也更容易管理对象的数据。

注意：`__init__()` 负责初始化对象，并不是严格意义上的对象创建方法。

## 七、继承（Inheritance）

### 1. 什么是继承？

继承是面向对象编程的重要特性。

它允许一个类继承另一个类的属性和方法，从而复用已有代码。

例如：

```python
class Animal:
    def eat(self):
        print("动物正在吃东西")

class Dog(Animal):
    pass

dog = Dog()
dog.eat()
```

输出：

```text
动物正在吃东西
```

这里：

- `Animal` 是父类。
- `Dog` 是子类。
- `Dog(Animal)` 表示 Dog 继承 Animal。
- Dog 可以直接使用 Animal 中定义的 `eat()` 方法。

### 2. 为什么需要继承？

假设我们要创建全职员工和兼职员工。

他们都有姓名、工号和打印信息的方法。

如果分别在两个类中重复编写这些代码，就会产生重复。

可以把共同的部分放到父类 Employee 中，再让全职员工和兼职员工继承它。

这样可以减少重复代码，提高代码复用性。

## 八、方法重写（Method Overriding）

### 1. 什么是方法重写？

方法重写是指子类重新定义父类中已经存在的方法。

当子类对象调用这个方法时，默认执行子类重写后的版本。

例如：

```python
class Animal:
    def speak(self):
        print("动物发出声音")

class Dog(Animal):
    def speak(self):
        print("狗正在汪汪叫")

dog = Dog()
dog.speak()
```

输出：

```text
狗正在汪汪叫
```

虽然 Dog 继承了 Animal，但是 Dog 自己重新定义了 `speak()` 方法。

所以调用 `dog.speak()` 时，执行的是 Dog 类中的方法。

### 2. 方法重写有什么用？

不同的子类可以拥有相同的方法名称，但是实现不同的功能。

例如：

- 全职员工计算月薪：直接使用固定月薪。
- 兼职员工计算月薪：使用日薪乘以工作天数。

这就是方法重写的一个实际应用场景。

## 九、super() 的作用

### 1. 什么是 super()？

`super()` 可以帮助子类调用继承链中的下一个类的方法。

在简单的单继承场景中，经常用它调用父类的方法。

最常见的使用方式：

```python
super().__init__(name)
```

它可以复用父类的初始化代码，不需要在子类中重复编写父类已有的属性初始化逻辑。

### 2. 代码示例

```python
class Animal:
    def __init__(self, name):
        self.name = name

class Dog(Animal):
    def __init__(self, name, age):
        super().__init__(name)
        self.age = age

dog = Dog("小黑", 3)

print(dog.name)
print(dog.age)
```

输出：

```text
小黑
3
```

执行过程：

1. 创建 Dog 对象。
2. 调用 Dog 的 `__init__()`。
3. 执行 `super().__init__(name)`，调用继承链中 Animal 的初始化方法。
4. Animal 初始化 `self.name`。
5. 返回 Dog 的初始化方法。
6. Dog 初始化自己的 `self.age`。

最终，Dog 对象同时拥有 `name` 和 `age` 两个属性。

注意：`super()` 并不总是简单地指向直接父类，在多重继承中，它会按照 MRO（方法解析顺序）查找下一个方法。

## 十、今日实战：人力资源员工薪资管理系统

今天完成了一个关于类继承的练习：使用面向对象编程实现简单的人力资源员工薪资管理系统。

### 1. 需求分析

员工分为两类：

- 全职员工：`FullTimeEmployee`
- 兼职员工：`PartTimeEmployee`

两类员工都具有：

- 姓名：`name`
- 工号：`id`
- 打印员工信息：`print_info()`
- 计算月薪：`calculate_monthly_pay()`

不同类型员工还有自己的属性：

| 员工类型 | 独有属性 | 月薪计算方式 |
|---|---|---|
| 全职员工 | `monthly_salary` | 直接返回月薪 |
| 兼职员工 | `daily_salary`、`work_days` | 日薪 × 每月工作天数 |

### 2. 完整代码

```python
# 父类：员工
class Employee:
    def __init__(self, name, id):
        self.name = name
        self.id = id

    # 打印员工基本信息
    def print_info(self):
        print(f"员工姓名：{self.name}，工号：{self.id}")


# 子类：全职员工
class FullTimeEmployee(Employee):
    def __init__(self, name, id, monthly_salary):
        # 调用父类的初始化方法
        super().__init__(name, id)

        # 初始化全职员工自己的属性
        self.monthly_salary = monthly_salary

    # 计算全职员工月薪
    def calculate_monthly_pay(self):
        return self.monthly_salary


# 子类：兼职员工
class PartTimeEmployee(Employee):
    def __init__(self, name, id, daily_salary, work_days):
        # 调用父类的初始化方法
        super().__init__(name, id)

        # 初始化兼职员工自己的属性
        self.daily_salary = daily_salary
        self.work_days = work_days

    # 计算兼职员工月薪
    def calculate_monthly_pay(self):
        return self.daily_salary * self.work_days


# 创建全职员工对象
zhangsan = FullTimeEmployee("张三", "1001", 6000)

# 创建兼职员工对象
lisi = PartTimeEmployee("李四", "1002", 230, 15)


# 打印员工信息
zhangsan.print_info()
lisi.print_info()

# 计算并打印员工月薪
print("张三的月薪：", zhangsan.calculate_monthly_pay())
print("李四的月薪：", lisi.calculate_monthly_pay())
```

### 3. 运行结果

```text
员工姓名：张三，工号：1001
员工姓名：李四，工号：1002
张三的月薪： 6000
李四的月薪： 3450
```

### 4. 代码知识点分析

**（1）父类 Employee**

```python
class Employee:
    def __init__(self, name, id):
        self.name = name
        self.id = id
```

父类保存全职员工和兼职员工共同拥有的属性。

这样两个子类都不需要重复编写姓名和工号的初始化代码。

**（2）子类继承父类**

```python
class FullTimeEmployee(Employee):
```

表示 FullTimeEmployee 继承 Employee。

同样：

```python
class PartTimeEmployee(Employee):
```

表示 PartTimeEmployee 继承 Employee。

两个子类都可以使用父类的 `print_info()` 方法。

**（3）使用 super()**

```python
super().__init__(name, id)
```

调用父类的初始化方法，完成姓名和工号的初始化。

然后再初始化子类自己的属性。

例如全职员工：

```python
self.monthly_salary = monthly_salary
```

兼职员工：

```python
self.daily_salary = daily_salary
self.work_days = work_days
```

**（4）方法重写**

两个子类都定义了：

```python
def calculate_monthly_pay(self):
```

虽然方法名称相同，但是计算方式不同。

全职员工：

```python
return self.monthly_salary
```

兼职员工：

```python
return self.daily_salary * self.work_days
```

这就是方法重写的实际应用。

**（5）return 的作用**

```python
return self.daily_salary * self.work_days
```

`return` 用来将计算结果返回给调用者。

例如：

```python
salary = lisi.calculate_monthly_pay()
print(salary)
```

这里先接收返回值，再进行输出。

它和 `print()` 不一样：

- `print()`：负责把内容显示出来。
- `return`：负责把结果返回给调用者。
![20261205-180054-paste](/assets/images/posts/2026-12-05-python-oop-basics/20261205-180054-paste.png)
![20261205-180113-paste](/assets/images/posts/2026-12-05-python-oop-basics/20261205-180113-paste.png)


### 5. 本次练习中的一个小细节

原始代码中兼职员工的类名写成了：

```python
class ParTimeEmployee(Employee):
```

建议修改为：

```python
class PartTimeEmployee(Employee):
```

因为 Part-Time Employee 才是兼职员工的常见英文写法。

另外，类名建议使用大驼峰命名法，例如 `FullTimeEmployee`；变量名和方法名通常使用小写字母加下划线，例如 `monthly_salary`。

## 十一、今日知识点总结

| 知识点 | 核心含义 | 示例 |
|---|---|---|
| OOP | 面向对象编程思想 | 将事物抽象成对象 |
| Class | 类，创建对象的模板 | `class Student:` |
| Object | 对象，类的具体实例 | `student = Student()` |
| Attribute | 属性，描述对象的数据 | `self.name = name` |
| Method | 方法，描述对象的行为 | `def study(self):` |
| self | 当前正在操作的对象 | `self.name` |
| __init__ | 初始化对象属性 | `def __init__(self):` |
| Inheritance | 继承，复用父类的属性和方法 | `class Dog(Animal):` |
| Overriding | 方法重写，子类重新定义父类方法 | 子类重新定义 `speak()` |
| super() | 调用继承链中的下一个类的方法 | `super().__init__()` |

今天最重要的收获：

1. 理解了类和对象之间的关系。
2. 理解了属性和方法的区别。
3. 掌握了 `self` 和 `__init__()` 的基本作用。
4. 理解了继承、方法重写和 `super()`。
5. 能够尝试使用继承组织不同类型的员工。
6. 能够使用不同子类实现不同的月薪计算逻辑。
