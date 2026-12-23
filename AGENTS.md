# WorkMate 仓库约定

- 根目录管理 Git、Compose 和环境变量示例。前端使用 npm 和提交到仓库的锁文件，后端使用 Python 3.12 和 requirements.txt。
- 在 frontend/src 中维护客户端代码，在 backend/app 中维护 API、配置和数据库访问。
- 将环境变量名称和安全的示例值记录在 .env.example。真实凭据只放在本地 .env，避免把凭据写进代码、日志和提交。
- 修改 API 响应时同步检查前端请求类型、页面状态和接口文档。
- 变更后执行相关构建和健康检查，并记录实际验证结果与环境限制。
