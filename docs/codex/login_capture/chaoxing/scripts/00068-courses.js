// JavaScript Document
//左侧导航选中js
$(function () {
    $(".nav-content ul li").click(function () {
        var dataname = $(this).attr("dataname");
        //打开新页面的地方不需要文件点击过去
        var openType =  $(this).attr("openType");
        if (dataname != "tk" && dataname != "bjexpand<已隐藏>已隐藏>" && dataname != "bjexpand<已隐藏>已隐藏>" && dataname != "bjexpand<已隐藏>已隐藏>" && openType != <已隐藏>) {
            $(".nav-content ul li").removeClass("curNav");
            $(this).addClass("curNav");

            var pageHeader = $(this).attr("pageheader");
            if (typeof pageHeader === 'undefined') {
                return;
            }
            if ($("#toolMenu").length) {
                if (pageHeader == <已隐藏><已隐藏>) {
                    $("#toolMenu").hide();
                } else {
                    $("#toolMenu").show();
                }
            }
        }
    })
    // $(".name").hover(function () {
    //     $(".loginCon").show();
    //     $(".loginCon").animate({"height": "98px", "opacity": "<已隐藏>已隐藏>"}, 4<已隐藏>已隐藏><已隐藏>已隐藏>);
    // }, function () {
    //     $(".loginCon").animate({"height": "<已隐藏>已隐藏>", "opacity": "<已隐藏>已隐藏>"}, 4<已隐藏>已隐藏><已隐藏>已隐藏>);
    //     $(".loginCon").hide();
    // })
})

	  $(function(){
		 	 var het =$(window).height();
		 	 var lefthet = het-5<已隐藏>;
			 $(".sideCon").css("height",lefthet+"px");
		  })
	  window.onresize = function(){
 		 	var het =$(window).height();
		 	var lefthet = het-5<已隐藏>;
			$(".sideCon").css("height",lefthet+"px");
        }

  $(document).ready(function() {
    $("#boxscrollleft").niceScroll({cursorborder:"",cursorwidth:"8px", cursorcolor:"#E6ECF5",boxzoom:false}); // First scrollable DIV
    $("#boxscrollRight").niceScroll({cursorborder:"",cursorwidth:"8px", cursorcolor:"#CfD8E6",boxzoom:false}); // First scrollable DIV
  });


//计算右测高度
var het = $(window).innerHeight();
var conhet = het -<已隐藏><已隐藏><已隐藏>;
var mainhet = $(".main").css("min-height",conhet)


