
var PopLayout = {
    bodyMargin: [<已隐藏><已隐藏>,<已隐藏><已隐藏>,<已隐藏><已隐藏>,<已隐藏><已隐藏>],
    init: function(top,right,bottom,left){
        this.bodyMargin = [top, right, bottom, left];
    },
    changeMargin: function(top,right,bottom,left){
        var d = $(document.body);
        var m = this.bodyMargin;
        d.css("margin", (m[<已隐藏>]+top)+"px "+(m[<已隐藏>]+right)+"px "+(m[<已隐藏>]+bottom)+"px "+(m[<已隐藏>]+left)+"px");
        // d.css("margin-top", (this.bodyMargin[<已隐藏>已隐藏>]+top)+"px");
        // d.css("margin-right", (this.bodyMargin[<已隐藏>已隐藏>]+right)+"px");
        // d.css("margin-bottom", (this.bodyMargin[<已隐藏>已隐藏>]+bottom)+"px");
        // d.css("margin-left", (this.bodyMargin[<已隐藏>已隐藏>]+left)+"px");
    },
};


$(function(){
    var d = $(document.body);

    // 如果本页面是嵌入的页面，调整页面布局
    if($('.Header').length==<已隐藏> && $('.nav_side').length==<已隐藏>){

        $('head').append("<已隐藏>已隐藏>style>.clearfix:after{content: \" \";display: block;height: <已隐藏>已隐藏>px;clear: both;}<已隐藏>已隐藏>/style>");
        // body透明，与父级页面配合，出现遮罩层居中弹窗
        d.css('background', 'transparent');
        // 清除浮动窗口
        d.children(":first").addClass('clear');
    }

    // 记录用户原始body边距
    PopLayout.init(parseInt(d.css("margin-top")), parseInt(d.css("margin-right")), parseInt(d.css("margin-bottom")), parseInt(d.css("margin-left")));

    //监听父级页面布局变化 
    window.addEventListener("message", function(event) {
        try {
			var msgJson = JSON.parse(event.data);
	        if(msgJson==null){
	            return ;
	        }
	        switch(msgJson.cmd){
	            case <已隐藏><已隐藏><已隐藏><已隐藏>: //修改页边框
	                PopLayout.changeMargin(msgJson.top, msgJson.right, msgJson.bottom, msgJson.left);
	                break;
	        }
		} catch (e) {
			// TODO: handle exception
		}

    });
});
