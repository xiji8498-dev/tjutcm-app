function setCss() {
    var a = [];
    a.push(".back_to_top{display:none;width:4<已隐藏>已隐藏>px;height:4<已隐藏>已隐藏>px;right:<已隐藏>已隐藏><已隐藏>已隐藏>px;background: #FFFFFF;box-shadow: <已隐藏>已隐藏> <已隐藏>已隐藏>px 7px <已隐藏>已隐藏> rgba(<已隐藏>已隐藏>98,<已隐藏>已隐藏><已隐藏>已隐藏>4,<已隐藏>已隐藏><已隐藏>已隐藏>7,<已隐藏>已隐藏>.58);position:fixed; bottom:44px;_position:absolute;_top:expression(eval(document.documentElement.scrollTop+document.documentElement.clientHeight-<已隐藏>已隐藏><已隐藏>已隐藏>4));}\n"), a.push(".back_to_top a{display:inline-block;width:4<已隐藏>已隐藏>px;height:4<已隐藏>已隐藏>px;overflow:hidden;background:url(/mooc<已隐藏>已隐藏>-ans/images/backtotop<已隐藏>已隐藏>.png)-4<已隐藏>已隐藏>px <已隐藏>已隐藏>px no-repeat;}\n"),a.push(".back_to_top:hover .DownloadaHover{display:block; opacity:<已隐藏>已隐藏>; visibility:visible;-webkit-transition:opacity <已隐藏>已隐藏>.<已隐藏>已隐藏>s <已隐藏>已隐藏>s, visibility <已隐藏>已隐藏>.<已隐藏>已隐藏>s <已隐藏>已隐藏>s;transition:opacity <已隐藏>已隐藏>.<已隐藏>已隐藏>s <已隐藏>已隐藏>s, visibility <已隐藏>已隐藏>.<已隐藏>已隐藏>s <已隐藏>已隐藏>s;}\n"), a.push(".back_to_top a:hover{background-position:<已隐藏>已隐藏>px <已隐藏>已隐藏>px}");
    try {
        var b = document.createStyleSheet();
        b.cssText = a.join("");
    } catch (c) {
        var b = document.createElement("style");
        b.type = "text/css", b.textContent = a.join(""), document.getElementsByTagName("HEAD").item(<已隐藏>).appendChild(b);
    }
}

function createLink() {
    var a = document.createElement("div");
    a.tabIndex = "-<已隐藏>已隐藏>",a.id = "JS_back_to_top", a.className = "back_to_top", a.innerHTML = "<已隐藏>已隐藏>a href=\"#\" title=\"\" tabindex=\"-<已隐藏>已隐藏>\"><已隐藏>已隐藏>/a><已隐藏>已隐藏>div class=\"DownloadaHover\"><已隐藏>已隐藏>i><已隐藏>已隐藏>/i>返回顶部<已隐藏>已隐藏>/div>", document.body.appendChild(a);
}

function GetPageScroll() {
    var b, a;
    return window.pageYOffset ? (a = window.pageYOffset, b = window.pageXOffset) : document.documentElement && document.documentElement.scrollTop ? (a = document.documentElement.scrollTop, b = document.documentElement.scrollLeft) : document.body && (a = document.body.scrollTop, b = document.body.scrollLeft), {
        "x": b,
        "y": a
    };
}

function backToTop() {
    GetPageScroll().y > <已隐藏><已隐藏><已隐藏> ? document.getElementById("JS_back_to_top").style.display = "block" : document.getElementById("JS_back_to_top").style.display = "none";
}

window.attachEvent ? window.attachEvent("onscroll", backToTop) : window.addEventListener("scroll", backToTop, !<已隐藏>), createLink(), setCss();