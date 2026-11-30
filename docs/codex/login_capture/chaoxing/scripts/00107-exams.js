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
            baseUrl:"../../",
            closeFull:true,
            sureEvent: function () {
            },
            cancleEvent: function () {
            }
        };
        var sets = $.extend(defaults, options || {});

        // 自定义弹框的内容
        var content=sets.contentDiv?sets.contentDiv:'';

        if(sets.content){
            content="<已隐藏>已隐藏>p class=\"popWord fs<已隐藏>已隐藏>6 colorIn\">" + sets.content + "<已隐藏>已隐藏>/p>"+content;
        }

        // 自定义按钮的个数
        var btns=sets.customBtn?sets.customBtn:'';
        if(sets.sureText){
            btns+= "<已隐藏>已隐藏>a href=\"javascript:;\" class=\"jb_btn jb_btn_9<已隐藏>已隐藏> fr fs<已隐藏>已隐藏>4 dialog_affrim\">" + sets.sureText + "<已隐藏>已隐藏>/a>" ;
        }
        if(sets.cancleText){
            btns+= "<已隐藏>已隐藏>a href=\"javascript:;\" class=\"btnBlue btn_9<已隐藏>已隐藏>_cancel fr fs<已隐藏>已隐藏>4 dialog_cancle\">" + sets.cancleText + "<已隐藏>已隐藏>/a>";
        }
        if(btns){
            btns="<已隐藏>已隐藏>div class=\"popBottom shadowBox\">"+btns+ "<已隐藏>已隐藏>/div><已隐藏>已隐藏>div class=\"het7<已隐藏>已隐藏>\"><已隐藏>已隐藏>/div>";
        }

        var selectDialog = "<已隐藏>已隐藏>div class=\"maskDiv\"  id=\"popDiv<已隐藏>已隐藏>\"><已隐藏>已隐藏>div class=\"popDiv " + sets.width + '">' +
            "<已隐藏>已隐藏>div class=\"popHead\">" +
            "<已隐藏>已隐藏>a href=\"javascript:;\" class=\"popClose fr\"><已隐藏>已隐藏>img src=\""+sets.baseUrl+"images/popClose.png\"><已隐藏>已隐藏>/a>" +
            "<已隐藏>已隐藏>p class=\"fl fs<已隐藏>已隐藏>8 colorDeep\">" + sets.title +
            "<已隐藏>已隐藏>/p>" +
            "<已隐藏>已隐藏>/div>" +
            "<已隐藏>已隐藏>div class=\"het6<已隐藏>已隐藏>\"><已隐藏>已隐藏>/div>" + content + btns+
            "<已隐藏>已隐藏>/div><已隐藏>已隐藏>/div>";


        $("body").append(selectDialog);
        $("#popDiv<已隐藏>已隐藏>").fullFadeIn();
        unScroll();

        //点击确定调用的事件
        $("#popDiv<已隐藏>已隐藏>").on('click', '.dialog_affrim', function () {
            if(sets.closeFull){
                $("#popDiv<已隐藏>已隐藏>").fullFadeOut(<已隐藏><已隐藏><已隐藏><已隐藏>);
            }else{
                $("#popDiv<已隐藏>已隐藏>").fadeOut(<已隐藏><已隐藏><已隐藏><已隐藏>);
            }
            setTimeout(function(){
                $("#popDiv<已隐藏>已隐藏>").off('click').remove();
            },<已隐藏><已隐藏><已隐藏>)
            if ($.isFunction(sets.cancleEvent)) {
                removeUnScroll();
                sets.cancleEvent();
            }
            return false;
        });
        // 点击取消调用的事件
        $("#popDiv<已隐藏>已隐藏>").show().on('click', '.dialog_cancle', function () {
            if(sets.closeFull){
                $("#popDiv<已隐藏>已隐藏>").fullFadeOut(<已隐藏><已隐藏><已隐藏><已隐藏>);
            }else{
                $("#popDiv<已隐藏>已隐藏>").fadeOut(<已隐藏><已隐藏><已隐藏><已隐藏>);
            }
            setTimeout(function(){
                $("#popDiv<已隐藏>已隐藏>").off('click').remove();
            },<已隐藏><已隐藏><已隐藏>);
            if ($.isFunction(sets.sureEvent)) {
                removeUnScroll();
                sets.sureEvent();
            }
            return true;
        });
        // 点击关闭按钮调用的事件
        $("#popDiv<已隐藏>已隐藏> .popClose").on("click", function () {
            if(sets.closeFull){
                removeUnScroll();
                $("#popDiv<已隐藏>已隐藏>").fullFadeOut();
            }else{
                $("#popDiv<已隐藏>已隐藏>").fadeOut();
            }
            setTimeout(function(){
                $("#popDiv<已隐藏>已隐藏>").off('click').remove();
            },<已隐藏><已隐藏><已隐藏>)

        })
    };

    /**
     *内容,确定按钮的点击事件,取消按钮的点击事件
     * @param title
     * @param time
     */
    $.toast = function (options) {
        var defaults = {
            content: "操作成功",
            time: <已隐藏>5<已隐藏><已隐藏>,
            type: '',
            baseUrl: '',
            top: "<已隐藏>已隐藏>8<已隐藏>已隐藏>px"
        };
        var sets = $.extend(defaults, options || {});
        var iconUrl = '';
        if (sets.type === 'success') {
            iconUrl ="/exam-ans/mooc<已隐藏>已隐藏>/images/right.png";
        } else if (sets.type === 'failure') {
            iconUrl = "/exam-ans/mooc<已隐藏>已隐藏>/images/wrong.png";
        } else if (sets.type === 'loading') {
            iconUrl = "/exam-ans/mooc<已隐藏>已隐藏>/images/round.png";
        }else if (sets.type === 'notice') {
            iconUrl = "/exam-ans/mooc<已隐藏>已隐藏>/images/tips_pop.png";
        }

        if (sets.baseUrl == "" && typeof _HOST_CP<已隐藏>_ != "undefined" && _HOST_CP<已隐藏>_ != "") {
            sets.baseUrl = _HOST_CP<已隐藏>_;
        }
        iconUrl = sets.baseUrl + iconUrl;
        var iconTop = sets.top;
               
        var toast = iconUrl ? "<已隐藏>已隐藏>div class=\"toolTipBox\"  style=\"z-index:9999; top:"+ iconTop +";\" id=\"dialogToast\"><已隐藏>已隐藏>i class=\"popicon\"><已隐藏>已隐藏>img src=\"" + iconUrl + "\" /><已隐藏>已隐藏>/i>" + sets.content + "<已隐藏>已隐藏>/div>" : "<已隐藏>已隐藏>div class=\"toolTipBox\" id=\"dialogToast\">" + sets.content + "<已隐藏>已隐藏>/div>";
        
        $("#dialogToast").remove();
        $("body").append(toast);
        $("#dialogToast").fadeIn();

        // 自动推出
        if(sets.time > <已隐藏>){
	        setTimeout(function () {
	            $("#dialogToast").fadeOut();
	            $("#dialogToast").remove();
	        }, sets.time);
	        /*
	        setTimeout(function(){
	            $("#dialogToast").remove();
	        },sets.time+<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>)
	        */
        }else{
        	return function closeHanlde(){    
        		$("#dialogToast").remove();
        	};
        }
    };
})(window.jQuery);