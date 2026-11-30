var isOnPopState = false;

function updateCourseRobotVisibility(module) {
    var isStudyContent = module === "wk";
    document.documentElement.classList.toggle("course-study-content-active", isStudyContent);
}

function showCommitmentDiv() {
    $("#showCommitmentId").show();
    var isAccessibleCustomFid = $("#isAccessibleCustomFid").val();
    if (isAccessibleCustomFid && isAccessibleCustomFid == "<已隐藏>已隐藏>") {
        $("#learnCommit-pop-tabindex").focus();
    }
}

function openWindowUrl(pageHeader, url, module) {
    var browserURL = document.URL;
    if (browserURL.indexOf("&pageHeader=") != -<已隐藏>) {
        browserURL = browserURL.replace(/(?![?&])(pageHeader)=(<已隐藏>|[<已隐藏>-9][<已隐藏>-9]*|-[<已隐藏>-9][<已隐藏>-9]*)/gi, "pageHeader=" + pageHeader);
    } else {
        browserURL += "&pageHeader=" + pageHeader;
    }
    if (!isOnPopState) {
        history.pushState({pageHeader: pageHeader}, null, browserURL);
    }
    ContentLoader.createContentFrame('frame_content', url, <已隐藏>, module);

    try {
        $('iframe').iFrameResize([{log: true}]);
    } catch (e) {

    }
}

