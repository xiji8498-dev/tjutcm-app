export const CAPTURED_LOGIN_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>登录</title>
  <script type="text/javascript" src="/js/fanya/login.js"></script>
</head>
<body>
  <form id="userLogin" action="/fanyalogin" method="post">
    <input type="hidden" id="fid" name="fid" value="-1" />
    <input type="hidden" id="pid" name="pid" value="-1" />
    <input type="hidden" id="refer" name="refer" value="https://i.mooc.chaoxing.com" />
    <input type="hidden" id="forbidotherlogin" name="forbidotherlogin" value="0" />
    <input type="hidden" id="t" name="t" value="true" />
    <input type="hidden" id="doubleFactorLogin" name="doubleFactorLogin" value="0" />
    <input type="hidden" id="independentId" name="independentId" value="0" />
    <input type="hidden" id="independentNameId" name="independentNameId" value="0" />
    <input type="hidden" id="needVcode" name="needVcode" value="" />
    <input type="hidden" id="validate" name="validate" value="" />
    <input type="text" id="phone" placeholder="手机号/超星号" />
    <input type="password" id="pwd" placeholder="学习通密码" />
  </form>
</body>
</html>`;

export const CAPTURED_LOGIN_SCRIPT = `
function encryptByAES(message, key){
  var CBCOptions = { iv: CryptoJS.enc.Utf8.parse(key), mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 };
  var aeskey = CryptoJS.enc.Utf8.parse(key);
  var secretData = CryptoJS.enc.Utf8.parse(message);
  var encrypted = CryptoJS.AES.encrypt(secretData, aeskey, CBCOptions);
  return CryptoJS.enc.Base64.stringify(encrypted.ciphertext);
}
var transferKey = "u2oh6Vu^HWe4_AES";
`;

export const CAPTURED_INTERACTION_HTML = `<!DOCTYPE html>
<html>
<body>
  <input type="hidden" id="courseFolderId" value="0" />
  <input type="hidden" id="courseType" value="1" />
  <input type="hidden" id="courseFolderSize" value="0" />
  <input type="hidden" id="baseEducation" value="0" />
  <input type="hidden" id="superstarClass" value="" />
</body>
</html>`;

export const CAPTURED_COURSE_LIST_HTML = `<ul class="course-list" id="courseList">
  <li class="course clearfix" courseid="24000101" clazzid="91000101" personid="500001">
    <div class="course-cover">
      <a href="/mooc-ans/visit/stucoursemiddle?courseid=24000101&clazzid=91000101&vc=1&cpi=500001&ismooc2=1&v=2" target="_blank">
        <img src="" />
      </a>
    </div>
    <div class="course-info">
      <h3 class="inlineBlock">
        <a class="color1" href="/mooc-ans/visit/stucoursemiddle?courseid=24000101&clazzid=91000101&vc=1&cpi=500001&ismooc2=1&v=2">
          <span class="course-name overHidden2" title="中药学">中药学</span>
        </a>
      </h3>
      <p class="line2" title="郭老师">郭老师</p>
    </div>
  </li>
  <li class="course clearfix" courseid="24000102" clazzid="91000102" personid="500002">
    <div class="course-cover">
      <a href="/mooc-ans/visit/stucoursemiddle?courseid=24000102&clazzid=91000102&vc=1&cpi=500002&ismooc2=1&v=2" target="_blank"></a>
    </div>
    <div class="course-info">
      <h3 class="inlineBlock">
        <a class="color1" href="/mooc-ans/visit/stucoursemiddle?courseid=24000102&clazzid=91000102&vc=1&cpi=500002&ismooc2=1&v=2">
          <span class="course-name overHidden2" title="针灸学">针灸学</span>
        </a>
      </h3>
      <p class="line2" title="阳老师">阳老师</p>
    </div>
  </li>
  <li class="course clearfix" courseid="23000999" clazzid="88000999" personid="500003">
    <div class="course-cover">
      <a href="/mooc-ans/visit/stucoursemiddle?courseid=23000999&clazzid=88000999&vc=1&cpi=500003&ismooc2=1&v=2" target="_blank"></a>
      <a class="not-open-tip">课程已结束</a>
    </div>
    <div class="course-info">
      <h3 class="inlineBlock">
        <span class="course-name overHidden2" title="医学导论（往期）">医学导论（往期）</span>
      </h3>
      <p class="line2" title="李老师">李老师</p>
    </div>
  </li>
</ul>`;

export function makeCapturedCourseNavHtml(courseId: string, clazzId: string, cpi = '500001'): string {
  return `<!DOCTYPE html>
