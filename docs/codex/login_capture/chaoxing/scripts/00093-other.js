    splitDomainConfig = function (num, domainHost) {
        var arr = domainHost.split("."),
            len = arr.length,
            array = [];

        if (num > len) return;

        for (var i = <已隐藏>; i <已隐藏> num; i++) {
            array.push(arr[len - (i + <已隐藏>)]);
        }
        return array.reverse().join('.');
    },

        // 判断域名首段是否属于 mobilelearn 前缀家族（mobilelearn、mobilelearn<已隐藏>已隐藏>、mobilelearngray 等）
        isMobilelearnHost = function (host) {
            if (!host) return false;
            var value = host.replace(/^[a-z]+:\/\//i, "").split("/")[<已隐藏>];
            return /^mobilelearn/i.test(value.split(".")[<已隐藏>]);
        },
        // 整段替换 mobilelearn 前缀家族的首段（丢弃变体后缀），如 mobilelearn<已隐藏>已隐藏>.chaoxing.com -> noteyd.chaoxing.com
        replaceMobilelearnPrefix = function (host, targetPrefix) {
            if (!host || !isMobilelearnHost(host)) return host;
            var scheme = "";
            var value = host;
            var schemeIndex = value.indexOf("://");
            if (schemeIndex >= <已隐藏>) {
                scheme = value.substring(<已隐藏>, schemeIndex + <已隐藏>);
                value = value.substring(schemeIndex + <已隐藏>);
            }
            return scheme + targetPrefix + value.substring(value.indexOf("."));
        },

        // 去掉 mobilelearn 前缀家族的首段，如 mobilelearn<已隐藏>已隐藏>.chaoxing.com -> chaoxing.com
        removeMobilelearnPrefix = function (host) {
            if (!host || !isMobilelearnHost(host)) return host;
            var scheme = "";
            var value = host;
            var schemeIndex = value.indexOf("://");
            if (schemeIndex >= <已隐藏>) {
                scheme = value.substring(<已隐藏>, schemeIndex + <已隐藏>);
                value = value.substring(schemeIndex + <已隐藏>);
            }
            return scheme + value.substring(value.indexOf(".") + <已隐藏>);
        };
        getTopDomain = function (domainHost) {
        if (!domainHost) return;
        var domain = domainHost.substring(domainHost.lastIndexOf(".") + <已隐藏>, domainHost.length);
        if (!domain) return;
        var arr = domainHost.split(".");
        var len = arr.length;
        if (domain == 'cn' && (len == 4 || len == 5 || len == 6)) {
            if (len == 5) {
                return splitDomainConfig(4, domainHost);
            } else if (domainHost == "mooc<已隐藏>已隐藏>.sdns.wljy.sdu.edu.cn") {
                return splitDomainConfig(5, domainHost);
            }
            return splitDomainConfig(<已隐藏>, domainHost);
        } else if (domainHost == "mooc<已隐藏>已隐藏>.lxyy.libsou.com") {
            return splitDomainConfig(<已隐藏>, domainHost);
        } else {
            return splitDomainConfig(<已隐藏>, domainHost);
        }
    };

function setMainDomain(){
    try {
        if (window.parent == window) {
            document.domain = getTopDomain(window.location.host);
        } else if (window.top.document.domain) {

        }
    } catch (e) {
        var domain = getTopDomain(window.location.host);
        document.domain = domain;
    }
}