$(document).ready(function () {

    //动态为该元素添加章节的样式  等同于.nav-content ul li a i.zj
    $('.nav-content ul li a i.MyChapters').css('background-position', "-48px <已隐藏>已隐藏>");

	var v = $("#v").val();
	if(v==<已隐藏>){
		$(".backOld").attr("style", "display:none;");
		$(".Header").find(".Logo img").attr("src","/mooc<已隐藏>已隐藏>-ans/images/pointerlogo.png")
	}
	
    var notAgreeCommitment = $("#notAgreeCommitment").val();
    // 课程内自定义的课程承诺书 <已隐藏>已隐藏>：不同意 <已隐藏>已隐藏>：同意 -<已隐藏>已隐藏> 未开启
    var notAgreeCourseCommitment = $("#notAgreeCourseCommitment").val();

    if((notAgreeCommitment == "true" && notAgreeCourseCommitment == "-<已隐藏>已隐藏>") || notAgreeCourseCommitment == "<已隐藏>已隐藏>") {
        showCommitmentDiv();
    }else {
        showCourseNote();
    }

    $("#showCommitmentId").on("click",".agreeStart",function(){
        showCommitmentIdFun();
    })

    $(".nav-content li,.into_ItemBank").click(function () {
        var isAccessibleCustomFid = $("#isAccessibleCustomFid").val();
        if (isAccessibleCustomFid && isAccessibleCustomFid == "<已隐藏>已隐藏>") {
            // 无障碍定制单位不走这个事件
            return;
        }
        var url = $(this).find("a").attr("data-url");
        var courseid = $("#courseid").val();
        var courseBelongSchoolId = $("#courseBelongSchoolId").val();
        var clazzid = $("#clazzid").val();
        var cfid = $("#cfid").val();
        var cpi = $("#cpi").val();
        var bbsid = $("#bbsid").val();
        var oldenc = $("#oldenc").val();
        var enc = $("#enc").val();
        var userId = $("#userId").val();
        var cookieFid = $("#fid").val();
        var chapterId = $("#chapterId").val();
        var microTopicId = $("#microTopicId").val();
        var knowledgeEnc = $("#knowledgeEnc").val();
        var topicModelId = $("#topicModelId").val();
        var taskEngine = $("#taskEngine").val();
        var courseApp = $("#courseApp").val();
        var bbsUrlSwitch = $("#bbsUrlSwitch").val();
        var openc = $("#openc").val();
        var t = $("#t").val();
        var shownewmark = $(this).attr("shownewmark");
        var courseNavId = $(this).attr("data");
        var learnSilverStartTime = $("#learnSilverStartTime").val();
        var learnSilverEndTime = $("#learnSilverEndTime").val();
        var showAiAssistantTea =  $("#showAiAssistantTea").val() || false;
        var showAIEnc = $("#showAIEnc").val();

        if (!url) {
            return;
        }

        if ($(this).attr("dataname") === "classroomRecording") {
            openClassroomRecording(url, courseid);
            return;
        }
        
        if (url == "-") {
            return;
        }

        enternavcancelmark(courseid,clazzid,cpi,shownewmark,courseNavId);

        var module = $(this).attr("dataname");
        updateCourseRobotVisibility(module);

        if (url.indexOf("?") == -<已隐藏>) {
            url += "?"
        } else {
            url += "&"
        }

        if(module == "zy" || module == "zb_jm"){
            url += "courseId=" + courseid + "&classId=" + clazzid + "&cpi=" + cpi + "&ut=s";
        }else if(module == "bjexpand"){
            url += "courseId=" + courseid + "&classId=" + clazzid + "&cpi=" + cpi + "&ut=s";
            url += "&userId=" + userId + "&enc<已隐藏>已隐藏>=" + $("#enc<已隐藏>已隐藏>").val();
        }else if(module == "tl" && courseApp == <已隐藏> && bbsUrlSwitch == "false"){
	    	url +=  "courseId="+courseid+"&clazzid="+clazzid+"&ut=s&enc="+oldenc+"&cpi="+cpi;
	    }else if(module == "wk") {
            url = ServerHost.mooc<已隐藏>Domain + url + "chapterId="+chapterId+"&courseId="+courseid+"&clazzid="+clazzid+"&cpi="+cpi+"&mooc<已隐藏>已隐藏>=<已隐藏>已隐藏>&enc="+oldenc+"&microTopicId="+microTopicId + "&topicModelId=" + topicModelId + "&taskEngine=" + taskEngine;
        }else if(module == "WK_TJ") {
            url = url + "courseid=" + courseid + "&cpi="+cpi+"&clazzid=" + clazzid + "&ut=s&topicId=" + microTopicId;
        }else if(module == "LIBRARY_RE") {
            var param = '';
            var isPreviewModel = $("#isPreviewModel").val();
            if(typeof isPreviewModel != "undefined" && isPreviewModel == "<已隐藏>已隐藏>") {
                var sourceEnc = $("#sourceEnc").val();
                var sourceCpi = $("#sourceCpi").val();
                param = "courseid="+courseid+"&cpi="+sourceCpi+"&ut=t&microTopicId="+microTopicId+"&enc="+sourceEnc + "&isPreviewModel=<已隐藏>已隐藏>";
            }else {
                param = "courseid="+courseid+"&clazzid="+clazzid+"&cpi="+cpi+"&ut=s&microTopicId="+microTopicId;
            }
            var openurl = "/mooc<已隐藏>已隐藏>-ans/coursetopic/library-embed?" + param;
            openLibraryUrl(openurl, module);
            return;//到这里可以直接返回了，否则异步调用会让页面二次加载
        } else if (module == "microTJZY") {
            url = url + "courseid=" + courseid + "&clazzid=" + clazzid + "&cpi=" + cpi + "&ut=s&microTopicId=" + microTopicId;
        } else if (module == "ai_workbench") {
            //nothing
        }else if(module == 'zc-wk') {
            url += "courseId=" + courseid + "&classId=" + clazzid + "&cpi=" + cpi + "&ut=s&topicid=" + microTopicId ;
        }else if(module == 'wk-preview') {
            url += "courseId=" + courseid + "&knowledgeId=" + chapterId;
        }else if (module == 'MyChapters'){
            url += "courseId=" + courseid;
        }else if (module == "AIexperiment") {
            url += "courseId=" + courseid + "&classId=" + clazzid + "&cpi=" + cpi + "&enc=" + enc + "&t=" + t + "&ut=s";
        }else{
	        url += "courseid=" + courseid + "&clazzid=" + clazzid + "&cpi=" + cpi + "&ut=s&t="+t;
            url += "&userId=" + userId + "&enc<已隐藏>已隐藏>=" + $("#enc<已隐藏>已隐藏>").val();
	    }

        //加密
        if(url.indexOf("?cpi=")==-<已隐藏> && url.indexOf("&cpi=")==-<已隐藏>){
            url += "&cpi=" +cpi;
        }
        if(url.indexOf("?t=")==-<已隐藏> && url.indexOf("&t=")==-<已隐藏>){
            url += "&t=" +t;
        }
        url += "&stuenc=" + enc;

        try {
            var isMicroNodeUrl = $(this).attr("isMicroNodeUrl");
            if(typeof isMicroNodeUrl != "undefined" && isMicroNodeUrl) {
                if(module == "zy") {
                    url += "&topicId=" + microTopicId;
                }else if(module == "ks") {
                    url += "&topicid=" + microTopicId;
                }
            }
        } catch (e) {
            console.log(e);
        }

        try {
            if((module == "ctj" || module == "zl") && typeof microTopicId != "undefined" && parseInt(microTopicId) > <已隐藏>){
                url += "&microTopicId=" + microTopicId;
            }

            var microCourseTopicOpenType = $("#microCourseTopicOpenType").val();
            if(parseInt(microCourseTopicOpenType) == <已隐藏> && (module == "tl" || module == "microTL")){
                url += "&microClassDiscuss=<已隐藏>已隐藏>";
            }
        } catch (ex) {
            console.log(ex);
        }

        if(module == "bjexpand" && typeof courseBelongSchoolId != "undefined"){
            url += "&belongschoolid=" + courseBelongSchoolId
        }

        if (module == 'downzs') {
            window.open(url, "_blank");
            return;
        }
        

        var pageHeader = $(this).attr("pageHeader");
        if (module == 'hd') {
            pageHeader = <已隐藏>;
            url += "&fid=" + cfid;
        }
        if (module == 'zj') {
            pageHeader = <已隐藏>;
        }
        if (module == 'tl' || module == 'microTL') {
            pageHeader = <已隐藏>;
            if(courseApp == <已隐藏> && bbsUrlSwitch == "false" && module != 'microTL'){
            	url += "&openc=" + openc + "&hideHead=true";
            }else{
            	url += "&bbsid=" + bbsid;
            }
            if (bbsUrlSwitch == "true") {
                url += "&learnSilverStartTime=" + learnSilverStartTime + "&learnSilverEndTime=" + learnSilverEndTime ;
            }
            url = url + "&showAIEnc=" + showAIEnc + "&supportAI=" + showAiAssistantTea;

     		if(url.indexOf("&enc=") == -<已隐藏>){
        		url += "&enc=" + enc;
        	}

            if(module == 'microTL'){
        		url += "&knowledgeEnc=" + knowledgeEnc + "&chapterId="+chapterId;
        	}
        }
        if (module == 'zl') {
            pageHeader = <已隐藏>;
        }

        if (module == 'wk') {
            pageHeader = <已隐藏>8;
        }

        if (module == 'wk-preview') {
            pageHeader = <已隐藏><已隐藏>;
        }

        if (module == 'WK_TJ') {
            pageHeader = <已隐藏>9;
        }

        if (module == "LIBRARY_RE") {
            pageHeader = <已隐藏><已隐藏>;
        }

        if (module == "microTJZY") {
            pageHeader = <已隐藏><已隐藏>;
        }

        if (module == 'ctj') {
            pageHeader = 4;
        }
        if (module == 'zc') {
            pageHeader = 5;
            var examEnc = $("#examEnc").val();
            url += "&enc="+examEnc+"&openc="+openc+"&type=<已隐藏>已隐藏>";
        }

        if(module == 'zc-wk') {
            pageHeader = 5;
        }

        if (module == 'cj') {
            pageHeader = 6;
        }
        if (module == 'zy') {
            pageHeader = 8;
          	var  workEnc = $("#workEnc").val();
	    	url += "&enc="+workEnc;
        }

        if (module == 'ks') {
            pageHeader = 9;
            var examEnc = $("#examEnc").val();
            url += "&enc="+examEnc+"&openc="+openc;
        }
        
        if (module == 'expandread') {
            var from = courseid + "_" + clazzid + "_" + userId + "_" + oldenc;
        	url +=  "&fid=" + cookieFid + "&userId=" + userId + "&_from_=" + from;
            pageHeader = <已隐藏><已隐藏>;
        }
   
        if (module == 'zsd') {
            pageHeader = <已隐藏><已隐藏>;
        }
   
        if (module == 'zb') {
        	var openc = $("#openc").val();
            var moocDomainName = $("#moocDomainName").val();
          	url +=  "&openc=" + openc + "&moocDomainName=" + moocDomainName;
            pageHeader = <已隐藏><已隐藏>;
        }

        if (module == "ai_workbench") {
            pageHeader = <已隐藏><已隐藏>;
        }

        if (module == 'labreport') {
            var isMapCourse = $("#isMapCourse").val();
            var isRelation = <已隐藏>;
            if(isMapCourse == "true"){
                isRelation = <已隐藏>;
            }
            url +=  "&isRelation="+isRelation;
            pageHeader = <已隐藏><已隐藏>;
        }

        if (module == "sxsx") {
            pageHeader = <已隐藏>4;
        }
        if (module == "MyChapters") {
            pageHeader = <已隐藏>;
        }
        if (module == "AIexperiment") {
            pageHeader = <已隐藏>5;
        }

        // 检查是否需要重定向到中间页
        var needRedirect = $(this).attr("needRedirect") || <已隐藏>;


        var openType = $(this).attr("openType");
        
        if (openType == <已隐藏>) {
        	url +=  "&enc=" + oldenc
            window.open(url, "_blank");
            return;
        }
        openWindowUrl(pageHeader, url, module);


    });


    if($(".stuNavigationList").find("ul").find(".curNav").length == <已隐藏> && $(".stuNavigationList").find("li").length > <已隐藏>){
    	$(".stuNavigationList").find("li").eq(<已隐藏>).addClass("curNav");
    }
    
    $(".curNav").click();

    window.onpopstate = function (event) {
        var className = "";
        switch (event.state.pageHeader) {
            case <已隐藏> :
                className = 'hd';
                break;
            case <已隐藏> :
                className = 'zj';
                break;
            case <已隐藏> :
                className = 'tl';
                break;
            case <已隐藏> :
                className = 'zl';
                break;
            case 4 :
                className = 'ctj';
                break;
            case 5 :
                className = 'zc';
                break;
            case 6 :
                className = 'cj';
                break;
            case 8 :
                className = 'zy';
                break;
            case 9 :
                className = 'ks';
                break;
            default:
                className = 'hd';
        }
        isOnPopState = true;
        $('li[dataname="' + className + '"]').click();
    }

    stujudgenavifshowmark();

    var updateTipHead = $("#updateTipHead").val();
    // 创建新元素
    var $noiceDiv = $("<已隐藏>已隐藏>div>", {
        'class': "marktipBtn marRight<已隐藏>已隐藏><已隐藏>已隐藏> fl",
        'style': 'display:none',
        html: "<已隐藏>已隐藏>i><已隐藏>已隐藏>/i>"+updateTipHead+"<已隐藏>已隐藏>span>查看详情<已隐藏>已隐藏>/span>"
    });
    // 在第一个smarkcoursemark元素前插入
    $noiceDiv.insertBefore($('.smarkcoursemark').first());
    // 是否开启更新提示
    var openUpdateTip = $("#openUpdateTip").val();
    if(openUpdateTip === 'true'){
        $noiceDiv.show();
    }

    // 绑定元素 点击详情 展示弹窗
    $(".marktipBtn span").click(function (){
        $(".markPopup").show();
    })
    // 点击我知道了  隐藏弹窗以及通知
    $(".knowBtn").click(function (){
        $(".markPopup").hide();
    })

});

