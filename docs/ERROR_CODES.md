# 前后端 Error Code 对照文档

后端统一通过 `GlobalExceptionController` 返回如下错误体结构（参照 `qzk-identity` 规范）：

```json
{
  "service": "chuange-diy",
  "code": 1007,
  "message": "Password standard not met"
}
```

前端在 `src/config/errorCodes.js` 中按 `code` 映射到 `src/i18n/translations.js` 的 `errors.code_<N>` 词条，优先展示多语言友好提示。

| Error Code | 后端枚举 | HTTP Status | 触发场景 / 校验规则 | 中文展示 (`zh-CN`) | 英文展示 (`en`) |
| --- | --- | --- | --- | --- | --- |
| `101` | `ERROR101` | `400` | 通用请求参数不合法、缺少必填项或 JSON 格式错误 | 请求参数有误，请检查填写内容 | Invalid request parameters. Please check your input. |
| `102` | `ERROR102` | `409` | 注册时邮箱已被占用 | 该邮箱已被注册 | This email is already in use. |
| `103` | `ERROR103` | `401` | 登录账号不存在或密码错误 | 账号或密码错误 | Invalid username/email or password. |
| `105` | `ERROR105` | `409` | 注册时用户名已被占用 | 该用户名已被使用 | This username is already taken. |
| `106` | `ERROR106` | `400` | 用户名不满足 `^[a-zA-Z0-9_-]{3,30}$` | 用户名需为 3-30 位字母、数字、下划线或短横线 | Username must be 3-30 letters, digits, underscores, or hyphens. |
| `310` | `ERROR310` | `401` | 未登录、Token 无效或对应用户不存在 | 登录状态无效或已过期，请重新登录 | Unauthorized or expired session. Please sign in again. |
| `403` | `ERROR403` | `403` | 当前账号无权执行该操作 | 权限不足，无法执行此操作 | You do not have permission to perform this action. |
| `404` | `ERROR404` | `404` | 请求的资源不存在 | 请求的内容不存在 | The requested resource was not found. |
| `500` | `ERROR500` | `500` | 服务端未预期错误 | 服务器开小差了，请稍后重试 | Something went wrong. Please try again later. |
| `1001` | `ERROR1001` | `400` | 业务参数校验失败 | 提交的参数不符合要求 | Request validation failed. |
| `1002` | `ERROR1002` | `404` | 目标业务实体不存在 | 未找到对应的记录 | The requested record could not be found. |
| `1003` | `ERROR1003` | `409` | 数据库唯一约束或外键约束冲突 | 数据冲突，请勿重复提交或检查关联信息 | Data conflict. Please check for duplicates or related records. |
| `1006` | `ERROR1006` | `400` | 手机号不满足中国大陆手机号、固话或国际区号格式（`+` 开头） | 联系电话格式不正确，请输入有效手机号、固话或带国际区号号码 | Invalid phone number format. |
| `1007` | `ERROR1007` | `400` | 密码不满足 `^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,128}$` | 密码需为 8-128 位，且同时包含大写字母、小写字母和数字 | Password must be 8-128 characters and include uppercase, lowercase, and a number. |
| `1008` | `ERROR1008` | `400` | 邮箱格式不合法或超过 120 字符 | 邮箱格式不正确 | Invalid email address format. |
| `1009` | `ERROR1009` | `400` | 姓名/昵称超过 80 字符 | 姓名/昵称长度不能超过 80 个字符 | Display name must be at most 80 characters. |
| `1010` | `ERROR1010` | `400` | 收货地址超过 300 字符 | 收货地址长度不能超过 300 个字符 | Shipping address must be at most 300 characters. |
| `1047` | `ERROR1047` | `409` | 并发修改冲突（`ConcurrencyFailureException`） | 数据正在被更新，请稍后重试 | Concurrent modification detected. Please try again. |

## 注册字段前后端一致校验规则

- `username`（必填）：`3-30` 位，仅允许字母、数字、`_`、`-`（`ERROR106`），全局唯一（`ERROR105`）。
- `email`（必填）：合法邮箱格式，总长 `<= 120`（`ERROR1008`），全局唯一（`ERROR102`）。
- `password`（必填）：`8-128` 位，必须同时包含大写字母、小写字母和数字（`ERROR1007`）。
- `name`（选填）：长度 `<= 80`，为空时后端默认取 `username`（`ERROR1009`）。
- `phoneCountryCode` + `phone`（选填）：默认区号 `+86`；`phone` 为空时不校验且不保存区号；填写 `phone` 时需满足所选区号对应格式且 `<= 30` 字符（`ERROR1006`）。
- `shippingAddresses` / `billingAddresses`：注册阶段不填写；后端已独立拆表 `user_address`（实体 `UserAddress` 关联 `ShopUser`，通过 `AddressType.SHIPPING` / `AddressType.BILLING` 区分并复用 `@Embeddable Address`），后续地址管理接口复用 `AddressValidator`（`ERROR1010`）。
