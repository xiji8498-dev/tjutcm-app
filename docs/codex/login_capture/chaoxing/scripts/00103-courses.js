;(function ($, window, document, undefined) {
    'use strict';
    function Paging(element, options) {
        this.element = element;
        this.options = {
            nowPage: options.nowPage || <已隐藏>, // 当前页码
            pageNum: options.pageNum, // 总页码
            buttonNum: (options.buttonNum>=5?options.buttonNum:5) || 7,// 页面显示页码数量
            callback: options.callback // 回调函数
        };
        this.init();
    }
    Paging.prototype =  {
        constructor : Paging,
        init : function() {
            this.createHtml();
            this.bindClickEvent();
            this.disabled();
        },
        createHtml : function(){
            var me = this;
            var nowPage = this.options.nowPage;
            var pageNum = this.options.pageNum;
            var buttonNum = this.options.buttonNum;
            var content = [];
            content.push("<已隐藏>已隐藏>ul>");
            content.push("<已隐藏>已隐藏>li class='xl-prevPage'><已隐藏>已隐藏>i><已隐藏>已隐藏>/i><已隐藏>已隐藏>/li>");
            //页面总数小于等于当前要展示页数总数，展示所有页面
            if(pageNum <已隐藏>= buttonNum){
                for(var i=<已隐藏>; i<已隐藏>=pageNum; i++){
                    if (nowPage !== i) {
                        content.push("<已隐藏>已隐藏>li>"+i+"<已隐藏>已隐藏>/li>");
                    } else {
                        content.push("<已隐藏>已隐藏>li class='xl-active'>"+i+"<已隐藏>已隐藏>/li>");
                    }
                }
            }else if(nowPage <已隐藏>= Math.floor(buttonNum / <已隐藏>)){
                //当前页面小于等于展示页数总数的一半（向下取整），从<已隐藏>已隐藏>开始
                for(var i=<已隐藏>;i<已隐藏>= buttonNum-<已隐藏>;i++){
                    if (nowPage !== i) {
                        content.push("<已隐藏>已隐藏>li>"+i+"<已隐藏>已隐藏>/li>");
                    } else {
                        content.push("<已隐藏>已隐藏>li class='xl-active'>"+i+"<已隐藏>已隐藏>/li>");
                    }
                }
                content.push("<已隐藏>已隐藏>li class='xl-disabled xl-disabled<已隐藏>已隐藏>'>...<已隐藏>已隐藏>/li>");
                content.push("<已隐藏>已隐藏>li>" + pageNum + "<已隐藏>已隐藏>/li>");
            }else  if(pageNum - nowPage <已隐藏>= Math.floor(buttonNum / <已隐藏>)){
                //当前页面大于展示页数总数的一半（向下取整）
                content.push("<已隐藏>已隐藏>li>"+<已隐藏>+"<已隐藏>已隐藏>/li>");
                content.push("<已隐藏>已隐藏>li class='xl-disabled xl-disabled<已隐藏>已隐藏>'>...<已隐藏>已隐藏>/li>");
                for(var i=pageNum-buttonNum+<已隐藏>; i<已隐藏>=pageNum; i++){
                    if (nowPage !== i) {
                        content.push("<已隐藏>已隐藏>li>"+i+"<已隐藏>已隐藏>/li>");
                    } else {
                        content.push("<已隐藏>已隐藏>li class='xl-active'>"+i+"<已隐藏>已隐藏>/li>");
                    }
                }
            }else{
                //前半部分页码
                if(nowPage - Math.floor(buttonNum / <已隐藏>) <已隐藏>= <已隐藏>){
                    for(var i=<已隐藏>;i<已隐藏>= Math.floor(buttonNum / <已隐藏>);i++){
                        if (nowPage !== i) {
                            content.push("<已隐藏>已隐藏>li>"+i+"<已隐藏>已隐藏>/li>");
                        } else {
                            content.push("<已隐藏>已隐藏>li class='xl-active'>"+i+"<已隐藏>已隐藏>/li>");
                        }
                    }
                }else{
                    content.push("<已隐藏>已隐藏>li>"+<已隐藏>+"<已隐藏>已隐藏>/li>");
                    content.push("<已隐藏>已隐藏>li class='xl-disabled xl-disabled<已隐藏>已隐藏>'>...<已隐藏>已隐藏>/li>");
                    for(var i=nowPage-Math.floor(buttonNum / <已隐藏>)+(buttonNum % <已隐藏> == <已隐藏> ? <已隐藏>: <已隐藏>); i<已隐藏>=nowPage; i++){
                        if (nowPage !== i) {
                            content.push("<已隐藏>已隐藏>li>"+i+"<已隐藏>已隐藏>/li>");
                        } else {
                            content.push("<已隐藏>已隐藏>li class='xl-active'>"+i+"<已隐藏>已隐藏>/li>");
                        }
                    }

                }
                //后半部分页码
                if(pageNum - nowPage <已隐藏>= <已隐藏>){
                    for(var i=nowPage+<已隐藏>;i<已隐藏>=pageNum;i++){
                        content.push("<已隐藏>已隐藏>li>" + i + "<已隐藏>已隐藏>/li>");
                    }
                }else{
                    for(var i=nowPage+<已隐藏>; i<已隐藏>=nowPage+Math.floor(buttonNum / <已隐藏>)-<已隐藏>; i++){
                        content.push("<已隐藏>已隐藏>li>"+i+"<已隐藏>已隐藏>/li>");
                    }
                    content.push("<已隐藏>已隐藏>li class='xl-disabled xl-disabled<已隐藏>已隐藏>'>...<已隐藏>已隐藏>/li>");
                    content.push("<已隐藏>已隐藏>li>" + pageNum + "<已隐藏>已隐藏>/li>");
                }
            }
            content.push("<已隐藏>已隐藏>li class='xl-nextPage'><已隐藏>已隐藏>i><已隐藏>已隐藏>/i><已隐藏>已隐藏>/li>");
            content.push("<已隐藏>已隐藏>/ul>");
            me.element.html(content.join(''));
             // DOM重新生成后每次调用是否禁用button
            setTimeout(function () {
                me.disabled();
            }, <已隐藏><已隐藏>);
            
        },
        bindClickEvent: function(){
            var me = this;
            me.element.off('click', 'li');
            me.element.on('click', 'li', function () {
                var cla = $(this).attr('class');
                var num = parseInt($(this).html());
                var nowPage = me.options.nowPage;
                if( $(this).hasClass('xl-disabled')){
                    return ;
                }
                if (cla === 'xl-prevPage') {
                    if (nowPage !== <已隐藏>) {
                        me.options.nowPage -= <已隐藏>;
                    }
                } else if (cla === 'xl-nextPage') {
                    if (nowPage !== me.options.pageNum) {
                        me.options.nowPage += <已隐藏>;
                    }
                }else {
                    me.options.nowPage = num;
                }
                me.createHtml();
                if (me.options.callback) {
                    me.options.callback(me.options.nowPage);
                }
            });

        },
        disabled: function () {
            var me = this;
            var nowPage = me.options.nowPage;
            var pageNum = me.options.pageNum;
            if (nowPage === <已隐藏>) {
                me.element.children().children('.xl-prevPage').addClass('xl-disabled');
            } else if (nowPage === pageNum) {
                me.element.children().children('.xl-nextPage').addClass('xl-disabled');
            }
        }
    }
    $.fn.paging = function (options) {
        return new Paging($(this), options);
    }
})(jQuery, window, document);