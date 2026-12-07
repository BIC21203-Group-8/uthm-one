# UTHM One

A mobile-first redesigned student portal for UTHM.
一个以手机为主的 UTHM 学生门户。

---

## Contents · 目录

- [UTHM One](#uthm-one)
  - [Contents · 目录](#contents--目录)
  - [1. What you already know vs. what's new · 你已经会的 vs. 新东西](#1-what-you-already-know-vs-whats-new--你已经会的-vs-新东西)
  - [2. Install the tools · 安装工具](#2-install-the-tools--安装工具)
  - [3. Get the project running · 运行项目](#3-get-the-project-running--运行项目)
  - [4. Who owns what · 分工](#4-who-owns-what--分工)
  - [5. How the project is organised · 项目结构](#5-how-the-project-is-organised--项目结构)
  - [6. Patterns to copy · 照着写的模式](#6-patterns-to-copy--照着写的模式)
    - [6.1 A page · 页面](#61-a-page--页面)
    - [6.2 Reading data · 读取数据](#62-reading-data--读取数据)
    - [6.3 Saving data (create, update, delete) · 保存数据（增、改、删）](#63-saving-data-create-update-delete--保存数据增改删)
    - [6.4 Interactive parts (`"use client"`) · 互动部分](#64-interactive-parts-use-client--互动部分)
    - [6.5 Course tabs · 课程标签页](#65-course-tabs--课程标签页)
    - [6.6 Dates and times · 日期和时间](#66-dates-and-times--日期和时间)
    - [6.7 Types · 类型](#67-types--类型)
  - [7. Styling · 样式](#7-styling--样式)
  - [8. Changing the database · 修改数据库](#8-changing-the-database--修改数据库)
  - [9. Git workflow · Git 工作流程](#9-git-workflow--git-工作流程)
  - [10. When something breaks · 出问题时](#10-when-something-breaks--出问题时)
    - [All commands · 所有命令](#all-commands--所有命令)
  - [11. Learn more · 学习资源](#11-learn-more--学习资源)

---

## 1. What you already know vs. what's new · 你已经会的 vs. 新东西

| You know   | In this project            | What it is                                                      |
| ---------- | -------------------------- | --------------------------------------------------------------- |
| HTML       | `.tsx` files (React)       | HTML written inside JavaScript. `class` becomes `className`.    |
| CSS        | Tailwind classes           | You write `className="p-4 text-blue"` instead of a `.css` file. |
| JavaScript | TypeScript (`.ts`, `.tsx`) | JavaScript plus types. Normal JS mostly works.                  |
| —          | Next.js                    | Each folder in `src/app` is a page. Also runs the server code.  |
| —          | Prisma + SQLite            | The database. SQLite is one file on your own computer.          |

| 你会的     | 在这个项目里                | 是什么                                                   |
| ---------- | --------------------------- | -------------------------------------------------------- |
| HTML       | `.tsx` 文件（React）        | 写在 JavaScript 里的 HTML。`class` 要写成 `className`。  |
| CSS        | Tailwind 类名               | 不写 `.css` 文件，直接写 `className="p-4 text-blue"`。   |
| JavaScript | TypeScript（`.ts`、`.tsx`） | 带类型的 JavaScript。普通 JS 基本都能用。                |
| —          | Next.js                     | `src/app` 里每个文件夹就是一个页面，也负责跑服务器代码。 |
| —          | Prisma + SQLite             | 数据库。SQLite 就是你电脑里的一个文件。                  |

**The one big idea:** your page code runs on the **server**, not in the browser. So a page can read the database directly and send finished HTML to the phone. You only need browser JavaScript (`useState`, `onClick`) for small interactive parts, and those go in a separate file marked `"use client"`.

**最重要的概念：** 页面代码默认在**服务器**上运行，不在浏览器里。所以页面可以直接读数据库，然后把做好的 HTML 发给手机。只有需要互动的小部分（`useState`、`onClick`）才需要浏览器 JavaScript，这些要放在单独的文件里，并在第一行写 `"use client"`。

---

## 2. Install the tools · 安装工具

You only do this once. 这一步只需做一次。

1. **Git**: https://git-scm.com/downloads. On Windows, keep all the default options.
   **Git**：在上面的网址下载。Windows 安装时全部选默认即可。
2. **Node.js (LTS version)**: https://nodejs.org. Pick the button that says **LTS**. This also installs `npm`.
   **Node.js（LTS 版本）**：在 https://nodejs.org 下载，选写着 **LTS** 的版本。它会顺便安装 `npm`。
3. **VS Code**: https://code.visualstudio.com. When you open the project, VS Code asks to install the recommended extensions (ESLint, Prettier, Tailwind CSS IntelliSense, Prisma). Click **Install**. Your code is then auto-formatted every time you save.
   **VS Code**：下载安装。打开项目时 VS Code 会提示安装推荐扩展（ESLint、Prettier、Tailwind CSS IntelliSense、Prisma），点 **Install**。之后每次保存都会自动排版代码。
   Want VS Code in Chinese? 想要中文界面？ https://code.visualstudio.com/docs/getstarted/locales

Close and reopen your terminal, then check that everything is installed:
关掉终端再重新打开，然后检查是否安装成功：

```bash
git --version
node -v
npm -v
```

Each one should print a version number. If you see "not recognized" / "command not found", restart your computer and try again.
每个命令都应该显示版本号。如果显示 "not recognized" 或 "command not found"，重启电脑再试。

---

## 3. Get the project running · 运行项目

```bash
# 1. Download the project 下载项目
git clone https://github.com/BIC21203-Group-8/uthm-one.git
cd uthm-one
code .

# 2. Install packages (takes a few minutes) 安装依赖（需要几分钟）
npm install

# 3. Create .env and the database with sample data 创建 .env 和带示例数据的数据库
npm run setup

# 4. Start the app 启动
npm run dev
```

Open http://localhost:3000 and sign in with **AI230145** / **password123**.
打开 http://localhost:3000，用 **AI230145** / **password123** 登录。

Leave `npm run dev` running while you work. Save a file and the page updates by itself. Press `Ctrl + C` in the terminal to stop it.
写代码时让 `npm run dev` 一直开着。保存文件后页面会自动更新。在终端按 `Ctrl + C` 停止。

**Tip:** open the browser's DevTools (F12) and turn on the phone view (`Ctrl + Shift + M`). The app is designed for phones.
**提示：** 按 F12 打开开发者工具，再按 `Ctrl + Shift + M` 切换到手机视图。这个 app 是为手机设计的。

To look at the data in the database: 想看数据库里的数据：

```bash
npm run db:studio
```

---

## 4. Who owns what · 分工

All page folders are inside `src/app/(app)/`. Only change files in your own folders.
所有页面文件夹都在 `src/app/(app)/` 里。只改你自己负责的文件夹。

| Owner 负责人 | Folders 文件夹                                                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Huey Lym     | `home`, `notifications`, `notifications/[id]`, `courses/[code]/quizzes`, `quizzes/[id]`, `quizzes/[id]/attempt`                             |
| Rui Long     | `courses`, `courses/[code]` (header + tab bar), `courses/[code]/overview`, `posts`, `materials`, `lecturer`, `posts/[id]`, `materials/[id]` |
| Kai Teng     | `courses/[code]/activities`, `activities`, `activities/[id]`, `activities/[id]/group`                                                       |
| Edmund       | `courses/[code]/marks`, `results`, `me`, `src/app/sign-in`, `src/shared`                                                                    |
| Jia Hong     | `scan`, `scan/recorded`, `registration`, `registration/timetable`, `registration/done`                                                      |
| Chen Yan     | `campus`, `campus/booking`, `campus/bookings/[id]`, `campus/sticker`, `campus/sticker/new`                                                  |

Detail pages (one post, one quiz, one booking...) live **outside** `courses/[code]/`, for example `posts/[id]`. Everything inside `courses/[code]/` gets the course photo header and tab bar, and the detail screens in the design don't have them.
详情页（某个帖子、某个测验、某个预约……）放在 `courses/[code]/` **外面**，比如 `posts/[id]`。因为 `courses/[code]/` 里的页面都会带课程照片头部和标签栏，而设计里的详情页没有。

Screens that are only another state of the same page (like 15b "camera blocked" or 22b "uploading") don't get their own folder. Show them from the same page.
只是同一个页面不同状态的画面（比如 15b "camera blocked"、22b "uploading"）不需要单独的文件夹，在同一个页面里显示就行。

You also own your own data file in `src/shared/data/` (for example `posts.ts`).
你也负责 `src/shared/data/` 里自己的数据文件（比如 `posts.ts`）。

Every placeholder page has a comment at the top saying which screen in the design PDF ([`docs/design.pdf`](docs/design.pdf)) it is.
每个还没做的页面顶部都有注释，写着它对应设计 PDF 里的哪个画面。

---

## 5. How the project is organised · 项目结构

```
src/
  app/
    sign-in/              sign-in page                      登录页
    (app)/                every page after signing in       登录后的所有页面
      me/                 page.tsx + actions.ts
      results/
      courses/[code]/     one folder per course tab         每个课程标签一个文件夹
      ...
  shared/
    data/                 functions that read/save data     读取/保存数据的函数
    dates.ts              format dates and times            格式化日期和时间
    forms.ts              helpers for forms with errors     带错误提示的表单工具
    types/                Course, Student, Mark ...         数据类型
    ui/                   Button, Card, ListRow, Tag ...    现成的组件
    layout/               PageHeader, bottom nav            页头、底部导航
    grades.ts             GPA and marks maths               GPA 和分数计算
  server/                 database + login setup (don't touch)  数据库和登录设置（不用改）
prisma/
  schema.prisma           database tables                   数据库表
  seed.ts                 sample data                       示例数据
public/images/            photos and logo                   图片和 logo
```

**Folders become URLs.** `src/app/(app)/campus/booking/page.tsx` is the page at `/campus/booking`. A folder in brackets like `(app)` is not part of the URL. `[code]` means "any value", so `courses/[code]` matches `/courses/BIC21203`.

**文件夹就是网址。** `src/app/(app)/campus/booking/page.tsx` 就是 `/campus/booking` 这个页面。圆括号文件夹如 `(app)` 不会出现在网址里。`[code]` 表示"任意值"，所以 `courses/[code]` 对应 `/courses/BIC21203`。

**Special file names:** 特殊文件名：

| File           | Meaning 作用                                                                       |
| -------------- | ---------------------------------------------------------------------------------- |
| `page.tsx`     | The page itself 页面本身                                                           |
| `layout.tsx`   | Wraps every page inside the folder 包住文件夹里的所有页面                          |
| `actions.ts`   | Server functions that save data (forms call them) 保存数据的服务器函数（表单调用） |
| `_components/` | Small pieces used only by this page 只给这个页面用的小组件                         |

---

## 6. Patterns to copy · 照着写的模式

Read the finished pages first, then build yours the same way.
先看懂，再照着写你的。

| Page 页面        | File 文件                             | Shows how to 学什么                                                                                        |
| ---------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Me               | `src/app/(app)/me/page.tsx`           | read data, use `Card` and `ListRow`, a switch that saves by itself 读数据、用 Card/ListRow、自动保存的开关 |
| Personal details | `src/app/(app)/me/personal/`          | **a form that checks input and shows errors under each field** 检查输入、在每个输入框下显示错误的表单      |
| Password         | `src/app/(app)/me/security/`          | checking two fields against each other, never sending passwords back 比较两个输入框、不把密码传回浏览器    |
| Language         | `src/app/(app)/me/language/`          | tap a row to save, no JavaScript 点一下就保存，不用 JavaScript                                             |
| Sign in          | `src/app/sign-in/`                    | a form that sends data to the server 把表单数据发给服务器                                                  |
| Results          | `src/app/(app)/results/page.tsx`      | group and calculate data, link to pages 分组计算数据、链接到其他页面                                       |
| Marks            | `src/app/(app)/courses/[code]/marks/` | a course tab with a small `"use client"` part 课程标签页 + 小的互动部分                                    |

### 6.1 A page · 页面

```tsx
// src/app/(app)/campus/page.tsx
import { PageHeader } from "~/shared/layout/PageHeader";
import { Card, ListRow } from "~/shared/ui";

export default function CampusPage() {
  return (
    <div className="space-y-3">
      <PageHeader title="Campus" />
      <Card title="Facilities">
        <ListRow title="Book a court" href="/campus/booking" />
        <ListRow title="Vehicle sticker" href="/campus/sticker" />
      </Card>
    </div>
  );
}
```

- Main pages (bottom nav tabs) use `<PageHeader title="Campus" />`: big title + bell.
- Inner pages use `<PageHeader title="Book a court" backHref="/campus" />`: back button + title.
- The bottom nav is already added for you.

- 主页面（底部导航的那几个）用 `<PageHeader title="Campus" />`：大标题 + 铃铛。
- 内页用 `<PageHeader title="Book a court" backHref="/campus" />`：返回按钮 + 标题。
- 底部导航已经自动加好了。

`~/` means the `src/` folder. `~/` 代表 `src/` 文件夹。

### 6.2 Reading data · 读取数据

Pages never use the database directly (ESLint will stop you). Instead, write a small function in `src/shared/data/` and call it from your page.
页面不能直接用数据库（ESLint 会报错）。要在 `src/shared/data/` 里写一个小函数，然后在页面里调用。

**Step 1.** Create `src/shared/data/bookings.ts` (copy the pattern from `courses.ts`):
**第 1 步。** 新建 `src/shared/data/bookings.ts`（照着 `courses.ts` 写）：

```ts
import { db } from "~/server/db";
import { getCurrentStudent } from "./student";

export async function getMyBookings() {
  const student = await getCurrentStudent();
  return db.booking.findMany({
    where: { studentId: student.id }, // only THIS student's bookings 只拿这个学生的
    orderBy: { startsAt: "asc" },
  });
}
```

**Step 2.** Add one line to `src/shared/data/index.ts`:
**第 2 步。** 在 `src/shared/data/index.ts` 加一行：

```ts
export * from "./bookings";
```

**Step 3.** Use it in your page. Note the `async` and `await`:
**第 3 步。** 在页面里使用。注意 `async` 和 `await`：

```tsx
import { getMyBookings } from "~/shared/data";

export default async function BookingPage() {
  const bookings = await getMyBookings();

  return (
    <Card>
      {bookings.map((b) => (
        <ListRow key={b.id} title={b.facility} subtitle={b.status} />
      ))}
    </Card>
  );
}
```

`.map()` is how you repeat HTML for each item in a list, like a `for` loop. Each item needs a unique `key`.
`.map()` 用来给列表里的每一项生成一段 HTML，就像 `for` 循环。每一项都要有唯一的 `key`。

**Always filter by `student.id`.** Otherwise one student could see another student's data.
**一定要用 `student.id` 过滤。** 不然学生可能看到别人的数据。

The sample data in `prisma/seed.ts` already has posts, materials, activities, quizzes, attendance, Project 2026 groups with classmates, submissions, a booking and a vehicle sticker for you to show. Every classmate can sign in too (password `password123`), for example Hakim, `AI250118`.
`prisma/seed.ts` 里已经有课程帖子、资料、活动、测验、出勤记录、Project 2026 的小组和同学、提交记录、预约和车辆贴纸的示例数据。每个同学也能登录（密码 `password123`），比如 Hakim，`AI250118`。

### 6.3 Saving data (create, update, delete) · 保存数据（增、改、删）

Saving works like a normal HTML `<form>`, except `action` points to a function that runs on the server. There is no `api/` folder to write.
保存数据就像普通的 HTML `<form>`，只是 `action` 指向一个在服务器上运行的函数。不用写 `api/` 文件夹。

**Step 1.** Add the database change to your data file (`src/shared/data/bookings.ts`):
**第 1 步。** 在数据文件里加上修改数据库的函数：

```ts
export async function cancelBooking(id: string) {
  const student = await getCurrentStudent();
  await db.booking.updateMany({
    where: { id, studentId: student.id }, // can only cancel your OWN booking 只能取消自己的
    data: { status: "cancelled" },
  });
}
```

**Step 2.** Create `actions.ts` next to your page. The first line must be `"use server"`:
**第 2 步。** 在页面旁边新建 `actions.ts`，第一行必须是 `"use server"`：

```ts
// src/app/(app)/campus/booking/actions.ts
"use server";

import { revalidatePath } from "next/cache";

import { cancelBooking } from "~/shared/data";

export async function cancelBookingAction(formData: FormData) {
  await cancelBooking(String(formData.get("id")));
  revalidatePath("/campus/booking"); // reload the page with the new data 用新数据刷新页面
}
```

**Step 3.** Use it in a form. Inputs are read by their `name`:
**第 3 步。** 在表单里使用。服务器用 `name` 读取输入框的值：

```tsx
import { cancelBookingAction } from "./actions";

<form action={cancelBookingAction}>
  <input type="hidden" name="id" value={booking.id} />
  <Button type="submit" variant="danger">
    Cancel booking
  </Button>
</form>;
```

For creating use `db.booking.create({ data: { ... } })`, for deleting use `db.booking.deleteMany({ where: { id, studentId: student.id } })`.
新增用 `db.booking.create({ data: { ... } })`，删除用 `db.booking.deleteMany({ where: { id, studentId: student.id } })`。

**Security rule:** anyone can call a server action with any values, not only through your form. So the data function must always check who is signed in (`getCurrentStudent()`) and that the row belongs to them (`studentId: student.id`). Hiding a button is not protection.
**安全规则：** 任何人都可以用任意数据调用 server action，不一定是通过你的表单。所以数据函数一定要检查是谁登录了（`getCurrentStudent()`），以及那条数据是不是属于他（`studentId: student.id`）。把按钮藏起来不算保护。

**A form that shows errors** (wrong phone number, missing field, like screen 34b): copy `src/app/(app)/me/personal/`. It has three parts:
**会显示错误的表单**（电话号码不对、没填，比如画面 34b）：照着 `src/app/(app)/me/personal/` 写。分三部分：

| File 文件                             | Runs on 在哪运行 | Job 作用                                                                                           |
| ------------------------------------- | ---------------- | -------------------------------------------------------------------------------------------------- |
| `page.tsx`                            | server 服务器    | reads the data, draws the page 读数据、画页面                                                      |
| `_components/PersonalDetailsForm.tsx` | browser 浏览器   | the form; `useActionState` gives it the errors 表单；用 `useActionState` 拿到错误                  |
| `actions.ts`                          | server 服务器    | checks the input with `zod`, saves, returns `{ ok, errors, values }` 用 `zod` 检查、保存、返回结果 |

Use the `error` prop of `TextField` to show the message under the field, and `SubmitButton` so the button greys out while saving.
用 `TextField` 的 `error` 属性在输入框下显示错误，用 `SubmitButton` 让按钮在保存时变灰。

### 6.4 Interactive parts (`"use client"`) · 互动部分

If you need `useState`, `onClick` or anything that changes on screen without reloading, put that piece in its own file in `_components/` and make the first line `"use client"`. Keep it small. The page reads the data and passes it in as props.
如果需要 `useState`、`onClick` 或其他不刷新页面就会变的东西，把那一小块放到 `_components/` 里的单独文件，第一行写 `"use client"`。尽量小。数据由页面读取，再通过 props 传进去。

See `src/app/(app)/courses/[code]/marks/_components/FinalExamNeeded.tsx` for an example.
例子：`src/app/(app)/courses/[code]/marks/_components/FinalExamNeeded.tsx`。

Anything you pass to a `"use client"` component is sent to the browser, so only pass what it needs.
传给 `"use client"` 组件的数据都会发到浏览器，所以只传它需要的。

### 6.5 Course tabs · 课程标签页

Each tab is a folder in `courses/[code]/`. The photo header and tab bar are already drawn by `courses/[code]/layout.tsx`. Your tab gets the course code like this:
每个标签是 `courses/[code]/` 里的一个文件夹。照片头部和标签栏已经由 `courses/[code]/layout.tsx` 画好了。你的标签页这样拿到课程代码：

```tsx
import type { CourseTabPageProps } from "~/shared/course-tabs";

export default async function ActivitiesTab({ params }: CourseTabPageProps) {
  const { code } = await params; // "BIC21203"
  // ...
}
```

### 6.6 Dates and times · 日期和时间

Never use `toLocaleDateString()` or `toLocaleTimeString()`. Your page runs on the server, and on a hosting server the clock is usually UTC, so a 2:00 PM class would show as 6:00 AM. Use `~/shared/dates`, which always uses Malaysia time:
不要用 `toLocaleDateString()` 或 `toLocaleTimeString()`。页面在服务器上运行，部署后服务器时间通常是 UTC，下午 2 点的课会显示成早上 6 点。用 `~/shared/dates`，它永远用马来西亚时间：

```tsx
import { dueTag, formatDateTime, timeAgo, timeLeft } from "~/shared/dates";

formatDateTime(quiz.closesAt); // "Mon 30 Nov, 3:30 PM"
timeAgo(post.createdAt); //        "2h", "Sat", "20 Nov"
timeLeft(activity.dueAt); //       "38 min", "1d 9h", "22d"

const due = dueTag(activity.dueAt); // { label: "Tomorrow", colour: "red" }
<Tag colour={due.colour}>{due.label}</Tag>;
```

The full list is at the top of `src/shared/dates.ts`.
完整列表在 `src/shared/dates.ts` 的开头。

### 6.7 Types · 类型

```ts
import type { Course, Booking } from "~/shared/types";
```

Use these. Don't write your own `Course`, `Student` and so on. They come from `prisma/schema.prisma`.
用这些就好，不要自己再定义 `Course`、`Student` 等。它们来自 `prisma/schema.prisma`。

---

## 7. Styling · 样式

Follow the style guide on the last page of the design PDF. The Tailwind classes are already set up to match it.
按照设计 PDF 最后一页的 style guide。Tailwind 类名已经配好了。

- **Components 组件** (`~/shared/ui`): `Button` (primary, secondary, outline, danger), `SubmitButton`, `Card`, `TintCard`, `ListRow`, `Tag` (blue, green, amber, red, grey) + `statusColour("pending")`, `TextField` (with `error` and `hint`), `Toggle`, `ProgressBar`, `CourseBadge`, `SegmentedControl` ("All · Courses · University"), `EmptyState` ("No files yet"), `FileIcon` (red PDF, purple MP4...), `Avatar` (round initials like "HR"). Each file starts with a comment showing how to use it. 每个文件开头都有用法说明。
- **Icons 图标:** the design uses [Tabler Icons](https://tabler.io/icons). Search there, click an icon, and use its React name: `import { IconCalendar } from "@tabler/icons-react";` then `<IconCalendar className="size-5" />`. The 1.8 stroke is already set. Only the Scan button and badminton icons are custom, in `~/shared/ui/icons.tsx`.
  设计用的是 [Tabler Icons](https://tabler.io/icons)。在网站上搜索，点图标，用它的 React 名字：`import { IconCalendar } from "@tabler/icons-react";`，然后 `<IconCalendar className="size-5" />`。线条粗细已经设好。只有扫描按钮和羽毛球图标是自己画的，在 `~/shared/ui/icons.tsx`。
- **Colours 颜色:** `blue`, `red` (urgent only 只用于紧急), `green` (free, done 空闲、完成), `amber` (soon 快到了), `purple`, `soft`, `ink`, `muted`, `rule`. Use them like `bg-blue`, `text-muted`, `border-rule`, `bg-green-soft`.
- **Tinted box 浅蓝框:** `border-blue-rule bg-blue-tint` for a very light blue box — or just use `<TintCard>`. 很浅的蓝盒子，直接用 `TintCard` 就好。
- **Text sizes 字号:** `text-page-title` 28, `text-heading` 23, `text-card-title` 19, `text-body` 17, `text-meta` 15, `text-caption` 13. Titles use `font-extrabold`.
- **Corners 圆角:** `rounded-card` 14, `rounded-field` 10, `rounded-button` 10, `rounded-tag` 5.
- **Spacing 间距:** 16px page margin and card padding (`px-4`, `p-4`). Use `space-y-3` to space out sections.
- **Images 图片:** `public/images/` has the campus photo and the white UTHM One logo.

Don't use raw hex colours like `#123b86`. Use the class names above.
不要直接写 `#123b86` 这种颜色，用上面的类名。

Not sure what a Tailwind class does? Hover over it in VS Code (with the Tailwind extension) to see the CSS.
不确定某个 Tailwind 类是什么意思？在 VS Code 里把鼠标移到上面就能看到对应的 CSS（需要装 Tailwind 扩展）。

---

## 8. Changing the database · 修改数据库

1. Edit the tables in `prisma/schema.prisma`. 在 `prisma/schema.prisma` 里修改表。
2. Add sample rows in `prisma/seed.ts`. 在 `prisma/seed.ts` 里加示例数据。
3. Wipe and refill your **local** database: 清空并重新填充你**本地**的数据库：

```bash
npm run db:reset
```

Say so in your pull request, because everyone has to run `npm run db:reset` after pulling your change.
在 pull request 里写清楚，因为其他人拉取你的改动后也要跑 `npm run db:reset`。

### The hosted app (Vercel + Turso) · 线上版本（Vercel + Turso）

The live app runs on Vercel. Its database is on [Turso](https://turso.tech) (hosted SQLite), not your `prisma/db.sqlite`.
线上 app 跑在 Vercel 上，数据库在 Turso（云端 SQLite），不是你的 `prisma/db.sqlite`。

- Every push to `main` redeploys the live site. **Each deploy wipes the hosted database and fills it with `prisma/seed.ts` again**, so schema changes go live on their own and nothing typed into the live site is kept.
  每次推送到 `main` 都会重新部署。**每次部署都会清空线上数据库并重新跑 `prisma/seed.ts`**，所以改了表会自动生效，但线上输入的数据不会保留。
- Every other branch gets its own preview link (Vercel comments it on the pull request). Previews share a separate preview database, also wiped on each deploy.
  其他分支都会有自己的预览链接（Vercel 会贴在 pull request 里）。预览共用另一个预览数据库，每次部署也会清空。
- You never need Turso on your computer: leave `TURSO_*` out of your `.env`. The deploy runs `npm run vercel-build` (`scripts/vercel-build.mjs`).
  你的电脑不需要 Turso，`.env` 里不要放 `TURSO_*`。部署时运行的是 `npm run vercel-build`。

---

## 9. Git workflow · Git 工作流程

```bash
# Before you start: get the latest code 开始前：拉取最新代码
git checkout main
git pull
npm install                     # in case someone added a package 以防别人加了新依赖

# Make your own branch 建立自己的分支
git checkout -b yourname/campus-page

# ...write code... 写代码...

# Check for mistakes. It must pass. 检查错误，必须通过
npm run check

# Save and upload 保存并上传
git add .
git commit -m "Add campus page"
git push -u origin yourname/campus-page
```

Then open a pull request to `main` on GitHub. Someone else reviews and merges it.
然后在 GitHub 上开一个合并到 `main` 的 pull request。由其他人审核并合并。

GitHub runs `npm run check` on every pull request. You can only merge when it shows a green ✓. If it's a red ✗, click **Details** to see the error, fix it, then push again.
GitHub 会对每个 pull request 自动运行 `npm run check`。显示绿色 ✓ 才能合并。如果是红色 ✗，点 **Details** 看错误，改好后再 push 一次。

Rules 规则:

1. Never push straight to `main`. 不要直接推到 `main`。
2. Only change your own folders. 只改自己的文件夹。
3. `npm run check` must pass before you push. 推送前 `npm run check` 必须通过。
4. Never commit `.env`. It's already ignored. 不要提交 `.env`（已经被忽略了）。

---

## 10. When something breaks · 出问题时

| Problem 问题                                                     | Fix 解决                                                                                                                                                          |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Invalid environment variables`                                  | You skipped step 3. Run `npm run setup`. 你跳过了第 3 步，运行 `npm run setup`。                                                                                  |
| `Cannot find module '../generated/prisma'` or Prisma type errors | Run `npx prisma generate`, then restart `npm run dev`. 运行 `npx prisma generate`，然后重启 `npm run dev`。                                                       |
| Errors about a missing table or column after `git pull`          | Someone changed the database. Run `npm run db:reset`. 有人改了数据库，运行 `npm run db:reset`。                                                                   |
| `Port 3000 is in use`                                            | Another `npm run dev` is still running. Close it, or use the URL it prints (e.g. `localhost:3001`). 另一个 `npm run dev` 还开着，关掉它，或者用终端显示的新网址。 |
| Page keeps sending you to sign in                                | Delete `.env`, run `npm run setup`, restart `npm run dev`. 删掉 `.env`，运行 `npm run setup`，再重启 `npm run dev`。                                              |
| Things are weird and nothing helps                               | Stop the server, delete the `.next` folder, run `npm run dev` again. 停掉服务器，删掉 `.next` 文件夹，再运行 `npm run dev`。                                      |

Still stuck? Copy the **whole** error message from the terminal and send it in the group chat.
还是不行？把终端里**完整的**错误信息复制下来发到群里。

### All commands · 所有命令

| Command 命令           | What it does 作用                                                          |
| ---------------------- | -------------------------------------------------------------------------- |
| `npm run dev`          | Start the app at localhost:3000 启动 app                                   |
| `npm run check`        | Find mistakes (ESLint + TypeScript) 检查错误                               |
| `npm run format:write` | Auto-format your code 自动排版代码                                         |
| `npm run setup`        | Create `.env` and the database (first time) 创建 `.env` 和数据库（第一次） |
| `npm run db:reset`     | Wipe and refill your local database 清空并重新填充本地数据库               |
| `npm run db:studio`    | View and edit data in the browser 在浏览器里查看和编辑数据                 |

---

## 11. Learn more · 学习资源

Start with React's "Quick Start", then the Next.js pages below. You don't need to read everything: learn what your page needs.
先看 React 的"快速入门"，再看下面的 Next.js 页面。不用全部看完，你的页面需要什么就学什么。

**React** (official Chinese 官方中文)

| Topic 主题           | English                                                                | 中文                                                                                |
| -------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Quick start 快速入门 | [react.dev](https://react.dev/learn)                                   | [zh-hans.react.dev](https://zh-hans.react.dev/learn)                                |
| JSX (HTML in JS)     | [Writing markup](https://react.dev/learn/writing-markup-with-jsx)      | [使用 JSX 书写标签语言](https://zh-hans.react.dev/learn/writing-markup-with-jsx)    |
| Props                | [Passing props](https://react.dev/learn/passing-props-to-a-component)  | [将 Props 传递给组件](https://zh-hans.react.dev/learn/passing-props-to-a-component) |
| `if` in JSX          | [Conditional rendering](https://react.dev/learn/conditional-rendering) | [条件渲染](https://zh-hans.react.dev/learn/conditional-rendering)                   |
| `.map()` lists       | [Rendering lists](https://react.dev/learn/rendering-lists)             | [渲染列表](https://zh-hans.react.dev/learn/rendering-lists)                         |
| `useState`           | [State](https://react.dev/learn/state-a-components-memory)             | [State：组件的记忆](https://zh-hans.react.dev/learn/state-a-components-memory)      |
| Thinking in React    | [Thinking in React](https://react.dev/learn/thinking-in-react)         | [React 哲学](https://zh-hans.react.dev/learn/thinking-in-react)                     |

**Next.js** (English only 仅英文)

| Topic 主题                            | Link                                                                                                     |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Folders and pages 文件夹和页面        | [Layouts and pages](https://nextjs.org/docs/app/getting-started/layouts-and-pages)                       |
| Links between pages 页面跳转          | [Linking and navigating](https://nextjs.org/docs/app/getting-started/linking-and-navigating)             |
| Server vs `"use client"`              | [Server and client components](https://nextjs.org/docs/app/getting-started/server-and-client-components) |
| Reading data 读取数据                 | [Fetching data](https://nextjs.org/docs/app/getting-started/fetching-data)                               |
| Saving data (server actions) 保存数据 | [Mutating data](https://nextjs.org/docs/app/getting-started/mutating-data)                               |
| Free full course 免费完整课程         | [Next.js Learn](https://nextjs.org/learn)                                                                |

**Other 其他**

| Topic 主题                                | English                                                                                                                                                            | 中文                                                                                                                                                               |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| TypeScript in 5 minutes                   | [typescriptlang.org](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html)                                                                    | [5 分钟了解 TypeScript](https://www.typescriptlang.org/zh/docs/handbook/typescript-in-5-minutes.html)                                                              |
| JavaScript guide                          | [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)                                                                                               | [MDN 中文](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide)                                                                                          |
| Tailwind classes                          | [tailwindcss.com/docs](https://tailwindcss.com/docs/styling-with-utility-classes)                                                                                  | —                                                                                                                                                                  |
| Prisma queries (`findMany`, `create` ...) | [Prisma CRUD](https://www.prisma.io/docs/orm/prisma-client/queries/crud)                                                                                           | —                                                                                                                                                                  |
| Git basics                                | [Pro Git](https://git-scm.com/book/en/v2)                                                                                                                          | [Pro Git 中文版](https://git-scm.com/book/zh/v2)                                                                                                                   |
| Pull requests                             | [GitHub Docs](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request) | [GitHub 文档](https://docs.github.com/zh/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request) |