function openLibraryUrl(url, module){
    $.ajax({
        url : url,
        type : "get",
        dataType : "json",
        success : function(data){
            if(data.status){
                var openUrl = data.url;
                if(data.openType == <已隐藏>){
                    window.open(openUrl, '_blank', "noopener");
                }else {
                    openWindowUrl(<已隐藏><已隐藏>, openUrl, module);
                }
            }
        }
    });
}

function enternavcancelmark(courseid,clazzid,cpi,shownewmark,courseNavId){
    if( typeof courseid == "undefined" || typeof clazzid == "undefined" || typeof cpi == "undefined" ||
        typeof shownewmark == "undefined" ||typeof courseNavId == "undefined" ||
        courseNavId == <已隐藏> || shownewmark != <已隐藏> || courseid== <已隐藏> || clazzid ==<已隐藏>){
        return;
    }

    $.ajax({
        url : "/mooc<已隐藏>已隐藏>-ans/visit/enternavcancelmark",
        type : "get",
        data : {
            "cpi" : cpi,
            "courseNavId" : courseNavId,
            "ut" : "s",
            "clazzid" : clazzid,
            "courseid" : courseid
        },
        dataType : "json",
        success : function(data){
            if(data.status){
               $("#nav_"+courseNavId).find(".nvaNewMark").hide();
               $("#nav_"+courseNavId).attr("shownewmark",<已隐藏>);
            }
        }
    });

}

