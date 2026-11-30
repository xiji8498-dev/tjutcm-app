/**
 * 镜像js中只需修改这个文件
 */
window.splitDomainConfig = function (num, domainHost) {
    var arr = domainHost.split("."),
        len = arr.length,
        array = [];
    if (num > len) return;
    for (var i = <已隐藏>; i <已隐藏> num; i++) {
        array.push(arr[len - (i + <已隐藏>)]);
    }
    return array.reverse().join('.');
};

window.getDomain = function () {
    domainHost = window.location.host;
    if (!domainHost) return;
    var domain = domainHost.substring(domainHost.lastIndexOf(".") + <已隐藏>, domainHost.length);
    if (!domain) return;
    return domainHost.substring(domainHost.indexOf(".") + <已隐藏>);

};


window.getCookie = function (name) {
    var oRegExp = new RegExp("(^|)" + name + "=([^;]*)(;|$)", "gi").exec(document.cookie), aCookie;
    if (aCookie = oRegExp) {
        var e = unescape(aCookie[<已隐藏>]);
        if (e != null && typeof (e) != "undefined") {
            return e;
        }

        return "";
    }
    return "";
};

window.ServerHost = {
        moocDomain: window.location.protocol + "//" + window.location.host,
    hostDomain: window.location.protocol + "//" + window.location.host,
    mooc<已隐藏>Domain: "<已隐藏>已隐藏>",
    mobilelearnDomain: window.location.protocol + "//mobilelearn." + getDomain(),
    purl: "https://p.ananas.chaoxing.com/",
    purlNew: "https://p.cldisk.com/",
    photoDomain: "http://photo.chaoxing.com/",
    appDomain: "http://apps.ananas.chaoxing.com/",
    cloudDomain: "http://cloud.ananas.chaoxing.com/",
    groupDomain: "https://groupweb.chaoxing.com/",
    uploadDomain: "<已隐藏>已隐藏>/upload-ans",
    newCloudDomain: location.protocol + "//pan-yz.chaoxing.com",
    xueyinonlineDomain: location.protocol + "//www.xueyinonline.com",
    xueyinonlineChaoXingDomain: location.protocol + "//xueyinonline.chaoxing.com",
    pananas: "http\:\/\/p.ananas\.chaoxing\.com\/star\/origin\/",
    moocTJDomain: "https://fystat-ans.chaoxing.com/",
    noteydDomain: "https://noteyd.chaoxing.com/",
    stat<已隐藏>Domain: "https://stat/<已隐藏>已隐藏>-ans.chaoxing.com",
    importExportDomain: "<已隐藏>已隐藏>/import-export-ans",
    robotLcDomain: "https://robot-lc.chaoxing.com/",
    moocResDomain: "//mooc-res<已隐藏>已隐藏>-gray.chaoxing.com",
    ananasDomain: "https://ananas.mooc/<已隐藏>已隐藏>.chaoxing.com",
    publicNetUploadDomain: "<已隐藏>已隐藏>/upload-ans",
    publicCloudDomain: window.location.protocol + "//pan-yz.chaoxing.com",
    aizykDomain: "https://fanyazyk/<已隐藏>已隐藏>.chaoxing.com",
    mobilelearnDomain: "https://mobilelearn.chaoxing.com/",
    taskEngineDomain: "https://task.chaoxing.com/",
    passporturl<已隐藏>: "<已隐藏>已隐藏>",
    zyDomain: "https://zhiya.chaoxing.com/",

    createScript: function (srcUrl) {

        var oScript = document.createElement('script');
        oScript.type = 'text/javascript';
        oScript.src = srcUrl;
        var oHead = document.getElementsByTagName("head")[<已隐藏>];
        try {
            oHead = oHead || document.documentElement;
            oHead.appendChild(oScript);
        } catch (e) {
        }

    }
};
