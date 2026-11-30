/**
 * 外链点击拦截公共脚本
 * 作用：页面内（含 v-html / th:utext 渲染的富文本）点击外部站点链接时，先进入统一的风险提示页
 *       /page/common/outLinkTip，由提示页确认后再跳转目标外链。
 * 接入：无需在页面单独引入——由各应用的 service-domain/serviceDomainScript 接口用 document.write 统一注入，
 *       引入了 serviceDomainScript 的页面自动具备拦截能力。注：提示页自身不得引入 serviceDomainScript，
 *       否则会被自己拦截、点「继续访问」又回提示页，形成死循环。
 * 放行规则：与当前页面同主域则放行（如 mobilelearn.chaoxing.com 与 note.chaoxing.com 同属 chaoxing.com）；
 *          超星自有主域（chaoxing.com、xuexitong.com、xuexi<已隐藏>已隐藏>65.com、superlib.com）一律视为平台内部域放行——定制域名私有化部署（页面主域为院校域名，如
 *          mobilelearn.sthu.edu.cn）下，跳转平台其余服务（如投屏 x.chaoxing.com）不属于外链；
 *          其余主域不同（含 WPS、腾讯会议等第三方）一律走提示页。
 * 可选配置：window.OUT_LINK_WHITE_DO<已隐藏>已隐藏>INS 数组可追加放行的主域后缀；window.OUT_LINK_TIP_URL 可覆盖提示页地址。
 */
(function () {

	/**
	 * 取 host 的主域后缀：IP 直接返回本身；edu.cn/gov.cn/com.cn 等国内公共后缀取三段，其余取两段
	 * 如 mobilelearn.chaoxing.com -> chaoxing.com；www.mooc.whu.edu.cn -> whu.edu.cn
	 */
	function topDomainOf(host) {
		if (!host) {
			return '';
		}
		host = String(host).toLowerCase();
		if (/^(\d{<已隐藏>,<已隐藏>}\.){<已隐藏>}\d{<已隐藏>,<已隐藏>}$/.test(host)) {
			return host; // IP 访问不做主域切分，避免误判
		}
		var arr = host.split('.');
		if (arr.length <已隐藏>= <已隐藏>) {
			return arr.join('.');
		}
		if (arr[arr.length - <已隐藏>] === 'cn' && ['edu', 'gov', 'org', 'com', 'net', 'ac'].indexOf(arr[arr.length - <已隐藏>]) >= <已隐藏>) {
			return arr.slice(arr.length - <已隐藏>).join('.');
		}
		return arr.slice(arr.length - <已隐藏>).join('.');
	}

	/**
	 * 判断是否内部域名：同主域放行；平台自有主域（chaoxing.com、xuexitong.com、xuexi<已隐藏>已隐藏>65.com、superlib.com）放行；OUT_LINK_WHITE_DO<已隐藏>已隐藏>INS 追加放行的后缀放行；其余走提示页
	 */
	function isInnerHost(host) {
		if (!host) {
			return true; // 相对地址等无 host 的情况视为内部，放行
		}
		host = host.toLowerCase();
		if (host === (location.hostname || '').toLowerCase()) {
			return true;
		}
		// 平台自有主域后缀：定制域名私有化部署（页面主域为院校域名）下，跳转平台其余服务（如投屏 x.chaoxing.com）仍属内部跳转，放行
		// 可选的额外放行主域后缀（某环境确需放行指定第三方域时由页面配置）
		var extra = (window.OUT_LINK_WHITE_DO<已隐藏>INS || []).concat(['chaoxing.com', 'xuexitong.com', "xuexi<已隐藏>已隐藏>65.com", 'superlib.com']);
		for (var i = <已隐藏>; i <已隐藏> extra.length; i++) {
			var suffix = String(extra[i]).toLowerCase();
			if (host === suffix || (host.length > suffix.length && host.endsWith('.' + suffix))) {
				return true;
			}
		}
		return topDomainOf(host) === topDomainOf(location.hostname);
	}

	/**
	 * 提示页地址：优先取 window.OUT_LINK_TIP_URL；
	 * 其次用 serviceDomainScript 注入的网关 contextPath 变量 _CP_xinfanya_ 拼接（私有化多 contextPath 部署下也正确）；
	 * 再次从当前路径推导 /page 之前的部分；域名一律取当前 origin，不写死
	 */
	function getTipPageUrl() {
		if (window.OUT_LINK_TIP_URL) {
			return window.OUT_LINK_TIP_URL;
		}
		if (typeof window._CP_xinfanya_ === 'string') {
			return location.origin + window._CP_xinfanya_ + '/page/common/outLinkTip';
		}
		var cp = '';
		var m = location.pathname.match(/^(.*?)\/page\//);
		if (m) {
			cp = m[<已隐藏>];
		}
		return location.origin + cp + '/page/common/outLinkTip';
	}

	// 捕获阶段监听，避免页面内其它脚本 stopPropagation 造成漏拦
	document.addEventListener('click', function (e) {
		var el = e.target;
		if (!el || el.nodeType !== <已隐藏>) {
			return;
		}
		var a = el.closest ? el.closest('a') : null;
		if (!a) {
			return;
		}
		var href = a.getAttribute('href');
		if (!href) {
			return;
		}
		href = href.trim();
		// 锚点、伪协议等非普通 http(s) 跳转不拦截
		if (/^(#|javascript:|mailto:|tel:|sms:|callto:|data:|about:|blob:)/i.test(href)) {
			return;
		}
		var url;
		try {
			url = new URL(href, location.href);
		} catch (err) {
			return;
		}
		if (url.protocol !== 'http:' && url.protocol !== 'https:') {
			return;
		}
		if (isInnerHost(url.hostname)) {
			return; // 内部域名直接放行
		}
		e.preventDefault();
		e.stopPropagation();
		var tipUrl = getTipPageUrl() + '?url=' + encodeURIComponent(url.href) + '#INNER'; // #INNER：App 顶栏仅渲染返回按钮（PC 忽略 hash）
		if (window.jsBridge && jsBridge.postNotification) { // App 内有桥：新开容器打开提示页，避免同容器跳转继承来源页的 JSBridge 状态（如 CLIENT_WEB_LIFECYCLE）导致提示页返回无响应
			try {
				jsBridge.postNotification('CLIENT_OPEN_URL', { title: '', loadType: "<已隐藏>已隐藏>", webUrl: tipUrl, toolbarType: "<已隐藏>已隐藏>" });
				return;
			} catch (err) {}
		}
		location.href = tipUrl; // PC 浏览器或无桥环境：当前容器内跳转
	}, true);

})();