//判断导航是否展示标记
function stujudgenavifshowmark(){

    var courseNavIds = "";
    $(".stuNavigationList").find("li").each(function(e){
        var shownewmark = $(this).attr("shownewmark");
        if(typeof shownewmark == "undefined" || shownewmark == <已隐藏> ){
            return;
        }
        var courseNavId = $(this).attr("data");
        if(typeof courseNavId == "undefined" || courseNavId == <已隐藏> ){
            return;
        }
        if(courseNavIds == ""){
            courseNavIds = courseNavId;
        }else{
            courseNavIds = courseNavIds + "," + courseNavId;
        }
    })

    if(typeof courseNavIds == "undefined" || courseNavIds == ""){
        return;
    }

    var courseid = $("#courseid").val();
    var clazzid = $("#clazzid").val();
    var cpi = $("#cpi").val();

    $.ajax({
        url : "/mooc<已隐藏>已隐藏>-ans/visit/judgenavshowmark",
        type : "get",
        data : {
            "cpi" : cpi,
            "courseNavIds" : courseNavIds,
            "ut" : "s",
            "clazzid" : clazzid,
            "courseid" : courseid
        },
        dataType : "json",
        success : function(data){
            if(data.status){
                var showDataArray = data.data;
                for(var p in showDataArray){
                    $("#nav_"+showDataArray[p]).find(".nvaNewMark").show();
                }
            }
        }
    });
}

