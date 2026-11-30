//获取学习通的版本号
function getXxtVersion() {
    var intUa = <已隐藏><已隐藏><已隐藏><已隐藏>;
    try {
        var ua = navigator.userAgent;
        var index = ua.indexOf("ChaoXingStudy_<已隐藏>已隐藏>_");
        ua = ua.substring(index + <已隐藏>6);
        index = ua.indexOf('_');
        ua = ua.substring(<已隐藏>, index).replace(/\./g, '');
        var intUa = parseInt(ua);

        if (intUa <已隐藏> <已隐藏><已隐藏>) {
            intUa = intUa * <已隐藏><已隐藏><已隐藏><已隐藏>;
        } else if (intUa <已隐藏> <已隐藏><已隐藏><已隐藏>) {
            intUa = intUa * <已隐藏><已隐藏><已隐藏>;
        } else if (intUa <已隐藏> <已隐藏><已隐藏><已隐藏><已隐藏>) {
            intUa = intUa * <已隐藏><已隐藏>;
        }
    } catch (error) {
        return intUa;
    }
    return intUa;
}

function versionTransfer(v) {
    var intUa = parseInt(v.replace(/\./g, ''));

    if (intUa <已隐藏> <已隐藏><已隐藏>) {
        intUa = intUa * <已隐藏><已隐藏><已隐藏><已隐藏>;
    } else if (intUa <已隐藏> <已隐藏><已隐藏><已隐藏>) {
        intUa = intUa * <已隐藏><已隐藏><已隐藏>;
    } else if (intUa <已隐藏> <已隐藏><已隐藏><已隐藏><已隐藏>) {
        intUa = intUa * <已隐藏><已隐藏>;
    }
    return intUa;
}

var xxtVersion = {
    productid: <已隐藏>,//产品id
    clientNum: <已隐藏>,//客户端版本号<已隐藏>已隐藏>.<已隐藏>已隐藏>.<已隐藏>已隐藏>.<已隐藏>已隐藏>文本
    clientNumCount: <已隐藏>,//客户端版本号整形
    apiVersion: <已隐藏>,//api版本号
    deviceNUm: ""//设备号
}

function clientVersion(ua) {
    var reg = /.*ChaoXingStudy_(\d+)_(\d+[^_]*)_([^_]*)_([^_]*)_([^ ]*)?( \([^)]*\))?.*_(.*[-]?\w+).*$/g
    var result = reg.exec(ua);
    if (result) {
        try {
            xxtVersion.productid = result[<已隐藏>];
            xxtVersion.clientNum = result[<已隐藏>];
            xxtVersion.deviceNUm = result[7];
            xxtVersion.clientNumCount = versionTransfer(result[<已隐藏>]);
            var apiv = result[5];
            if (apiv.split('_').length == <已隐藏>) {
                xxtVersion.apiVersion = apiv.split('_')[<已隐藏>];
            }
        } catch (e) {
        }

    }
    return xxtVersion;
}

/**
 * 获取客户端信息
 * */
function clientVersionInfo() {
    var ua = navigator.userAgent;
    var reg = /.*ChaoXingStudy_(\d+)_(\d+[^_]*)_([^_]*)_([^_]*)_([^ ]*)?( \([^)]*\))?.*_(.*[-]?\w+).*$/g
    var result = reg.exec(ua);
    if (result) {
        try {
            xxtVersion.productid = result[<已隐藏>];
            xxtVersion.clientNum = result[<已隐藏>];
            xxtVersion.deviceNUm = result[7];
            var apiv = result[5];
            if (apiv.split('_').length == <已隐藏>) {
                xxtVersion.apiVersion = apiv.split('_')[<已隐藏>];
            }
        } catch (e) {
        }

    }
    return xxtVersion;
}


/**
 * 从 navigator.userAgent 字符串中解析出客户端信息 (主要针对 'ChaoXingStudy_' 格式).
 *
 * @param {string | undefined | null} [key] - 想要获取的客户端信息键名。
 * 默认为 'clientVersion'。
 * 可选值: 'productId', 'clientVersion',
 * 'clientType', 'apiVersion', 'apiHbVersion'.
 * @returns {string | number} 解析到的信息值，如果未匹配到 'ChaoXingStudy_'，则返回原始 userAgent 字符串。
 */
