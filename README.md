# 游戏内邮件系统

基于Spring Boot后端和React Native前端的游戏邮件系统，包含邮件发送（Redis缓存）和附件领取（MySQL事务）两个模块。

## 项目结构

```
B043/
├── backend/                    # Spring Boot后端
│   ├── src/main/java/com/game/mail/
│   │   ├── config/            # 配置类（Redis, CORS）
│   │   ├── controller/        # 控制器层
│   │   ├── dto/              # 数据传输对象
│   │   ├── entity/           # 数据库实体
│   │   ├── repository/       # 数据访问层
│   │   ├── service/          # 业务逻辑层
│   │   └── MailSystemApplication.java  # 主应用类
│   ├── src/main/resources/
│   │   ├── application.yml   # 应用配置
│   │   └── schema.sql        # 数据库初始化脚本
│   ├── pom.xml               # Maven配置
│   └── test-send-mail.json   # 测试数据
└── frontend/                  # React Native前端
    ├── src/
    │   ├── screens/          # 页面组件
    │   │   ├── MailListScreen.js    # 邮件列表页
    │   │   └── MailDetailScreen.js  # 邮件详情页
    │   └── services/         # API服务
    │       └── mailApi.js    # 邮件API
    ├── App.js                # 应用入口
    └── package.json          # 项目依赖
```

## 后端功能

### 数据库表

**mails 表**：存储邮件基本信息
- id, title, content, sender
- attachment_json（JSON格式的附件数据）
- expire_time（过期时间）
- is_global（是否全服邮件）

**user_mails 表**：存储用户与邮件的关联
- id, user_id, mail_id
- is_read（是否已读）
- is_claimed（附件是否已领取）

### API接口

1. **发送全服邮件**
   - `POST /api/mail/send`
   - 请求体：
   ```json
   {
     "title": "邮件标题",
     "content": "邮件内容",
     "sender": "发件人",
     "attachments": [
       { "type": "gold", "name": "金币", "count": 1000 }
     ],
     "expireDays": 7
   }
   ```

2. **获取玩家收件箱**
   - `GET /api/mail/inbox?userId={userId}`

3. **标记邮件为已读**
   - `POST /api/mail/read?userId={userId}&mailId={mailId}`

4. **领取附件**
   - `POST /api/mail/claim?userId={userId}&mailId={mailId}`

### 技术特性

- **Redis缓存**：全服邮件列表缓存1小时，用户收件箱缓存5分钟
- **MySQL事务**：附件领取使用事务保证数据一致性
- **JPA自动建表**：首次启动自动创建数据库表结构

## 前端功能

### 页面

1. **邮件列表页面** (`MailListScreen`)
   - 展示所有邮件（按时间倒序）
   - 区分已读/未读状态（未读显示蓝色圆点和加粗）
   - 显示附件标识（🎁）
   - 支持下拉刷新
   - 点击进入详情页

2. **邮件详情页面** (`MailDetailScreen`)
   - 展示完整邮件内容
   - 自动标记为已读
   - 显示附件列表（图标、名称、数量）
   - 领取按钮（未领取时显示）
   - 已领取状态显示

### 附件类型支持

- 💰 金币 (gold)
- 💎 钻石 (diamond)
- 🎁 道具 (item)
- 🦸 英雄 (hero)
- 👗 皮肤 (skin)
- ⭐ 经验值 (exp)
- ⚡ 体力 (stamina)

## 运行说明

### 后端启动

1. 确保MySQL和Redis服务已启动
2. 修改 `backend/src/main/resources/application.yml` 中的数据库和Redis配置
3. 创建数据库（或让JPA自动创建）：
   ```sql
   CREATE DATABASE game_mail;
   ```
4. 使用Maven启动：
   ```bash
   cd backend
   mvn spring-boot:run
   ```
5. 服务将在 `http://localhost:8080` 启动

### 测试发送邮件

```bash
curl -X POST http://localhost:8080/api/mail/send \
  -H "Content-Type: application/json" \
  -d @test-send-mail.json
```

### 前端启动

1. 安装依赖：
   ```bash
   cd frontend
   npm install
   ```
2. 启动开发服务器：
   ```bash
   npm start
   ```
3. 运行Android/iOS应用：
   ```bash
   npm run android
   # 或
   npm run ios
   ```

**注意**：前端默认连接的后端地址是 `http://10.0.2.2:8080`（Android模拟器）。如果使用真机或其他环境，请修改 `frontend/src/services/mailApi.js` 中的 `API_BASE_URL`。

## 配置说明

### 数据库配置 (application.yml)

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/game_mail
    username: root
    password: your_password
```

### Redis配置

```yaml
spring:
  redis:
    host: localhost
    port: 6379
```

### 前端API地址

修改 `frontend/src/services/mailApi.js`：
```javascript
const API_BASE_URL = 'http://your-backend-ip:8080';
```