function showCourseNote() {
    var loadCourseNotice = $("#loadCourseNotice").val();
    if(loadCourseNotice == <已隐藏>){
        getCourseNotices(<已隐藏>);
    }
}

function iframeAutoResize(doc) {
    var ifm = document.getElementById("frame_content");
    var subWeb = "";
    try {
        subWeb = document.frames ? document.frames["frame_content"].document : ifm.contentDocument;
    } catch (err) {
        return false;
    }
    if (ifm != null && subWeb != null) {
        $("#frame_content").height(subWeb.body.clientHeight + <已隐藏><已隐藏><已隐藏> + "px");
    }
}


function secIframeAutoResize() {
    iframeAutoResize(document.getElementById("frame_content"));
}

//window.setInterval("secIframeAutoResize()", <已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>);


/**
 * tagcourseid 课程id占位符
 * tagclazzid 班级id占位符
 * tagcpi cip占位符
 * tagfid fid占位符
 * tagenc enc占位符
 * tagopenc openc占位符
 * tagut ut占位符
 * **/
var mooc<已隐藏>Domain = ServerHost.mooc<已隐藏>Domain;
var moduleMap = new Map();

moduleMap.set("old", mooc<已隐藏>Domain + "/mycourse/transfer?moocId=tagcourseid&ut=s&clazzid=tagclazzid&refer=");
moduleMap.set("hd",mooc<已隐藏>Domain + "/mycourse/studentcourse?courseId=tagcourseid&clazzid=tagclazzid&cpi=tagcpi&openc=tagopenc&enc=tagenc&fromMiddle=<已隐藏>已隐藏>");
moduleMap.set("zj", mooc<已隐藏>Domain + "/mycourse/studentcourse?courseId=tagcourseid&clazzid=tagclazzid&cpi=tagcpi&openc=tagopenc&enc=tagenc&fromMiddle=<已隐藏>已隐藏>");
moduleMap.set("tl", mooc<已隐藏>Domain + "/bbscircle/grouptopic?courseId=tagcourseid&clazzid=tagclazzid&ut=s&enc=tagenc&cpi=tagcpi&openc=tagopenc");
moduleMap.set("zl", mooc<已隐藏>Domain + "/coursedata?courseId=tagcourseid&classId=tagclazzid&type=<已隐藏>已隐藏>&ut=s&cpi=tagcpi&openc=tagopenc&enc=tagenc");

moduleMap.set("ks", mooc<已隐藏>Domain + "/exam/test?courseId=tagcourseid&classId=tagclazzid&ut=s&cpi=tagcpi&openc=tagopenc&enc=tagenc");
moduleMap.set("zy", mooc<已隐藏>Domain + "/work/getAllWork?courseId=tagcourseid&classId=tagclazzid&isdisplaytable=<已隐藏>已隐藏>&ut=s&cpi=tagcpi&openc=tagopenc&enc=tagenc");
moduleMap.set("zc", mooc<已隐藏>Domain + "/mycourse/studentcourse?courseId=tagcourseid&clazzid=tagclazzid&cpi=tagcpi&openc=tagopenc&&enc=tagenc&fromMiddle=<已隐藏>已隐藏>");

moduleMap.set("ctj", mooc<已隐藏>Domain + "/mycourse/studentcourse?courseId=tagcourseid&clazzid=tagclazzid&cpi=tagcpi&openc=tagopenc&&enc=tagenc&fromMiddle=<已隐藏>已隐藏>");
moduleMap.set("cj", mooc<已隐藏>Domain + "/moocAnalysis/statistics-std?courseId=tagcourseid&classId=tagclazzid&ut=s&cpi=tagcpi&openc=tagopenc&&enc=tagenc");
moduleMap.set("dy", mooc<已隐藏>Domain + "/exam/test?classId=tagclazzid&courseId=tagcourseid&ut=s&enc=tagenc&cpi=tagcpi&openc=tagopenc");

