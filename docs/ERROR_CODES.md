# 前后端 Error Code 对照文档

后端统一通过 `GlobalExceptionController` 返回如下错误体结构：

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
| `1010` | `ERROR1010` | `400` | 地址字段校验不通过 | 收货地址长度不能超过 300 个字符 | Shipping address must be at most 300 characters. |
| `1047` | `ERROR1047` | `409` | 并发修改冲突（`ConcurrencyFailureException`） | 数据正在被更新，请稍后重试 | Concurrent modification detected. Please try again. |
| `1101` | `ERROR1101` | `400` | 图片为空、超 8MB、类型非法或内容损坏 | 图片格式或大小不符合要求（仅支持 8MB 以内的 JPG/PNG/WEBP/GIF） | Invalid image file (JPG/PNG/WEBP/GIF up to 8MB only). |
| `1102` | `ERROR1102` | `500` | 图片写入磁盘失败 | 保存图片失败，请稍后重试 | Failed to save image. Please try again later. |
| `1201` | `ERROR1201` | `404`/`400` | 商品分类或父级分类不存在 | 商品分类不存在 | Category not found. |
| `1202` | `ERROR1202` | `409` | 分类编码重复 | 分类编码已存在 | Category code already exists. |
| `1203` | `ERROR1203` | `409` | 分类下仍有子分类或商品，禁止删除 | 该分类下仍有子分类或商品，无法删除 | Cannot delete category with existing subcategories or products. |
| `1204` | `ERROR1204` | `400` | 分类层级自引用或循环 | 分类层级设置无效，请检查父级分类 | Invalid category hierarchy. |
| `1301` | `ERROR1301` | `404`/`400` | 商品不存在 | 商品不存在 | Product not found. |
| `1302` | `ERROR1302` | `400` | 下单商品已下架 | 所选商品已下架 | Selected product is currently unavailable. |
| `1303` | `ERROR1303` | `409` | 下单或支付时商品库存不足 | 商品库存不足 | Insufficient product stock. |
| `1401` | `ERROR1401` | `400` | DIY 设计稿为空 | DIY 方案不能为空 | Design items cannot be empty. |
| `1402` | `ERROR1402` | `400` | DIY 方案 JSON 序列化失败 | DIY 方案数据格式错误 | Failed to process design data. |
| `1403` | `ERROR1403` | `400` | 手围超出 `8.0 ~ 25.0 cm` 范围 | 手围长度需在 8.0 cm 至 25.0 cm 之间 | Wrist size must be between 8.0 cm and 25.0 cm. |
| `1404` | `ERROR1404` | `400` | 单条设计配饰数超过上限（默认 `60`） | 单条设计最多包含 60 件配饰 | A design can contain at most 60 items. |
| `1405` | `ERROR1405` | `400` | 后端重算配饰总长超过 `(wristCm + 1) × 10 mm` | 配饰总长度超过了当前手围上限 | Total bead length exceeds the current wrist size limit. |
| `1406` | `ERROR1406` | `400` | 单用户保存设计数量达到上限（默认 `20`） | 已达到个人保存设计数量上限，请先删除旧方案后再保存 | Saved designs limit reached. Please delete an old design first. |
| `1407` | `ERROR1407` | `404` | 分享码或设计记录不存在 | 未找到该设计方案 | Design not found. |
| `1501` | `ERROR1501` | `404` | 订单不存在 | 订单不存在 | Order not found. |
| `1502` | `ERROR1502` | `400` | 订单已支付 | 该订单已支付，请勿重复支付 | This order has already been paid. |
| `1503` | `ERROR1503` | `400` | 订单状态非 `PENDING`，不可支付 | 当前订单状态不可支付 | Current order status does not allow payment. |
| `1504` | `ERROR1504` | `400` | 已支付订单不可直接取消 | 已支付订单无法直接取消 | Paid orders cannot be cancelled directly. |

## 注册字段前后端一致校验规则

- `username`（必填）：`3-30` 位，仅允许字母、数字、`_`、`-`（`ERROR106`），全局唯一（`ERROR105`）。
- `email`（必填）：合法邮箱格式，总长 `<= 120`（`ERROR1008`），全局唯一（`ERROR102`）。
- `password`（必填）：`8-128` 位，必须同时包含大写字母、小写字母和数字（`ERROR1007`）。
- `name`（选填）：长度 `<= 80`，为空时后端默认取 `username`（`ERROR1009`）。
- `phone`（选填，结构化对象 `{ countryCode, dialCode, number }`）：`countryCode` 为 ISO-2 国家/地区代码（如 `"CN"`、`"CA"`），`dialCode` 为不带 `+` 的纯数字区号字符串（如 `"86"`、`"1"`，前端展示时统一加 `+`），`number` 为本地号码且 `<= 30` 字符（`ERROR1006`）；`number` 为空时不落盘。
- `shippingAddresses` / `billingAddresses`：注册阶段不填写；后端已独立拆表 `user_address`（实体 `UserAddress` 关联 `ShopUser`，通过 `AddressType.SHIPPING` / `AddressType.BILLING` 区分并复用 `@Embeddable Address`），后续地址管理接口复用 `AddressValidator`（`ERROR1010`）。
