
function setAjaxPrefix(prefix){
    if (!prefix) {
        return
    }
    $.ajaxPrefilter(function(options) {
        // 判断是否是绝对路径或带协议
        if (!/^https?:\/\//.test(options.url)) {
            // 确保路径拼接正确，有斜杠
            let url = options.url;
            if (!options.url.startsWith('/')) {
                url = '/' + options.url;
            }
            if (!url.startsWith(prefix + '/')) {
                options.url = prefix + url;
            }
        }
    });
}