moduleMap.set("expandread",mooc<已隐藏>Domain + "/mycourse/studentcourse?courseId=tagcourseid&clazzid=tagclazzid&cpi=tagcpi&openc=tagopenc&&enc=tagenc&fromMiddle=<已隐藏>已隐藏>");
moduleMap.set("homepage",mooc<已隐藏>Domain + "/mycourse/studentcourse?courseId=tagcourseid&clazzid=tagclazzid&cpi=tagcpi&openc=tagopenc&&enc=tagenc&fromMiddle=<已隐藏>已隐藏>");
function backToOld() {
    var title = $(".curNav").find("a").attr("title");
    var curNav = $(".curNav");

    if (!curNav) {
        return;
    }

    var module = curNav.attr("dataname");

    if (!module) {
        return;
    }


    var courseid = $("#courseid").val();
    var clazzid = $("#clazzid").val();
    var cpi = $("#cpi").val();
    var fid = $("#fid").val();
    var enc = $("#oldenc").val();
    var openc = $("#openc").val();
    var heardUt = $("#heardUt").val();
    var moduleUrl = moduleMap.get(module);
    
    if(moduleUrl == "" || typeof(moduleUrl) == "undefined"){
    	moduleUrl = moduleMap.get("homepage");
    }

    if(moduleUrl == "" || typeof(moduleUrl) == "undefined"){
        return;
    }

    moduleUrl = moduleUrl.replace("tagcourseid", courseid)
        .replace("tagclazzid", clazzid)
        .replace("tagcpi", cpi)
        .replace("tagfid", fid)
        .replace("tagenc", enc)
        .replace("tagopenc", openc);

    moduleUrl = moduleMap.get("old").replace("tagcourseid", courseid).replace("tagclazzid", clazzid) + encodeURIComponent(moduleUrl);

    window.location.href = moduleUrl;
}


function toCourseEvaluate(){
    var courseEvaluateUrl = $("#courseEvaluateUrl").val();
	window.open(courseEvaluateUrl);
}

$(".coursenoticepop").on("click",".closecoursepop",function(){
	$(".maskDiv").hide();  
})

$("#showCommitmentId").on("click",".commitSure",function(){
    if($(".agreeButton").is(':checked')) {
        $(".agreeStart").show();
        $(".agreeStartDisable").hide();
    }else {
        $(".agreeStart").hide();
        $(".agreeStartDisable").show();
    }
})

$(".coursenoticepop").on("click",".readclosecoursepop",function(){
    updatePersonStatus();
})

function updatePersonStatus() {
    var courseid = $("#courseid").val();
    var clazzid = $("#clazzid").val();
    var personid = $("#cpi").val();

    $.ajax({
        type : 'get',
        url : "/mooc<已隐藏>已隐藏>-ans/mycourse/update-person-status",
        data : {
            'courseid':courseid,
            'clazzid':clazzid,
            'personid':personid
        },
        dataType : "json",
            success : function(data) {
            if(data && data.status){
                $(".maskDiv").hide();
                $("#loadCourseNotice").val(<已隐藏>);
            }else{
                alert("更新失败");
            }
        },
        error : function() {
            alert("更新失败");
        }
    });
}


function showCommitmentIdFun() {
    if(!$(".agreeButton").is(':checked')) {
        alert("请勾选我已阅读, 开始学习");
        return;
    }
    var courseid = $("#courseid").val();
    var clazzid = $("#clazzid").val();
    var personid = $("#cpi").val();

    $.ajax({
        type : 'get',
        url : "/mooc<已隐藏>已隐藏>-ans/mycourse/update-person-status",
        data : {
            'courseid':courseid,
            'clazzid':clazzid,
            'personid':personid,
            "type": <已隐藏>
        },
        dataType : "json",
        success : function(data) {
            if(data && data.status){
                $("#showCommitmentId").hide();
                $("#notAgreeCommitment").val("false");
                showCourseNote();
            }else{
                alert("更新失败");
            }
        },
        error : function() {
            alert("更新失败");
        }
    })
}

function getCourseNotices(type){
	var courseid = $("#courseid").val();
	var clazzid = $("#clazzid").val();
	var cpi = $("#cpi").val();
	
	$.ajax({
		type : "get",
		url : "/mooc<已隐藏>已隐藏>-ans/mycourse/coursenotices",
		data : {
			courseId : courseid,
			clazzId : clazzid,
			cpi : cpi
		},
		dataType : "html",
		success : function(data){
			if (!$.trim(data)) {
				$(".coursenoticepop").empty().hide();
				$("#loadCourseNotice").val(<已隐藏>);
				return;
			}
			$(".coursenoticepop").empty();
			$(".coursenoticepop").html(data);
	    	$(".maskDiv").hide();  
	    	if(type == <已隐藏>){
	    		$(".closecoursepop").hide();
	    		$(".bottom-div").show();
	    	}else{
	    		$(".bottom-div").hide();
	    		$(".closecoursepop").show();
	    	}
	    	$(".coursenoticepop").show(); 
	    	$(".course-details").niceScroll({
	            cursorborder: "",
	            cursorwidth: 8,
	            cursorcolor: "#CAD5E6",
	            boxzoom: false,
	            autohidemode: false,
	            railpadding: {top: <已隐藏>, right: <已隐藏>, left: <已隐藏>, bottom: <已隐藏>}
	        });
			
		}
		
	})
	
}

