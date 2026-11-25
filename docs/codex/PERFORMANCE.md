# 启动、卡顿和教务不可达排查

## 观察与判断

用户反馈同时存在 Expo Go 加载项目慢、进入后点击/滚动卡顿。

- 未登录冷启动没有教务请求，也没有等待学校可达性的启动门槛。新增回归通过 HTTP 适配器请求替身验证：离线时四个标签都能切换，教务请求数为 0。
- 排查时原 Metro 的清单约 11ms 返回，但首次开发代码包编译约 9.7 秒；这类加载发生在 App 页面出现前。后续缓存编译约几十毫秒，不能据此承诺所有机器的首次启动速度。
- 原数据页用 ScrollView 一次创建所有课程/成绩卡片；页面的取消信号只影响 UI，未传到真实 HTTP 查询。
- 原 HTTP 定时器只调用 abort，最长每次等待 15 秒；如果底层 DNS/下载或实现没有响应 abort，调用者仍可能挂起。
- 调试态空闲时的短定时器探测没有复现持续 JavaScript 卡死。因此这些是已定位的负担和等待问题，不声称找到了所有设备上卡顿的唯一原因。

## 修改

1. `npm run ios` 改用 `EXPO_OFFLINE=1` 与 localhost 的本机开发预览，跳过 Expo CLI 的公网检查。新增 `npm run ios:preview` 使用相同本机连接，额外启用 `--no-dev --minify` 并关闭 Expo 工具悬浮按钮，减少日常预览的开发调试开销。
2. SDK 58 的 `--offline` 与 `--localhost` 参数互斥，已通过实际启动发现并使用官方 `EXPO_OFFLINE` 环境变量替代。环境变量只影响 CLI，不禁止 App 发教务请求。没有改变系统网络、代理、VPN 或安全设置。
3. 课表/考试/成绩改用 FlatList，每批 6 项，卡片 memo，避免一次挂载整张列表。500 条合成成绩测试验证首批挂载少于 30 张，末项未提前创建；显示的真实记录没有截断。
4. GBK/GB18030 字符表仅在第一次遇到旧编码响应时加载。Hermes 实测首屏模块未初始化，首次解码后加载并正确得到合成中文，保留 GBK 严格解码与全部回归。
5. 每个 HTTP 请求使用 8 秒截止时间，覆盖导入 fetch、等待响应和读取正文。即使底层忽略 abort，Promise.race 也结束等待；固定网络/取消文案不会包含原始异常。跳转链或多个查询步骤仍可能包含多个请求，不把“每次 8 秒”描述成完整流程总时限。
6. 学期刷新防止重复并发；学期、数据和验证码准备均提供取消入口。数据 API 的可选 AbortSignal 传到真实会话和 HTTP 层，取消/离开页面时停止对应请求，清除登录时停止所有请求。取消单个数据读取不清除仍有效的登录，晚到结果不会恢复旧数据。

本次没有新增依赖，没有实现磁盘缓存或保存密码，不把虚构数据回退成真实数据。无学校网络可以打开页面和切换标签；读取教务仍需学校网络，刷新应用仍需重新登录。

## 使用方法

已安装依赖、Xcode 运行时和模拟器 Expo Go 后，打开终端：

```sh
cd '/Users/zhuoan/Documents/项目——希校园'
npm run ios:preview
```

如果原来的 Expo 终端还在运行，先到那个终端按 Control+C，再运行以上命令。新的终端保持开启。若 Expo Go 保留了旧页面，在这个终端按 r 重新加载。

- 不连接校园网/VPN也应能出现四个标签页，进入“我的”后可填写信息，但先不要离线请求教务。
- 需要检查开发者演示开关时，Control+C 停止预览，运行 `npm run ios`。生产 JavaScript 预览隐藏开发者开关是预期行为。
- 校园网/VPN只在获取验证码、登录、刷新学期或读取真实数据时需要。网络不可用时可点“取消本次登录”“取消学期读取”或“取消读取”。
- 首次切换打包模式仍需编译一次。Expo Go 开发预览需要本机 Metro 提供代码，不能等同于脱离 Mac 的独立安装版；最终 Xcode Release 安装的既定流程不变。

## 验证

- `npm test`：10 组、92 项通过，包含底层 fetch 永不返回、正文永不返回、即时取消、取消后保留登录、晚到结果隔离、离线四页切换和大列表挂载测试。
- `npx tsc --noEmit`、`npm run lint`、`git diff --check`：通过。
- iOS Hermes 导出通过，`.build/expo-performance` 为忽略的验证产物。
- 在现有 iPhone 18 Pro / iOS 27.2 模拟器实际启动新的本机生产预览，确认 manifest 的 dev=false / minify=true，逐一点击课表、考试、成绩、我的，均正常切换并显示内容。未输入真实凭据、未请求学校，未修改用户 VPN；教务不可达场景通过本地请求替身和挂起请求测试模拟。

参考：[Expo CLI 环境变量与离线模式](https://docs.expo.dev/more/expo-cli/#environment-variables)、[React Native 列表优化](https://reactnative.dev/docs/optimizing-flatlist-configuration)、[按需加载 JavaScript](https://reactnative.dev/docs/optimizing-javascript-loading)。
