# 脱敏录制测试节选

来源：docs/codex/login_capture/2026-11-24T15-46-08-409Z-c6069d07/。

- login.html：pages/00002-login.html 的 Form1；补上同一录制已确认的脚本引用。
- home.html：pages/00003-other.html 的身份标签，仅保留姓名/学号占位符。
- timetable.html：pages/00016-timetable.html 的 Form1（含 #kbtable）。
- exam-query.html：pages/00031-exams.html 的 ksapQueryForm。
- exams.html：pages/00036-exams.html 的 #dataList。
- grade-query.html：pages/00046-grades.html 的 kscjQueryForm。
- grades.html：pages/00051-exams.html 的 #dataList；录制文件名分类错误，实际为成绩。
- level-exams.html：jiaowu_extra/pages/00021-level-exams.html 的双表头 #dataList 节选；个人考级分值与日期已替换为合成测试值。
- week-excerpts.json：pages/00016-timetable.html 中“周次(节次)”的去重周次原文；仅含周次与来源路径，不含课程名或个人数据。
- conwork.js.txt：scripts/00001-other.js，编码表已被原录制器隐藏。

只保留表单/表格 DOM，不包含导航、其他个人资料、脚本或会话值（单独的编码脚本除外）。原有脱敏占位符保持原样。测试在内存中将学期选项和查询字段替换为合成值，登录使用合成身份和编码表，不恢复任何秘密。正式代码不导入这些文件；测试不依赖尚未提交的整份录制目录。