<html>
<body>
  <div class="stuNavigationList">
    <input type="hidden" id="courseid" value="${courseId}" />
    <input type="hidden" id="clazzid" value="${clazzId}" />
    <input type="hidden" id="cpi" value="${cpi}" />
    <input type="hidden" id="enc" value="stuenc-synthetic-${courseId}" />
    <input type="hidden" id="userId" value="user-synthetic-1" />
    <input type="hidden" id="fid" value="1099" />
    <input type="hidden" id="openc" value="openc-synthetic-${courseId}" />
    <input type="hidden" id="workEnc" value="workenc-synthetic-${courseId}" />
    <input type="hidden" id="examEnc" value="examenc-synthetic-${courseId}" />
    <input type="hidden" id="t" value="1" />
    <input type="hidden" id="enc2" value="enc2-synthetic-${courseId}" />
    <ul>
      <li dataname="zj"><a data-url="/mooc-ans/mycourse/studentcourse">章节</a></li>
      <li dataname="zy"><a data-url="/mooc2/work/list">作业</a></li>
      <li dataname="ks"><a data-url="/exam-ans/mooc2/exam/exam-list">考试</a></li>
    </ul>
  </div>
</body>
</html>`;
}

/** 对应录制 00099-homework.html 的真实空状态结构。 */
export const CAPTURED_HOMEWORK_EMPTY_HTML = `<!DOCTYPE html>
<html lang="en">
<body>
  <div class="box">
    <div class="content">
      <div class="main task-list">
        <div class="top-back"><h3>25中医班</h3></div>
        <input type="hidden" id="courseId" value="24000101" />
        <input type="hidden" id="classId" value="91000101" />
        <div class="has-content" style="display: block;">
          <div class="null-data" style="font-size: 14px;">暂无作业</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

/** 对应录制 00099-homework.html 中 .task-list .bottomList ul li 结构的非空样本。 */
export const CAPTURED_HOMEWORK_LIST_HTML = `<!DOCTYPE html>
<html lang="en">
<body>
  <div class="box">
    <div class="content">
      <div class="main task-list">
        <div class="has-content" style="display: block;">
          <div class="bottomList">
            <ul>
              <li data="/mooc2/work/dowork?courseId=24000101&classId=91000101&workId=301001" onclick="goTask(this);">
                <div class="right-content">
                  <p class="overHidden2 fl">第三章 解表药配伍辨析作业</p>
                  <p class="status fl">未交</p>
                  <p class="time">截止时间：2026-11-26 18:00 剩余 13 小时</p>
                </div>
              </li>
              <li data="/mooc2/work/view?courseId=24000101&classId=91000101&workId=301002" onclick="goTask(this);">
                <div class="right-content">
                  <p class="overHidden2 fl">第二章 中药炮制与配伍禁忌</p>
                  <p class="status fl">待批阅</p>
                  <p class="time">截止时间：2026-11-20 23:59</p>
                </div>
              </li>
              <li data="/mooc2/work/view?courseId=24000101&classId=91000101&workId=301003" onclick="goTask(this);">
                <div class="right-content">
                  <p class="overHidden2 fl">第一章 中药的起源与道地药材</p>
                  <p class="status fl">已完成</p>
                  <span class="numspan">96<i>分</i></span>
                  <p class="time">截止时间：2026-11-10 22:00</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

/** 对应录制 00106-exams.html 的真实空状态结构。 */
export const CAPTURED_EXAMS_EMPTY_HTML = `<!DOCTYPE html>
<html lang="en">
<body>
  <div class="box">
    <div class="content">
      <div class="main task-list">
        <div class="has-content" style="display: block;">
          <div tabindex="0" class="null-data">暂无考试</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

/** 对应录制 00106-exams.html 中 .task-list .bottomList ul li 结构的非空样本。 */
export const CAPTURED_EXAMS_LIST_HTML = `<!DOCTYPE html>
<html lang="en">
<body>
  <div class="box">
    <div class="content">
      <div class="main task-list">
        <div class="has-content" style="display: block;">
          <div class="bottomList">
            <ul>
              <li onclick="goTest('24000102','770001','880001');">
                <div class="right-content">
                  <p class="overHidden2 fl">经络腧穴阶段在线测验</p>
                  <p class="status">未开始</p>
                  <p class="time">考试时间：2026-12-08 19:00 至 2026-12-08 20:30</p>
                </div>
              </li>
              <li onclick="viewPaper('880002');">
                <div class="right-content">
                  <p class="overHidden2 fl">总论随堂理论小测</p>
                  <p class="status">已完成</p>
                  <span class="numspan">92<i>分</i></span>
                  <p class="time">2026-11-05 14:00-15:00</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
