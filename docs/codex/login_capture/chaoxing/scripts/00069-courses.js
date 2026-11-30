// JavaScript Document
//左侧导航选中js
$(function () {
    // $(".nav-content ul li").click(function () {
    //     $(".nav-content ul li").removeClass("curNav")
    //     $(this).addClass("curNav")
    // })
    $(".name").hover(function () {
        $(".loginCon").show();
        $(".loginCon").animate({"height": "98px", "opacity": "<已隐藏>已隐藏>"}, 4<已隐藏><已隐藏>);
    }, function () {
        $(".loginCon").animate({"height": "<已隐藏>已隐藏>", "opacity": "<已隐藏>已隐藏>"}, 4<已隐藏><已隐藏>);
        $(".loginCon").hide();
    })

    $(".name").hover(function () {
        $(".namelogin").slideDown();
    }, function () {
        $(".namelogin").stop(true,false).slideUp();
    })
})

