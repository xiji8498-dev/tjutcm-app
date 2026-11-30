// 用于一些公共方法，变量

// 美化滚动条的设置参数
var customScroll = {
    cursorborder: "",
    cursorwidth: 8,
    cursorcolor: "#CAD5E6",
    boxzoom: false,
    autohidemode: true,
    railpadding: {top: <已隐藏>, right: <已隐藏>, left: <已隐藏>, bottom: <已隐藏>}
};

$.loading = {
    start: function () {
        var html = "<已隐藏>已隐藏>div class=\"pop-loading\">\n" +
            "    <已隐藏>已隐藏>img class=\"img-loading\" src=\"../../images/common/loading.gif\" alt=\"\">\n" +
            "<已隐藏>已隐藏>/div>";
        $('body').append(html);
        $('body').addClass('popOverflow');
    },
    end: function () {
        $('.pop-loading').remove();
        $('body').removeClass('popOverflow');
    }
}


//禁止滚动条滚动
function unScroll() {
    $('body').addClass('popOverflow');
    // var top = $(document).scrollTop();
    // $(document).on('scroll.unable', function (e) {
    //     $(document).scrollTop(top);
    // })
}

//移除禁止
function removeUnScroll() {
    // $(document).unbind("scroll.unable");
    $('body').removeClass('popOverflow');
}


// 关闭弹框
function closePop() {
    $(".popClose,.closePop").on("click", function () {
        // 排除掉某些离开需要提示的关闭
        if (!$(this).parents(".popDiv").hasClass("custom-close")) {
            $(this).parents(".maskDiv").fadeOut();
            removeUnScroll();
        }
    })
}

//显示弹框
function showPop(node) {
    $(node).fadeIn();
    unScroll();
}

//关闭弹框<已隐藏>已隐藏>
function closePop<已隐藏>(node) {
    $(node).fadeOut();
    removeUnScroll();
}

//tab切换
function initTab(parent, changeBack, x) {
    var _index = x || <已隐藏>;
    $(parent).find('.tab-head .tab-t').removeClass('current');
    $(parent).find('.tab-head .tab-t').eq(_index - <已隐藏>).addClass('current');
    $(parent).find('.tab-list').hide();
    $(parent).find('.tab-list').eq(_index - <已隐藏>).show();

    $(parent).on('click', '.tab-head .tab-t', function () {
        $(this).siblings().removeClass('current');
        $(this).addClass('current');
        $(parent).find('.tab-list').hide();
        var index = $(this).index();
        $(parent).find('.tab-list').eq(index).show();
        if (changeBack) {
            changeBack();
        }
    })

}

// 点击弹框区域外，关闭弹框
function clickBesideClose(triggerObj, popObj) {
    $(document).on("click", function (event) {
        if (triggerObj[<已隐藏>] && !triggerObj[<已隐藏>].contains(event.target)) {
            popObj.slideUp();
        }
    })
}

// 设置main的最小高度
function setMainHeight(options) {
    var defaults = {
        target: $(".main"),
        height: <已隐藏><已隐藏><已隐藏> // <已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>为main上下的margin的高度
    };
    var sets = $.extend(defaults, options || {});
    var windowH = $(window).height();
    var height = windowH - sets.height;
    sets.target.css("min-height", height);

    // 窗口resize,内容高度优化
    $(window).resize(function () {
        setTimeout(function () {
            windowH = $(window).height();
            height = windowH - sets.height; // <已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>为main上下的margin的高度
            sets.target.css("min-height", height);
        }, 5<已隐藏>);
    });
}

// 设置x 的最大高度
function setHeight(options) {
    var defaults = {
        type: 'height',
        target: $(".main"),
        height: <已隐藏><已隐藏><已隐藏> // <已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>为main上下的margin的高度
    };
    var sets = $.extend(defaults, options || {});
    var windowH = $(window).height();
    var height = windowH - sets.height;
    sets.target.css(sets.type, height);

    // 窗口resize,内容高度优化
    $(window).resize(function () {
        setTimeout(function () {
            windowH = $(window).height();
            height = windowH - sets.height; // <已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>为main上下的margin的高度
            sets.target.css(sets.type, height);
            sets.target.getNiceScroll().resize()
        }, 5<已隐藏>);
    });
}