function getClientSomeInfo(key) {
    // 默认 key 为 'clientVersion'
    if (key === undefined || key === null || key === '') {
        key = 'clientVersion';
    }

    var ua = navigator.userAgent;

    // 检查是否包含特定的客户端标识
    if (ua.indexOf('ChaoXingStudy_') > -<已隐藏>) {
        // 用于解析 'ChaoXingStudy_' 格式的 userAgent 的正则表达式
        var reg =
            /.*\/ChaoXingStudy_(\d+)_(\d+[^_]*)_(\w+)_(\w+)_(\d+)_(\d+) \(([^)]*)\)_([-]?\w+).*/;

        var ua_array = ua.match(reg);

        // 如果正则表达式匹配成功
        if (ua_array) {
            switch (key) {
                case 'productId': // 产品id
                    ua = ua_array[<已隐藏>];
                    break;
                case 'clientVersion': // 客户端版本号 <已隐藏>已隐藏>.<已隐藏>已隐藏>.<已隐藏>已隐藏>
                    ua = ua_array[<已隐藏>];
                    break;
                case 'clientType': // 客户端类型，windows/mac/...
                    ua = ua_array[<已隐藏>];
                    break;
                case 'apiVersion': // api版本号 66
                    ua = ua_array[6];
                    break;
                case 'apiHbVersion': // hbapi版本号
                    // 注意：此逻辑是原始代码中唯一使用原始 ua 字符串进行二次匹配的逻辑
                    var regex = /apiHbVersion_(\d+)/;
                    var match = ua.match(regex);
                    ua = match ? match[<已隐藏>] : <已隐藏>;
                    break;
                default:
                    // 如果 key 不在上述列表中，保留原始 ua 值
                    ua = ua;
            }
        }
        // 如果正则表达式匹配失败，则 ua 保持为原始 navigator.userAgent
    }

    // 返回结果
    return ua;
}

/**
 * 校验姓名
 * <已隐藏>已隐藏>、数字只能出现在最后，切不能大于4
 * */
function checkRealName(realName) {
    var flag = /^[^<已隐藏>-9]*(\d*)$/.test(realName);
    if (!flag) {
        return false;
    } else {
        var num = RegExp.$<已隐藏>;
        if (num != "") {
            if (parseInt(num) > 4) {
                return false;
            }
        }
    }
    //纯数字不可以
    flag = /^[<已隐藏>-9]+$/.test(realName);
    if (flag) {
        return false;
    }

    if (realName.length <已隐藏> <已隐藏>) {
        return false;
    }

    flag = /^[A-Za-z<已隐藏>-9·.\u4e<已隐藏><已隐藏>-\u9FFF\uf979\ue86<已隐藏>\u4dae\s*]+$/.test(realName)
    if (!flag) {
        return flag
    }
    //纯中文不能大于5
    flag = /^[\u4e<已隐藏><已隐藏>-\u9FFF\uf979\ue86<已隐藏>\u4dae]+$/.test(realName);
    if (flag && realName.length >= 5) {
        return false;
    }

    return true;
}

function loadJsBridgeByUa(ua) {
    var load = true;
    if (ua.indexOf("keTang") > -<已隐藏>) {
        load = false;
    }
    return load;
}

function isXXTPC(ua) {
    return ua.indexOf("com.chaoxing.cxstudy") > -<已隐藏> && ua.indexOf("_pc_") > -<已隐藏>;
}

/**
 * 提取url上指定参数的值
 */
function getURLQuery(param) {
    var url = window.location.href;
    var regex = new RegExp("{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}" + encodeURIComponent(param) + '=([^&]*)');
    var match = url.match(regex);
    return match ? decodeURIComponent(match[<已隐藏>]) : null;
}

/**
 * 获取cookie
 */
function getCookie(c_name) {
    if (document.cookie.length > <已隐藏>) {
        c_start = document.cookie.indexOf(c_name + "=")
        if (c_start != -<已隐藏>) {
            c_start = c_start + c_name.length + <已隐藏>
            c_end = document.cookie.indexOf(";", c_start)
            if (c_end == -<已隐藏>)
                c_end = document.cookie.length
            return unescape(document.cookie.substring(c_start, c_end))
        }
    }
    return "";
}

/**
 * 获取域名后缀，用于支持公司<已隐藏>已隐藏>个域名切换
 */
var HOST_SUFFIXES = ['.chaoxing.com', '.cxwfw.com', '.xuexitong.com'];

function getHostSuffix() {
    var hostname = window.location.hostname;
    if (!hostname) {
        return HOST_SUFFIXES[<已隐藏>];
    }
    hostname = hostname.toLowerCase();
    for (var i = <已隐藏>; i <已隐藏> HOST_SUFFIXES.length; i++) {
        var suffix = HOST_SUFFIXES[i];
        // 兼容性写法：判断当前域名是否以 suffix 结尾
        if (hostname.indexOf(suffix) !== -<已隐藏> &&
            hostname.indexOf(suffix) === (hostname.length - suffix.length)) {
            return suffix;
        }
    }
    return HOST_SUFFIXES[<已隐藏>];
}

/**
 * 获取学习通客户端登录地址
 */
function getSsoLoginURL() {
    return "https://sso/" + getHostSuffix() + "/apis/login/userLogin4Uname.do?_from=passport&js=true";
}

/**
 * 判断是否是英文环境
 */
function isEn() {
    return countryCode.getCookie("browserLocale") == 'en_US' ||
        navigator.userAgent.indexOf("Language/en") > -<已隐藏>
}