function outPreviewCourse(){

    var courseid = $("#courseid").val();
    var clazzid = $("#clazzid").val();
    var cpi = $("#cpi").val();

    $.ajax({
        type : "get",
        url : "/mooc<已隐藏>已隐藏>-ans/mycourse/outpreviewcourse",
        data : {
            courseid : courseid,
            clazzid : clazzid,
            cpi : cpi
        },
        dataType : "json",
        success : function(data){
            if(data.status){
                window.close();
            }else{
                $.toast({
                    content : data.msg,
                    type : "notice",
                    top : "<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>px"
                })
            }

        }

    })

}

function openClassroomRecording(url, courseid) {
    url += "&kcbh=" + encodeURIComponent(courseid);
    window.open(url, "_blank");
}

function isAccessibleCustomFidClickNav(thisDiv) {
    var isAccessibleCustomFid = $("#isAccessibleCustomFid").val();
    if (isAccessibleCustomFid && isAccessibleCustomFid != "<已隐藏>已隐藏>") {
        // 非无障碍定制单位不走这个事件
        return;
    }
    var url = $(thisDiv).find("a").attr("data-url");
    var courseid = $("#courseid").val();
    var clazzid = $("#clazzid").val();
    var cfid = $("#cfid").val();
    var cpi = $("#cpi").val();
    var bbsid = $("#bbsid").val();
    var oldenc = $("#oldenc").val();
    var enc = $("#enc").val();
    var userId = $("#userId").val();
    var cookieFid = $("#fid").val();
    var courseApp = $("#courseApp").val();
    var openc = $("#openc").val();
    var t = $("#t").val();

    if (!url) {
        return;
    }

    if ($(thisDiv).attr("dataname") === "classroomRecording") {
        openClassroomRecording(url, courseid);
        return;
    }

    if (url == "-") {
        return;
    }

    var module = $(thisDiv).attr("dataname");
    updateCourseRobotVisibility(module);

    if (url.indexOf("?") == -<已隐藏>) {
        url += "?"
    } else {
        url += "&"
    }

    if(module == "zy" || module == "zb_jm"){
        url += "courseId=" + courseid + "&classId=" + clazzid + "&cpi=" + cpi + "&ut=s";
    }else if(module == "bjexpand"){
        url += "courseId=" + courseid + "&classId=" + clazzid + "&cpi=" + cpi + "&ut=s";
        url += "&userId=" + userId + "&enc<已隐藏>已隐藏>=" + $("#enc<已隐藏>已隐藏>").val();
    }else if(module == "tl" && courseApp == <已隐藏>){
        url +=  "courseId="+courseid+"&clazzid="+clazzid+"&ut=s&enc="+oldenc+"&cpi="+cpi;
    }else{
        url += "courseid=" + courseid + "&clazzid=" + clazzid + "&cpi=" + cpi + "&ut=s&t="+t;
        url += "&userId=" + userId + "&enc<已隐藏>已隐藏>=" + $("#enc<已隐藏>已隐藏>").val();
    }

    if (module == 'downzs') {
        window.open(url, "_blank");
        return;
    }


    var pageHeader = <已隐藏>;
    if (module == 'hd') {
        pageHeader = <已隐藏>;
        url += "&fid=" + cfid;
    }
    if (module == 'zj') {
        pageHeader = <已隐藏>;
    }
    if (module == 'tl' || module == 'microTL') {
        pageHeader = <已隐藏>;
        if(courseApp == <已隐藏> && module != 'microTL'){
            url += "&openc=" + openc + "&hideHead=true";
        }else{
            url += "&bbsid=" + bbsid;
        }

        if(url.indexOf("&enc=") == -<已隐藏>){
            url += "&enc=" + enc;
        }

    }
    if (module == 'zl') {
        pageHeader = <已隐藏>;
    }
    if (module == 'ctj') {
        pageHeader = 4;
    }
    if (module == 'zc') {
        pageHeader = 5;
        var examEnc = $("#examEnc").val();
        url += "&enc="+examEnc+"&openc="+openc+"&type=<已隐藏>已隐藏>";
    }
    if (module == 'cj') {
        pageHeader = 6;
    }
    if (module == 'zy') {
        pageHeader = 8;
        var  workEnc = $("#workEnc").val();
        url += "&enc="+workEnc;
    }

    if (module == 'ks') {
        pageHeader = 9;
        var examEnc = $("#examEnc").val();
        url += "&enc="+examEnc+"&openc="+openc;
    }

    if (module == 'expandread') {
        var from = courseid + "_" + clazzid + "_" + userId + "_" + oldenc;
        url +=  "&fid=" + cookieFid + "&userId=" + userId + "&_from_=" + from;
        pageHeader = <已隐藏><已隐藏>;
    }

    if (module == 'zsd') {
        pageHeader = <已隐藏><已隐藏>;
    }

    if (module == 'zb') {
        var openc = $("#openc").val();
        var moocDomainName = $("#moocDomainName").val();
        url +=  "&openc=" + openc + "&moocDomainName=" + moocDomainName;
        pageHeader = <已隐藏><已隐藏>;
    }


    var openType = $(thisDiv).attr("openType");

    if (openType == <已隐藏>) {
        url +=  "&enc=" + oldenc
        window.open(url, "_blank");
        return;
    }

    var browserURL = document.URL;
    if (browserURL.indexOf("&pageHeader=") != -<已隐藏>) {
        browserURL = browserURL.replace(/(?![?&])(pageHeader)=(<已隐藏>|[<已隐藏>-9][<已隐藏>-9]*|-[<已隐藏>-9][<已隐藏>-9]*)/gi, "pageHeader=" + pageHeader);
    } else {
        browserURL += "&pageHeader=" + pageHeader;
    }
    if (!isOnPopState) {
        history.pushState({pageHeader: pageHeader}, null, browserURL);
    }
    ContentLoader.createContentFrame('frame_content', url, <已隐藏>,module);

    try {
        tabCheckNextNav();
        $('iframe').iFrameResize([{log : true}]);
    } catch (e) {

    }
    var hideHead =$("hideGHead").val();
    if (module=="hd"&&hideHead=="<已隐藏>已隐藏>"){
      $('#frame_content-hd').css('inset', "<已隐藏>已隐藏>px <已隐藏>已隐藏>px <已隐藏>已隐藏>px <已隐藏>已隐藏>8<已隐藏>已隐藏>px");
    }
}

