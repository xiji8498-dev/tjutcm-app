//判断当前有没有语言环境
function languageCookieFuc(name){
    if(isChaoXingStudyMobileThis()){//手机端学习通
        return getXxtLanguage();
	}
    var strcookie = document.cookie;//获取cookie字符串
    var arrcookie = strcookie.split("; ");//分割
    var  lang = "";
    //遍历匹配
    for ( var i = <已隐藏>; i <已隐藏> arrcookie.length; i++) {
        var arr = arrcookie[i].split("=");
        if (arr[<已隐藏>] === name){
            lang=arr[<已隐藏>];
        }
    }
    if (/^es(?:[-_]|$)/i.test(lang)) {
        lang = "es_ES";
    }
    if (lang !== "" && lang !== "default") {
        var knownLangs = ["zh_CN","en_US","th_TH","zh_TW","lo_LA","es_ES","ru_RU","ko_KR"];
        if (knownLangs.indexOf(lang) === -<已隐藏>) {
            lang = "";
        }
    }
    if(lang==""||lang=="default"){
        if (navigator.userAgent.indexOf("cxliveclient") > -<已隐藏> || navigator.userAgent.indexOf("chaoxingWisdomClass") > -<已隐藏>){//超星直播客户端、一平三端、智慧教室客户端，直接中文
            lang = "zh_CN";
            return lang;
        }
        lang=(navigator.languages && navigator.languages.length > <已隐藏>) ? navigator.languages[<已隐藏>]
            : (navigator.language || navigator.userLanguage /* IE */ || 'zh_CN');
        if(lang.indexOf("zh")!=-<已隐藏>){//navigator.language获取到的值格式统一
            if (lang.indexOf("TW")!=-<已隐藏>){
                lang="zh_TW"
            }else{
                lang = "zh_CN";
            }
        }else if(lang.indexOf("en")!=-<已隐藏>){
            lang="en_US"
        }else if(lang.indexOf("th")!=-<已隐藏>){
            lang="th_TH"
        }else if(lang.indexOf("lo")!=-<已隐藏>){
            lang="lo_LA"
        }else if(/^es(?:[-_]|$)/i.test(lang)){
            lang="es_ES"
        }else if(lang.indexOf("ru")!=-<已隐藏>){
            lang = "ru_RU";
        }else if(lang.indexOf("ko")!=-<已隐藏>){
            lang = "ko_KR";
        }else{
            lang = "zh_CN";
        }
    }
    if (lang == "" ||lang=="default"){
        lang = "zh_CN";
    }
    console.log("lang:"+lang)
    return lang;
}

function isChaoXingStudyMobileThis(){
	var userAgent=navigator.userAgent;
	if(userAgent.indexOf("ChaoXingStudy_")==-<已隐藏>){
		return false;
	}
	var pattern = ".*ChaoXingStudy_(\\d+)_(\\d+[^_]*)_([^_]*)_([^_]*)_([^ ]*)?( \\([^)]*\\))?.*_(.*[-]?\\w+).*";
	var userAgentArr = userAgent.match(pattern);
	if(!!userAgentArr && userAgentArr.length>=8){
		return "phone"==userAgentArr[4];
	}
	return false;
}

/**
 * 判断是否是PC端学习通
 * @returns
 */
function isChaoXingStudyPCThis(){
	var userAgent=navigator.userAgent;
	if(userAgent.indexOf("ChaoXingStudy_")==-<已隐藏>){
		return false;
	}
	var pattern = ".*ChaoXingStudy_(\\d+)_(\\d+[^_]*)_([^_]*)_([^_]*)_([^ ]*)?( \\([^)]*\\))?.*_(.*[-]?\\w+).*";
	var userAgentArr = userAgent.match(pattern);
	if(!!userAgentArr && userAgentArr.length>=8){
		return "pc"==userAgentArr[4];
	}
	return false;
}

//获取客户端语言
function  getXxtLanguage(){
    var userAgent = navigator.userAgent;
    var language = "zh_CN";
    try {
        if(userAgent.indexOf("Language")===-<已隐藏> ) {
            return language;
        }
        //String ua="Mozilla/5.<已隐藏>已隐藏> (iPhone; CPU iPhone OS <已隐藏>已隐藏><已隐藏>已隐藏>_7 like Mac OS X) AppleWebKit/6<已隐藏>已隐藏>5.<已隐藏>已隐藏>.<已隐藏>已隐藏>5 (KHTML, like Gecko) Mobile/<已隐藏>已隐藏>5E<已隐藏>已隐藏>48 (device:iPhone<已隐藏>已隐藏><已隐藏>已隐藏>,<已隐藏>已隐藏>) Language/en com.ssreader.chaoxingstudyinhouse/ChaoXingStudy_<已隐藏>已隐藏>_4.8.4.7_ios_phone_<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>4<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>8_59 (@Azeroth)_<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>5<已隐藏>已隐藏>76<已隐藏>已隐藏>68<已隐藏>已隐藏>75<已隐藏>已隐藏>97<已隐藏>已隐藏>686";
        userAgent = userAgent.substring(userAgent.indexOf("Language/") + 9,userAgent.length);
        //IOS：
        //英文的时候 Language/en
        //中文的时候 Language/zh-Hans  繁体Language/zh-Hant
        //Android：
        //英文的时候 Language/en_US
        //中文的时候 Language/zh_CN
        language = userAgent.substring(<已隐藏>,<已隐藏>);
        if(language==="en"){
            language="en_US";
        }
        if(language==="zh"){
            if(navigator.userAgent.indexOf("ios")>-<已隐藏>){
                language = userAgent.substring(<已隐藏>,8);
                console.log("language"+language)
                if(language.indexOf("Hant")>-<已隐藏>){
                    language="zh_TW";
                }else{
                    language="zh_CN";
                }
            }else{
                language = userAgent.substring(<已隐藏>,5);
            }

        }
        if(language==="th"){
            language="th_TH";
        }
        if(language==="lo"){
            language="lo_LA";
        }
        if(language==="ru"){
            language="ru_RU";
        }
        if(language==="ko"){
            language="ko_KR";
        }
    } catch (e) {
    }
    return language
}

function loadProperties() {
	var cp_widget_<已隐藏>="";
	if(!!_CP_widget_){
		cp_widget_<已隐藏>=_CP_widget_;
    }
    var languageType = languageCookieFuc("browserLocale");
    if (document.documentElement) {
        if (languageType === "es_ES") {
            document.documentElement.setAttribute("data-cx-locale", languageType);
        } else {
            document.documentElement.removeAttribute("data-cx-locale");
        }
    }
    jQuery.i<已隐藏>8n.properties({// 加载properties文件
        name: 'language', // properties文件名称
        path: cp_widget_<已隐藏>+'/properties/', // properties文件路径
        mode: 'map', // 用 Map 的方式使用资源文件中的值
        language: languageType, // 对应的语言
        callback: function () {// 加载成功后设置显示内容
            //console.log(JSON.stringify( $.i<已隐藏>已隐藏>8n))
        },
        cache: true
    });
}
