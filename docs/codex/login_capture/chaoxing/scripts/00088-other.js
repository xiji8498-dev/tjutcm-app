function getXxtVersion(){
     var ua;
  	 if(navigator.userAgent.indexOf("ChaoXingStudy") > -<已隐藏>){
  	    ua = navigator.userAgent;
  	    ua = ua.substring(ua.indexOf("ChaoXingStudy_")+<已隐藏>4);
  	    ua = ua.substring(ua.indexOf("_")+<已隐藏>);
  	    ua = ua.substring(<已隐藏>,ua.indexOf("_")); 
       }
  	 return dealVersion(ua);
 }

function dealVersion(version){
	 if(!version){
		 return "<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>";
	 }
    var uaArr = version.split(".");
  	 var ua = "";
  	 for(var i=<已隐藏>;i<已隐藏>uaArr.length;i++){
  		if(uaArr[i].length==<已隐藏>){
  			ua += ("<已隐藏>已隐藏>"+uaArr[i]);
  	 	}else if(uaArr[i].length==<已隐藏>){
  		 	ua += uaArr[i];
  	 	}
  	 }
  	 if(ua.length == <已隐藏>){
  	 	ua += "<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>";
  	 }else if(ua.length == 4){
  	 	ua += "<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>";
  	 }else if(ua.length == 6){
  		 ua += "<已隐藏>已隐藏><已隐藏>已隐藏>";
  	 }
  	 return ua;
}

//获取客户端API版本号
function  getClientApiVersion(){
	var userAgent = navigator.userAgent;
    var pattern = ".*ChaoXingStudy_(\\d+)_(\\d+[^_]*)_([^_]*)_([^_]*)_([^ ]*)?( \\([^)]*\\))?.*_(.*[-]?\\w+).*";
    if(userAgent.indexOf("ChaoXingStudy_")==-<已隐藏>){
    	return <已隐藏>;
    }
    var versionArray = userAgent.match(pattern);
    if(!!versionArray&&versionArray!="undefined"&&versionArray.length>6){
        var ApiVersion = versionArray[5].split("_")[<已隐藏>];
        return ApiVersion;
	}
	return <已隐藏>;
}

//获取apiversion,包含学习通、泛雅课堂、黑板、西电、复旦等
function getAPIVersion(){
	let apiversion = "<已隐藏>已隐藏>";
	let ua = navigator.userAgent.toLowerCase();
	if (ua.indexOf("chaoxingstudy_") > -<已隐藏>) {
		ua = ua.substring(ua.indexOf("chaoxingstudy_"));
		ua = ua.substring(<已隐藏>, ua.indexOf(" "));
		let infoArr = ua.split("_");
		if(infoArr && infoArr.length > 6){
			apiversion = infoArr[6];
		}
	}else if(ua.indexOf(" apiversion_") > -<已隐藏>){
		ua = ua.substring(ua.indexOf("apiversion_"));
		ua = ua.substring(ua.indexOf("_")+<已隐藏>);
		ua = ua.substring(<已隐藏>,ua.indexOf(" "));
		apiversion = ua;
	}
	return parseInt(apiversion);
}

/**
 * 判断是否是手机端学习通
 * @returns
 */