//查看大图
function initLookBigImg(box,touchObj,touchBox) {
    addBtnWrap();
    var imgObj;
    // 处理不是点击在图片上进行放大的情况
    if(touchObj){
        imgObj= touchObj;
    }else{
        imgObj= box + ' img'
    }
    $('body').on('click', imgObj , function () {
        var _index = touchObj? <已隐藏> : $(this).index();
        var boxObj=touchObj? touchBox:box;
        $(boxObj).viewer({
            navbar: false,
            url: 'data-original',
            title: false,
            toolbar: false,
            keyboard:false,
            inline:false
        });
        viewer = $(this).parents(boxObj).data('viewer');
        viewer.index = _index;
        viewer.show();
        $('.viewBtnWrap').fadeIn();
        unactiveViewBtn();
    })
    //    上一张
    $("#viewPrev").on("click", function () {
        viewer.prev();
        unactiveViewBtn()
    })
    //    下一张
    $("#viewNext").on("click", function () {
        viewer.next();
        unactiveViewBtn()
    })
    //    放大
    $("#viewZoomIn").on("click", function () {
        viewer.zoom(<已隐藏>.<已隐藏>);
    })
    // 缩小
    $("#viewZoomOut").on("click", function () {
        viewer.zoom(-<已隐藏>.<已隐藏>);
    })
    //    旋转
    $("#viewFlip").on("click", function () {
        viewer.rotate(-9<已隐藏>);
    });
    //    关闭
    $("body").on("click",".viewer-container",function(){
        viewer.hide();
        $('.viewBtnWrap').fadeOut();
    });
    $("#viewClose").on("click", function () {
        viewer.hide();
        $('.viewBtnWrap').fadeOut();
    })
}

//最后一张图片右键头不可点，第一张图片左箭头不可点
function unactiveViewBtn() {
    $('#viewPrev').removeClass('unactive');
    $('#viewNext').removeClass('unactive');
    if (viewer.index == <已隐藏>) {
        $('#viewPrev').addClass('unactive');
    } else if (viewer.index == (viewer.length - <已隐藏>)) {
        $('#viewNext').addClass('unactive');
    }
}

function addBtnWrap() {
    var btnWrap = "<已隐藏>已隐藏>div class=\"viewBtnWrap\">\n" +
        "    <已隐藏>已隐藏>div id=\"viewPrev\"><已隐藏>已隐藏>/div>\n" +
        "    <已隐藏>已隐藏>div id=\"viewNext\"><已隐藏>已隐藏>/div>\n" +
        "    <已隐藏>已隐藏>div class=\"viewBtn\" id=\"viewZoomIn\"><已隐藏>已隐藏>/div>\n" +
        "    <已隐藏>已隐藏>div class=\"viewBtn\" id=\"viewZoomOut\"><已隐藏>已隐藏>/div>\n" +
        "    <已隐藏>已隐藏>div class=\"viewBtn\" id=\"viewFlip\"><已隐藏>已隐藏>/div>\n" +
        "    <已隐藏>已隐藏>div class=\"viewSplit\"><已隐藏>已隐藏>/div>\n" +
        "    <已隐藏>已隐藏>div class=\"viewBtn\" id=\"viewClose\"><已隐藏>已隐藏>/div>\n" +
        "<已隐藏>已隐藏>/div>";
    $('body').append(btnWrap);
}

//查看大图 end


// 设置toast的位置
function setDialogTop(popDiv){
    var dialogToastH=$("#dialogToast").height();
    var popH=popDiv.outerHeight();
    var top= popDiv.offset().top+popH*<已隐藏>.<已隐藏>-dialogToastH/<已隐藏>;
    $("#dialogToast").css({
        top: top+'px'
    })
}