# Day 1 健康检查

## 代码地图

- `frontend/src/pages/Home.tsx` 维护加载、正常、数据库异常和 API 状态未知四种状态，卸载时取消请求。
- `frontend/src/api/client.ts` 集中配置 Axios 的地址和超时。`health.ts` 校验健康接口的 HTTP 状态与 JSON 数据。
- `backend/app/main.py` 创建 FastAPI 应用、配置 CORS，并注册路由。
- `backend/app/api/v1/health.py` 定义 HTTP 路径、Pydantic 响应模型及状态码。
- `backend/app/core/config.py` 从系统环境变量和根目录 .env 加载配置。系统环境变量优先。
- `backend/app/db/connection.py` 建立 SQLAlchemy 引擎，使用 Psycopg 连接 PostgreSQL 并执行探针查询。
- `compose.yaml` 定义 PostgreSQL 容器、端口、健康检查和命名卷。`scripts/check-health.ps1` 校验 API 状态码、响应数据和 CORS 响应头。

## 一次请求如何走完

1. Vite 提供页面，React 渲染首页。`useEffect` 使用 Axios 发起 GET 请求。
2. 浏览器向 Uvicorn 监听的 8000 端口发送请求并带上页面来源。FastAPI 的 CORS 中间件为允许来源添加响应头，浏览器据此判断 JavaScript 是否可以读取响应。
3. FastAPI 把普通 `def` 路由交给线程池执行。SQLAlchemy 在检查时借出连接，通过 Psycopg 发送 `SELECT 1`。退出 `with` 时连接归还到池。
4. 查询成功时 API 返回 200，失败时返回 503。两者都带 `api: "ok"`，因为 FastAPI 都成功处理了请求。
5. Axios 的状态码策略让预期的 503 进入正常解析分支。React 更新数据库状态。网络失败、超时或响应格式异常会让首页显示 API 状态无法确认。

Compose 的 `pg_isready` 检查 PostgreSQL 是否接收连接。API 的 SQL 查询还验证了应用侧的连接参数、认证与查询执行。命名卷的生命周期独立于容器。

## Python 和 TypeScript 对照

| 知识点 | Python 后端 | TypeScript 前端 |
| --- | --- | --- |
| 依赖隔离 | .venv 中的解释器和第三方包 | 项目内 node_modules |
| 依赖声明 | requirements.txt 记录直接依赖和版本 | package.json 声明依赖，package-lock.json 锁定解析结果 |
| 模块组织 | import 和包目录 | ESM import/export |
| 类型 | 类型注解供工具检查，Pydantic 对模型提供运行时解析和校验 | TS 类型在编译后擦除，外部 JSON 仍需运行时检查 |
| 资源管理 | with 退出时自动释放连接 | try/finally 释放资源，AbortController 取消浏览器请求 |
| 并发 | FastAPI 将同步路由交给线程池 | 浏览器用 Promise 和事件循环处理网络请求 |

React 和 TypeScript 延续已有技能，Vite 提供开发服务器和构建。Axios 集中管理 HTTP 行为。FastAPI 让路由声明和 OpenAPI 文档保持一致，Uvicorn 负责运行 ASGI 应用。Pydantic Settings 提供带类型的启动配置，SQLAlchemy 管理连接，Psycopg 实现 PostgreSQL 驱动协议。Compose 统一定义本地数据库及其运行条件。

## 自测题

1. 停止 PostgreSQL 后，为什么 FastAPI 仍可以返回 `api: "ok"`？首页如何判断数据库异常？
2. 如果 HTTP 503 使用 Axios 默认状态码策略，这个项目的首页会进入哪个分支？
3. `pg_isready` 检查通过后，什么配置错误仍可能让 `SELECT 1` 失败？
4. 如果从另一个端口打开前端，为什么命令行可以读取 API，但浏览器可能无法读取？
5. 数据库密码含有 `@` 时，为什么这里使用 SQLAlchemy 的 `URL.create`？

## 独立练习

为健康响应增加 `checked_at` 字段，使用带时区的 UTC 时间。同步更新 Pydantic 模型、前端运行时校验和页面展示。验收时分别检查 HTTP 200 和 503 响应中的时间，点击「重新检查」后确认页面刷新时间。API 无法确认时，页面应能区分历史时间和本次检查状态。