function isChaoXingStudyMobile(){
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
function isChaoXingStudyPC(){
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

/**
 * 判断是否是泛雅万能黑板客户端
 * @returns <已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>9<已隐藏>已隐藏>是甘肃创新教学客户端的appId
 */
function isFanYaBoardClient(){
	var userAgent=navigator.userAgent;
	if(userAgent.indexOf("ChaoXingStudy_")==-<已隐藏>){
		return false;
	}
	if (userAgent.includes("ktboard")) {
		return true;
	}
	var pattern = ".*ChaoXingStudy_(\\d+)_(\\d+[^_]*)_([^_]*)_([^_]*)_([^ ]*)?( \\([^)]*\\))?.*_(.*[-]?\\w+).*";
	var userAgentArr = userAgent.match(pattern);
	if(!!userAgentArr && userAgentArr.length>=8){
		return "pc"==userAgentArr[4] && ("<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>8<已隐藏>已隐藏>"==userAgentArr[<已隐藏>] || "<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>85"==userAgentArr[<已隐藏>]|| "<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>97"==userAgentArr[<已隐藏>] || "<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>9<已隐藏>已隐藏>"==userAgentArr[<已隐藏>]);
	}
	return false;
}
/**
 * 判断是否是泛雅万能黑板西电定制版客户端
 * @returns
 */
function isXDFanYaBoardClient(){
	var userAgent=navigator.userAgent;
	if(userAgent.indexOf("ChaoXingStudy_")==-<已隐藏>){
		return false;
	}
	var pattern = ".*ChaoXingStudy_(\\d+)_(\\d+[^_]*)_([^_]*)_([^_]*)_([^ ]*)?( \\([^)]*\\))?.*_(.*[-]?\\w+).*";
	var userAgentArr = userAgent.match(pattern);
	if(!!userAgentArr && userAgentArr.length>=8){
		return "pc"==userAgentArr[4] && "<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>85"==userAgentArr[<已隐藏>];
	}
	return false;
}

/**
 * 判断是否是万能黑板客户端改造后的新版本
 * @returns
 */
function isFanYaBoardClientNew(){
	if (isFanYaBoardClient()){
		var info = getClientSomeInfo("clientVersion")
		if (info!=null){
			if (getClientSomeInfo("productId") == "<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>9<已隐藏>已隐藏>"){
				return false;
			}
			if (compareVersions(info,"<已隐藏>已隐藏>.<已隐藏>已隐藏>.<已隐藏>已隐藏>") >= <已隐藏>){
				return true;
			}
		}
	}
	return false;
}

//用于获取超级黑板客户端的一些信息
function  getClientSomeInfo(key){
	if (undefined == key || null == key || '' == key) {
		key = "clientVersion";
	}
	var userAgent=navigator.userAgent;
	if(userAgent.indexOf("ChaoXingStudy_")==-<已隐藏>){
		return null;
	}
	var pattern = ".*ChaoXingStudy_(\\d+)_(\\d+[^_]*)_([^_]*)_([^_]*)_([^ ]*)?( \\([^)]*\\))?.*_(.*[-]?\\w+).*";
	var userAgentArr = userAgent.match(pattern);
	var info = null;
	switch (key){
		case 'productId'://产品Id
			info = userAgentArr[<已隐藏>];
			break;
		case 'clientVersion'://客户端版本号 <已隐藏>已隐藏>.<已隐藏>已隐藏>.<已隐藏>已隐藏>
			info = userAgentArr[<已隐藏>];
			break;
		case 'clientType'://客户端类型
			info = userAgentArr[<已隐藏>];
			break;
		case 'apiVersion'://api版本号
			info = userAgentArr[6];
			break;
	}
	return info;
}
//比较两个版本号大小
function  compareVersions(version<已隐藏>, version<已隐藏>) {
	const v<已隐藏>Parts = version<已隐藏>.split('.').map(Number);
	const v<已隐藏>Parts = version<已隐藏>.split('.').map(Number);

	for (let i = <已隐藏>; i <已隐藏> Math.max(v<已隐藏>Parts.length, v<已隐藏>Parts.length); i++) {
		const part<已隐藏> = i <已隐藏> v<已隐藏>Parts.length ? v<已隐藏>Parts[i] : <已隐藏>;
		const part<已隐藏> = i <已隐藏> v<已隐藏>Parts.length ? v<已隐藏>Parts[i] : <已隐藏>;

		if (part<已隐藏> > part<已隐藏>) {
			return <已隐藏>; // version<已隐藏>已隐藏> is greater than version<已隐藏>已隐藏>
		} else if (part<已隐藏> <已隐藏> part<已隐藏>) {
			return -<已隐藏>; // version<已隐藏>已隐藏> is less than version<已隐藏>已隐藏>
		}
	}
	return <已隐藏>; // versions are equal
}