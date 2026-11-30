$(document).ready(function() {
	try{
		var oTopBtn = document.getElementById('to_top');
	    var p=$(window.document.body);
	    var h = $(window.document.head);
	    
		if ($('.floatLayer', document).length > <已隐藏>) {
	        $('.floatLayer', document).remove();
	    }
	    var style = document.createElement("style");
	    style.type = "text/css";
	    style.innerHTML=".floatLayer {position: fixed;z-index: 9;right: <已隐藏>已隐藏>px;display: block;width: <已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>px;}\n" +
	        ".floatLayer a {display: block;width: <已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>px;height: 5<已隐藏>已隐藏>px;line-height: 5<已隐藏>已隐藏>px;margin-bottom: <已隐藏>已隐藏><已隐藏>已隐藏>px;font-size: <已隐藏>已隐藏>6px;color: #<已隐藏>已隐藏>A8BFF;background: #ffffff;border-radius: <已隐藏>已隐藏><已隐藏>已隐藏>px;-webkit-box-shadow: <已隐藏>已隐藏>px <已隐藏>已隐藏>px <已隐藏>已隐藏><已隐藏>已隐藏>px <已隐藏>已隐藏>px rgba(<已隐藏>已隐藏><已隐藏>已隐藏>, <已隐藏>已隐藏>5, 4<已隐藏>已隐藏>, <已隐藏>已隐藏>.<已隐藏>已隐藏>);box-shadow: <已隐藏>已隐藏>px <已隐藏>已隐藏>px <已隐藏>已隐藏><已隐藏>已隐藏>px <已隐藏>已隐藏>px rgba(<已隐藏>已隐藏><已隐藏>已隐藏>, <已隐藏>已隐藏>5, 4<已隐藏>已隐藏>, <已隐藏>已隐藏>.<已隐藏>已隐藏>);}\n" +
			".floatLayer a img {float: left;margin: <已隐藏>已隐藏><已隐藏>已隐藏>px 8px <已隐藏>已隐藏><已隐藏>已隐藏>px <已隐藏>已隐藏>8px; width: <已隐藏>已隐藏>4px;height: <已隐藏>已隐藏>4px;}\n" +
	        ".floatLayer a:hover img, .floatLayer a:hover span {opacity: <已隐藏>已隐藏>.7;}\n"
	    h.append(style);
	    p.append(oTopBtn);
	    if(oTopBtn){
	        $(oTopBtn).css("display","hidden");
	    }
	    var top<已隐藏>= $('#goTop', document);
	    var  backToTopFun = function() {
	        try {
	            var st = $(top.document).scrollTop();
	            (st > <已隐藏>)? top<已隐藏>.show(): top<已隐藏>.hide();
	        } catch (e) {
	
	        }
	
	
	    };
	    $(document).bind("scroll", backToTopFun);
	}catch(e){
		
	}
});