// 无障碍判断下一个可聚焦左侧菜单栏处理
function tabCheckNextNav() {
    try {
        setTimeout(function () {
            var iframeLast = $('iframe:last');
            // 监听 iframe 内部页面的按键消息
            iframeLast.contents().keydown(function(event) {
                // 处理按键事件
                // console.log('按下了键盘按键：', event.keyCode);
                if ($(event.target).attr('data-read') === '已阅读完' && event.keyCode == 9 && !event.shiftKey) {
                    if ($("#boxscrollleft .stuNavigationList ul li.curNav").index() <已隐藏> $("#boxscrollleft .stuNavigationList ul li").length - <已隐藏>){
                        $("#boxscrollleft .stuNavigationList ul li.curNav a").focus();
                    }
                    if ($("#boxscrollleft .stuNavigationList ul li.curNav").attr('dataname') === 'cj'){
                        $("#boxscrollleft").focus();
                    }
                } else if ($(event.target).attr('data-read') === 'tabNextNav' && event.keyCode == 9 && !event.shiftKey) {
                    tabCheckNextNav();
                }
            });
        }, <已隐藏><已隐藏><已隐藏><已隐藏>);
    } catch (e) {

    }
}

function copyPortalUrl() {
    var portalUrl = $("#tpsubmit").attr("action");
    if (!portalUrl) {
        return;
    }
    // 站内相对路径(镜像/灰度环境无域名)时补全当前域名,避免复制出来的链接缺少域名
    if (portalUrl.charAt(<已隐藏>) === '/' && portalUrl.charAt(<已隐藏>) !== '/') {
        portalUrl = window.location.origin + portalUrl;
    }
    try {
        var copyInput = document.createElement('input');
        document.body.appendChild(copyInput);
        copyInput.setAttribute('value', portalUrl);
        copyInput.select();
        document.execCommand("Copy");
        copyInput.remove();
        $.toast({type: 'success', content: I<已隐藏>8N_Config.successTip});
    } catch (err) {
        console.error('复制失败', err);
    }
}
