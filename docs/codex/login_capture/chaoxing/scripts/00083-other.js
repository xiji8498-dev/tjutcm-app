/**
 * Created by zhegxiaofang on <已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>9/7/<已隐藏>已隐藏><已隐藏>已隐藏>.
 * 弹框插件
 */
(function ($) {
    /**
     *内容,确定按钮的点击事件,取消按钮的点击事件
     * @param title
     * @param width
     * @param sureEvent
     * @param cancleEvent
     */
    $.selectDialog = function (options) {
        var defaults = {
            title: '',
            content: '',
            contentDiv:'',
            contentDivClass:'',
            sureText: "",
            cancleText: "",
            customBtn:'',
            width: "wid44<已隐藏>已隐藏>",
            baseUrl:_CP_xinfanya_+"/xinfanya/",
            zindex: <已隐藏><已隐藏>,
            sureEvent: function () {
            },
            cancleEvent: function () {
            }
        };
        var sets = $.extend(defaults, options || {});

        // 自定义弹框的内容
        var content=sets.contentDiv?sets.contentDiv:'';

        if(sets.content){
            content="<已隐藏>已隐藏>p tabindex=\"<已隐藏>已隐藏>999<已隐藏>已隐藏>\" class=\"popWord fs<已隐藏>已隐藏>6 colorIn\">" + sets.content + "<已隐藏>已隐藏>/p>"+content;
        }

        // 自定义按钮的个数
        var btns=sets.customBtn?sets.customBtn:'';
        if(sets.sureText){
            btns+= "<已隐藏>已隐藏>a tabindex=\"<已隐藏>已隐藏>999<已隐藏>已隐藏>\" role=\"button\" href=\"javascript:void(<已隐藏>已隐藏>)\" class=\"jb_btn jb_btn_9<已隐藏>已隐藏> fr fs<已隐藏>已隐藏>4 dialog_affrim\">" + sets.sureText + "<已隐藏>已隐藏>/a>" ;
        }
        if(sets.cancleText){
            btns+= "<已隐藏>已隐藏>a tabindex=\"<已隐藏>已隐藏>9994\" role=\"button\" href=\"javascript:void(<已隐藏>已隐藏>)\" class=\"btnBlue btn_9<已隐藏>已隐藏>_cancel fr fs<已隐藏>已隐藏>4 dialog_cancle\">" + sets.cancleText + "<已隐藏>已隐藏>/a>";
        }
        if(btns){
            btns="<已隐藏>已隐藏>div class=\"popBottom shadowBox\">"+btns+ "<已隐藏>已隐藏>/div><已隐藏>已隐藏>div class=\"het7<已隐藏>已隐藏>\"><已隐藏>已隐藏>/div>";
        }

        var selectDialog = "<已隐藏>已隐藏>div tabindex=\"<已隐藏>已隐藏>999<已隐藏>已隐藏>\" role=\"dialog\" aria-modal=\"true\" class=\"maskDiv\"  id=\"popDiv<已隐藏>已隐藏>\" aria-labelledby=\"popDiv<已隐藏>已隐藏>\" style=\"z-index: "+sets.zindex+"\"><已隐藏>已隐藏>div class=\"popDiv " + sets.width + '">' +
            "<已隐藏>已隐藏>div class=\"popHead\">" +
            "<已隐藏>已隐藏>a tabindex=\"<已隐藏>已隐藏>9995\" aria-label=\"关闭\" role=\"button\" href=\"javascript:void(<已隐藏>已隐藏>)\" class=\"popClose fr\"><已隐藏>已隐藏>img src=\""+sets.baseUrl+"images/popClose.png\"><已隐藏>已隐藏>/a>" +
            "<已隐藏>已隐藏>p tabindex=\"<已隐藏>已隐藏>999<已隐藏>已隐藏>\" class=\"fl fs<已隐藏>已隐藏>8 colorDeep\">" + sets.title +
            "<已隐藏>已隐藏>/p>" +
            "<已隐藏>已隐藏>/div>" +
            "<已隐藏>已隐藏>div class=\"het6<已隐藏>已隐藏>\"><已隐藏>已隐藏>/div>" + content + btns+
            "<已隐藏>已隐藏>/div><已隐藏>已隐藏>/div>";


        $("body").append(selectDialog);
        $("#popDiv<已隐藏>已隐藏>").fullFadeIn();
        unScroll();

        //点击确定调用的事件
        $("#popDiv<已隐藏>已隐藏>").on('click', '.dialog_affrim', function () {
            top.postMessage("{\n  \"cmd\": \"<已隐藏>已隐藏>\",\n  \"toggle\": false\n}", "*");
            $("#popDiv<已隐藏>已隐藏>").fullFadeOut(<已隐藏><已隐藏><已隐藏><已隐藏>);
            setTimeout(function(){
                $("#popDiv<已隐藏>已隐藏>").off('click').remove();
            },<已隐藏><已隐藏><已隐藏>)
            if ($.isFunction(sets.sureEvent)) {
                removeUnScroll();
                sets.sureEvent();
            }
            return false;
        });
        // 点击取消调用的事件
        $("#popDiv<已隐藏>已隐藏>").show().on('click', '.dialog_cancle', function () {
            $("#popDiv<已隐藏>已隐藏>").fullFadeOut(<已隐藏><已隐藏><已隐藏><已隐藏>);
            setTimeout(function(){
                $("#popDiv<已隐藏>已隐藏>").off('click').remove();
            },<已隐藏><已隐藏><已隐藏>);
            if ($.isFunction(sets.cancleEvent)) {
                removeUnScroll();
                sets.cancleEvent();
            }
            return true;
        });
        // 点击关闭按钮调用的事件
        $("#popDiv<已隐藏>已隐藏> .popClose").on("click", function () {
            removeUnScroll();
            $("#popDiv<已隐藏>已隐藏>").fullFadeOut();
            setTimeout(function(){
                $("#popDiv<已隐藏>已隐藏>").off('click').remove();
            },<已隐藏><已隐藏><已隐藏>)
        });
        $("#popDiv<已隐藏>已隐藏>").focus();
    };


    $.selectDialog7 = function (options) {
        var defaults = {
            title: '',
            content: '',
            contentDiv:'',
            contentDivClass:'',
            sureText: "",
            cancleText: "",
            customBtn:'',
            width: "wid44<已隐藏>已隐藏>",
            baseUrl:_CP_xinfanya_+"/xinfanya/",
            sureEvent: function () {
            },
            cancleEvent: function () {
            }
        };
        var sets = $.extend(defaults, options || {});

        // 自定义弹框的内容
        var content = sets.contentDiv?sets.contentDiv:'';

        if(sets.content){
            content = "<已隐藏>已隐藏>p tabindex=\"<已隐藏>已隐藏>999<已隐藏>已隐藏>\" class=\"popWord fs<已隐藏>已隐藏>6 colorIn\">" + sets.content + "<已隐藏>已隐藏>/p>"+content;
        }

        // 自定义按钮的个数
        var btns = sets.customBtn?sets.customBtn:'';
        if(sets.sureText){
            btns += "<已隐藏>已隐藏>a tabindex=\"<已隐藏>已隐藏>999<已隐藏>已隐藏>\" role=\"button\" href=\"javascript:void(<已隐藏>已隐藏>)\" class=\"jb_btn jb_btn_9<已隐藏>已隐藏> fr fs<已隐藏>已隐藏>4 dialog_affrim\">" + sets.sureText + "<已隐藏>已隐藏>/a>" ;
        }
        if(sets.cancleText){
            btns += "<已隐藏>已隐藏>a tabindex=\"<已隐藏>已隐藏>9994\" role=\"button\" href=\"javascript:void(<已隐藏>已隐藏>)\" class=\"btnBlue btn_9<已隐藏>已隐藏>_cancel fr fs<已隐藏>已隐藏>4 dialog_cancle\">" + sets.cancleText + "<已隐藏>已隐藏>/a>";
        }
        if(btns){
            btns = "<已隐藏>已隐藏>div class=\"popBottom shadowBox\">"+btns+ "<已隐藏>已隐藏>/div><已隐藏>已隐藏>div class=\"het7<已隐藏>已隐藏>\"><已隐藏>已隐藏>/div>";
        }

        var selectDialog = "<已隐藏>已隐藏>div tabindex=\"<已隐藏>已隐藏>999<已隐藏>已隐藏>\" role=\"dialog\" aria-modal=\"true\" class=\"maskDiv\"  id=\"popDiv7\" aria-labelledby=\"popDiv7\"><已隐藏>已隐藏>div class=\"popDiv " + sets.width + '">' +
            "<已隐藏>已隐藏>div class=\"popHead\">" +
            "<已隐藏>已隐藏>a tabindex=\"<已隐藏>已隐藏>9995\" aria-label=\"关闭\" role=\"button\" href=\"javascript:void(<已隐藏>已隐藏>)\" class=\"popClose fr\"><已隐藏>已隐藏>img src=\""+sets.baseUrl+"images/popClose.png\"><已隐藏>已隐藏>/a>" +
            "<已隐藏>已隐藏>p tabindex=\"<已隐藏>已隐藏>999<已隐藏>已隐藏>\" class=\"fl fs<已隐藏>已隐藏>8 colorDeep\">" + sets.title +
            "<已隐藏>已隐藏>/p>" +
            "<已隐藏>已隐藏>/div>" +
            "<已隐藏>已隐藏>div class=\"het6<已隐藏>已隐藏>\"><已隐藏>已隐藏>/div>" + content + btns+
            "<已隐藏>已隐藏>/div><已隐藏>已隐藏>/div>";


        $("body").append(selectDialog);
        $('#popDiv7').fullFadeIn();
        unScroll();

        // 点击确定调用的事件
        $('#popDiv7').on('click', '.dialog_affrim', function () {
            top.postMessage("{\n  \"cmd\": \"<已隐藏>已隐藏>\",\n  \"toggle\": false\n}", "*");
            $('#popDiv7').fullFadeOut(<已隐藏><已隐藏><已隐藏><已隐藏>);
            setTimeout(function(){
                $('#popDiv7').off('click').remove();
            },<已隐藏>)
            if ($.isFunction(sets.sureEvent)) {
                removeUnScroll();
                sets.sureEvent();
            }
            return false;
        });
        // 点击取消调用的事件
        $('#popDiv7').show().on('click', '.dialog_cancle', function () {
            $('#popDiv7').fullFadeOut(<已隐藏><已隐藏><已隐藏><已隐藏>);
            setTimeout(function(){
                $('#popDiv7').off('click').remove();
            },<已隐藏>);
            if ($.isFunction(sets.cancleEvent)) {
                removeUnScroll();
                sets.cancleEvent();
            }
            return false;// 解决点击取消、关闭按钮，滚动到顶部的问题
        });
        // 点击关闭按钮调用的事件
        $("#popDiv7 .popClose").on("click", function () {
            removeUnScroll();
            $('#popDiv7').fullFadeOut();
            setTimeout(function(){
                $('#popDiv7').off('click').remove();
            },<已隐藏>)
            return false;
        });
        $("#popDiv7").focus();
    };

    var fadeOutToastHandle=-<已隐藏>;
    var removeToastHandle=-<已隐藏>;
    /**
     *内容,确定按钮的点击事件,取消按钮的点击事件
     * @param title
     * @param time
     */
    $.toast = function (options) {
        var defaults = {
            content: "操作成功",
            time: <已隐藏><已隐藏><已隐藏><已隐藏>,
            type: '',
            baseUrl:_CP_xinfanya_+"/xinfanya/",
        };
        var sets = $.extend(defaults, options || {});
        var iconUrl = '';
        if (sets.type === 'success') {
            iconUrl ='images/right.png';
        } else if (sets.type === 'failure') {
            iconUrl = 'images/wrong.png';
        } else if (sets.type === 'loading') {
            iconUrl = 'images/round.png';
        } else if (sets.type === 'warning') {
            iconUrl = 'images/warning.png';
        }
        iconUrl=sets.baseUrl+iconUrl;
        var toast = iconUrl ? "<已隐藏>已隐藏>div role=\"alert\" tabindex=\"-<已隐藏>已隐藏>\" aria-labelledby=\"dialogToast\" class=\"toolTipBox\" id=\"dialogToast\" style=\"z-index:99999\"><已隐藏>已隐藏>i class=\"popicon\"><已隐藏>已隐藏>img src=\"" + iconUrl + "\" /><已隐藏>已隐藏>/i>" + sets.content + "<已隐藏>已隐藏>/div>" : "<已隐藏>已隐藏>div class=\"toolTipBox\" id=\"dialogToast\" style=\"z-index:99999\">" + sets.content + "<已隐藏>已隐藏>/div>";

        $("#dialogToast").remove();
        $("body").append(toast);
        $("#dialogToast").fadeIn();
        
        var activeElement=document.activeElement;
        
        $("#dialogToast").focus();

        /* $(window).resize(function () {
             setTimeout(function () {
                 $("#dialogToast").css({
                     top: function () {
                         return ($(window).height() - $(this).height()) / <已隐藏>已隐藏>;
                     }, left: function () {
                         return ($(window).width() - $(this).width()) / <已隐藏>已隐藏>;
                     }
                 });
             }, 5<已隐藏>已隐藏>);
         });
         $("#dialogToast").css({
             top: function () {
                 return ($(window).height() - $(this).height()) / <已隐藏>已隐藏>;
             }, left: function () {
                 return ($(window).width() - $(this).width()) / <已隐藏>已隐藏>;
             }
         });*/

        clearTimeout(fadeOutToastHandle);
        clearTimeout(removeToastHandle);
        // 自动推出
        fadeOutToastHandle=setTimeout(function () {
        	$(activeElement).focus();
            $("#dialogToast").fadeOut();
            removeToastHandle=setTimeout(function(){
                $("#dialogToast").remove();
            },<已隐藏><已隐藏><已隐藏><已隐藏>)
        }, sets.time);
        
    };

    $.fn.extend({
        fullFadeIn:function(t,e,n,r){
            top.postMessage("{\n  \"cmd\": \"<已隐藏>已隐藏>\",\n  \"toggle\": true\n}", "*");
            return this.fadeIn(t,e,n,r);
        },
        fullFadeOut:function(t,e,n,r){
            setTimeout(function(){
                top.postMessage("{\n  \"cmd\": \"<已隐藏>已隐藏>\",\n  \"toggle\": false\n}", "*");
            },<已隐藏><已隐藏><已隐藏>);
            return this.fadeOut(t,e,n,r)
        }
    });

})(window.jQuery);
