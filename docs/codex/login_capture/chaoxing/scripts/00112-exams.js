var checkPendingLock = <已隐藏>;
var previousSelfTaskId;
// 点击测试
function goTest(courseId, tId, id, endTime, paperId, isRetest,lookpaperEnc, stopExam) {
    if (!stopExam) {
        stopExam = <已隐藏>;
    }

	if (stopExam == <已隐藏>) {
		$("#stopExamEnterWin").fullFadeIn();
		return;
	}
	
	toExamNotesAction(tId,id,isRetest);
	/*
    var classId = $("#classId").val();
    var cpi = $("#cpi").val();
    if (typeof(cpi) == "undefined") {
        cpi = <已隐藏>已隐藏>;
    }
    var moocTeacherId = $("#moocTeacherId").val();
    
    $.ajax({
        type: "get",
        dataType: "json",
        url: _HOST_CP<已隐藏>已隐藏>_ + "/exam/test/isExpire",
        data: {
            "endTime": endTime,
            "id": tId,
            "courseId": courseId,
            "classId": classId,
            "cpi": cpi,
            "moocTeacherId": moocTeacherId
        },
        success: function (json) {
            if (json.status == "<已隐藏>已隐藏>") {
                window.open(_HOST_CP<已隐藏>已隐藏>_ + "/exam/lookPaper?courseId=" + courseId + "&classId=" + classId + "&paperId=" + paperId + "&position=test" + "&examRelationId=" + tId + "&cpi=" + cpi + "&enc=" + lookpaperEnc+"&newMooc=true");
            } else if (json.status == "<已隐藏>已隐藏>") {
            	
                var data = json.data;
               
                var toExamNotesPage = true;
                if(toExamNotesPage){
                	toExamNotesAction(tId,id,isRetest);
                	return;
                }
            } else if (json.status == "<已隐藏>已隐藏>") {
                $.toast({type: 'failure', content: json.noFinishStandardTips});
            }else if (json.status == "<已隐藏>已隐藏>") {
                $.toast({type: 'failure', content: json.noPassMsg});
            }else if (json.status == "-<已隐藏>已隐藏>") {
                $.toast({type: 'failure', content: json.msg});
            }
        }
    });
    */
}


function checkUserInfo(){
	var courseId = $('#courseId').val();
	var classId = $('#classId').val();
	var cpi = $('#cpi').val();
	$.ajax({
		type: "get",
		url: _HOST_CP<已隐藏>_ + "/mooc<已隐藏>已隐藏>/exam/checkuinfo",
		dataType: "json",
		data: {
			'courseId': courseId,
			'classId': classId,
			'cpi': cpi
		},
		success: function(result){
			
		}
	})
}


function toExamNotesAction(testPaperId, testUserRelationId, isRetest) {
	var courseId = $('#courseId').val();
	var classId = $('#classId').val();
	var cpi = $('#cpi').val() || <已隐藏>;
	var url = _HOST_CP<已隐藏>_ + '/exam/test/examcode/examnotes?courseId=' + courseId + '&classId=' + classId + '&examId=' + testPaperId  + '&cpi=' + cpi   ;
	if(isRetest){
		url +=  '&reset=true';
	}
	/*
	if (isRetest == true || isRetest == "true") {
		window.retestConfirm = function() {
			var reTestStatus = toSetReTest(courseId, classId, testPaperId,testUserRelationId);
			if (reTestStatus == true || reTestStatus == "true") {
				$("#confirmRetestWin").fullFadeOut();
				window.setTimeout(function() {
					window.open(url);
				}, <已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>);
			}
		};
		var tip = '请确认是否重考?';
		$('#confirmRetestWin .tip').html(tip);
		$('#confirmRetestWin .confirm').attr('onclick', 'retestConfirm()');
		$("#confirmRetestWin").fullFadeIn();
		return;
	} else {
		window.open(url);
	}
	*/
	window.open(url);
}

/*
// 验证码校验
function validateIdentifyCode(courseId, classId, testPaperId, testUserRelationId, identifyCode) {
    var returnObj = {};
    $.ajax({
        type: "get",
        url: _HOST_CP<已隐藏>已隐藏>_ + "/exam/test/getIdentifyCode?callback=?",
        cache: false,
        dataType: "jsonp",
        async: false,
        data: {
            "id": testPaperId,
            "inpCode": identifyCode,
            "classId": classId,
            "courseId": courseId,
            "mooc<已隐藏>已隐藏>": <已隐藏>已隐藏>
        },
        success: function (data) {
            var status = false;
            var enc = null;
            if (!data.status) {
                if (data.msg) {
                    $.toast({type: 'failure', content: data.msg});
                    $("#codeId").addClass("redShadow");
                } else {
                    $("#codeId").addClass("redShadow");
                    $("#wrongTipId<已隐藏>已隐藏>").show();
                    //提示语
                }
                status = false;
            } else {
                $("#codeId").removeClass("redShadow");
                $("#wrongTipId<已隐藏>已隐藏>").hide();
                $("#wrongTipId<已隐藏>已隐藏>").hide();

                status = true;
                enc = data.enc;
            }
            returnObj.status = status;
            returnObj.enc = enc;
        }
    });
    return returnObj;
}

function startTest() {
    var isRetest = $("#isRetest").val();
    if(!$("#readCheck").hasClass("read_checked")) {
        $.toast({type: 'failure', content: I<已隐藏>已隐藏>8N.examreadCheckTip});
        return;
    }

    var testPaperId = $("#testPaperId").val();
    var cpi = $("#cpi").val();
    var openc = $("#openc").val() || '';
    if (typeof(cpi) == "undefined") {
        cpi = <已隐藏>已隐藏>;
    }

    var testUserRelationId = $("#testUserRelationId").val();
    var classId = $("#classId").val();
    var courseId = $("#courseId").val();
    var identifyCode = $("#codeId").val();

    var result = validateIdentifyCode(courseId, classId, testPaperId, testUserRelationId, identifyCode);
    var status = result.status;
    var enc = result.enc;
    if (status == false || status == "false") {
        return false;
    }

  
    window.confirmEnterAction = function(){  
    	$("#confirmEnterWin").fullFadeOut();
	    if (isRetest == true || isRetest == "true") {
	        var reTestStatus = toSetReTest(courseId, classId, testPaperId, testUserRelationId);
	        if (reTestStatus == true || reTestStatus == "true") {
	            window.setTimeout(function () {
	                window.open(_HOST_CP<已隐藏>已隐藏>_ + "/exam/test/reVersionTestStartNew?courseId=" + courseId + "&classId=" + classId + "&tId=" + testPaperId +
	                    "&id=" + testUserRelationId + "&p=<已隐藏>已隐藏>&tag=<已隐藏>已隐藏>&enc=" + enc + "&cpi=" + cpi + "&openc=" + openc+"&newMooc=true");
	            }, <已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>);
	        }
	    } else {
	        if (testPaperId != "" && testUserRelationId != "") {
	            window.open(_HOST_CP<已隐藏>已隐藏>_ + "/exam/test/reVersionTestStartNew?courseId=" + courseId + "&classId=" + classId + "&tId=" + testPaperId +
	                "&id=" + testUserRelationId + "&p=<已隐藏>已隐藏>&tag=<已隐藏>已隐藏>&enc=" + enc + "&cpi=" + cpi + "&openc=" + openc+"&newMooc=true");
	        }
	    }
   };
   
   if(typeof(TestRelationInfo) != 'undefined' && typeof(TestRelationInfo[testPaperId]) != 'undefined'){
	   	var  relationInfo = TestRelationInfo[testPaperId];
	   	var limitTime = relationInfo.limitTime;
	   	var expiredAutoSubmit = relationInfo.expiredAutoSubmit;
	   	var expiredAutoSubmitTip = (expiredAutoSubmit == <已隐藏>已隐藏> ? I<已隐藏>已隐藏>8N.autoSubmitTestTip : '');
	   	var tip = formatCustomStr(I<已隐藏>已隐藏>8N.confirmEnterTestTip,limitTime,expiredAutoSubmitTip);
	   	$('#confirmEnterWin .tip').html(tip);
	   	$('#confirmEnterWin .confirm').attr('onclick','confirmEnterAction()');
	   	$("#examDescription").hide();
		$("#confirmEnterWin").fullFadeIn();
   }else{
	   $("#examDescription").fullFadeOut();
	    $("#identifyCodeDiv").val("");
	    $("#codeId").removeClass("redShadow");
	    $("#wrongTipId<已隐藏>已隐藏>").hide();
	    $("#wrongTipId<已隐藏>已隐藏>").hide();
   		confirmEnterAction();
   }
    
}
*/

function formatCustomStr(sourceStr){
	if(!sourceStr){
		return sourceStr;
	}
	for (var i = <已隐藏>; i <已隐藏> arguments.length; i++) {
		sourceStr = sourceStr.replace("{\"omitted\":\"JSON 无法安全解析，原文未保存\",\"value\":\"<已隐藏>已隐藏>\"}" + i+ ']',arguments[i]);
	}
	return sourceStr;
}

function toSetReTest(courseId, classId, testPaperId, testUserRelationId) {
    var status = false;
    var url = _HOST_CP<已隐藏>_ + "/exam/test/reVersionReTest?courseId=" + courseId + "&classId=" + classId + "&tId=" + testPaperId + "&id=" + testUserRelationId + "&p=<已隐藏>已隐藏>&tag=<已隐藏>已隐藏>";
    $.ajax({
        type: "get",
        url: url,
        async: false,
        dataType : 'json',
        success: function (data) {
         	var retestStatus = data.status;
         	var msg = data.msg || '重考失败!';
            if (retestStatus) {
                status = true;
            } else {
                $.toast({type: 'failure', content: msg});
                status = false;
            }
        },
        error: function (data) {
            $.toast({type: 'failure', content: '重考失败!'});
            status = false;
        }
    });
    return status;
}

function cancleExam() {
    var code = $("#codeId");
    code.val("");
    code.removeClass("redShadow");
    $("#examDescription").fullFadeOut();
    $("#wrongTipId<已隐藏>已隐藏>").hide();
    $("#wrongTipId<已隐藏>已隐藏>").hide();
}

function cancleQrCode() {
    $("#qrCodeMasDiv").fullFadeOut();
}

//function initCodeTip() {
//    var code = $("#codeId");
//    code.val("");
//    code.removeClass("redShadow");
//    $("#examDescription").fullFadeOut();
//    $("#wrongTipId<已隐藏>已隐藏>").hide();
//    $("#wrongTipId<已隐藏>已隐藏>").hide();
//}

function notAllowRviewPaper(tip) {
    $.toast({type: 'notice', content: tip});
}

function notAllowRviewPaperForApp(tip) {
    $("#qrTip").html(tip);
    $("#qrImg").attr("src", _HOST_CP<已隐藏>_ + "/visit/appDownloadUrl?type=<已隐藏>已隐藏>&width=<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>&height=<已隐藏>已隐藏><已隐藏>已隐藏><已隐藏>已隐藏>")
    $("#qrCodeMasDiv").fullFadeIn();
}

function viewPaper(answerId) {
    var courseId = $("#courseId").val();
    var classId = $("#classId").val();
    var cpi = $("#cpi").val();
    var openc = $("#openc").val();
    window.open(_HOST_CP<已隐藏>_ + "/exam/test/reVersionPaperMarkContentNew?courseId="+courseId+"&classId="+classId+"&p=<已隐藏>已隐藏>&id="+answerId+"&ut=s&cpi="+cpi+"&newMooc=true&openc="+openc);
}

function viewExamAnswer(examId,answerId) {
    var courseId = $("#courseId").val();
    var classId = $("#classId").val();
    var cpi = $("#cpi").val();
    window.open(_HOST_CP<已隐藏>_ + "/exam/test/look?courseId="+courseId+"&classId="+classId+"&examId="+examId+"&examAnswerId="+answerId+"&cpi="+cpi);
}

function lookUpPaper(id, courseId, paperId, position, enc) {
    var classId = $("#classId").val();
    var openc = $("#openc").val();
    var cpi = $("#cpi").val();
    window.open(_HOST_CP<已隐藏>_ + "/exam/lookPaper?courseId=" + courseId + "&classId=" + classId + "&paperId=" + paperId + "&p=" + position + "&ut=s" + "&cpi=" + cpi + "&examRelationId=" + id + "&enc=" + enc+"&newMooc=true&openc="+openc);
}

function lookUpPaperPreview(id, courseId, paperId, position, enc, isPreview) {
    var classId = $("#classId").val();
    var openc = $("#openc").val();
    var cpi = $("#cpi").val();
    window.open(_HOST_CP<已隐藏>_ + "/exam/lookPaper?courseId=" + courseId + "&classId=" + classId + "&paperId=" + paperId + "&p=" + position + "&ut=s" + "&cpi=" + cpi + "&examRelationId=" + id + "&enc=" + enc+"&newMooc=true&openc="+openc + "&isPreview=" + isPreview);
}

function showCreateDiv() {
    initCreateDiv(<已隐藏>);
    var from = $("#from").val() || "";
    // 来源于未来学习中心的自测页面，点击新建自测时，不需要调整iframe
    if (from == "futureStudy") {
        $("#createExamId").show();
    } else {
        $("#createExamId").fullFadeIn();
        MoveFixed();
    }
    $('textarea').autoHeight({len:5<已隐藏>});
}

function initCreateDiv (createType) {
    if (createType == 5) {
        $("#qBankSelect").val(<已隐藏>);
        $(".questionBank").hide();
        $("#wQuestionSelect").val(<已隐藏>);
        $(".mistakes").hide();
        $(".publicQuestionBank").show();
        showPublicQuestionBank();
        return;
    } else if (createType == <已隐藏>) {
        $("#qBankSelect").val(<已隐藏>);
        $(".mistakes").hide();
        $(".publicQuestionBank").hide();
        $(".questionBank").show();
    } else {
        $("#wQuestionSelect").val(<已隐藏>);
        $(".questionBank").hide();
        $(".publicQuestionBank").hide();
        $(".mistakes").show();
        // 题库选项的 selectlione 会清除全部 .commonGray .grade_check，这里恢复错题回顾子选项默认态
        if ($("#selfTestWrongQuestionByTopic").val() === "true" && $(".wrongTopicOptions").length > <已隐藏>
                && $(".checkWrong .wrong_checked").attr("data") != <已隐藏>
                && $(".wrongTopicOptions .grade_check.grade_checked").length == <已隐藏>) {
            selectWrongMode(<已隐藏>);
        }
    }

    var courseId =$("#courseId").val();
    var classId =$("#classId").val();
    var cpi = $("#cpi").val();
    var doNoRepeat = $("#doNoRepeat").prop("checked");

    $.ajax({
        type: "get",
        dataType: "json",
        url: _HOST_CP<已隐藏>_ + "/mooc<已隐藏>已隐藏>/exam/exam-question-count",
        data: {
            "courseId": courseId,
            "classId" : classId,
            "cpi" : cpi,
            "createType":createType,
            "doNoRepeat":doNoRepeat
        },

        success: function (json) {
            if(json.status) {
                if(createType == <已隐藏>) {
                    if ($("#questionBankCount").length == <已隐藏>) {
                        $('#qbankSelect').html("<已隐藏>已隐藏>div class=\"selectlione\" data=\"<已隐藏>已隐藏>\" style=\"display: block;\">"+I<已隐藏>8N.randomQuestions+"<已隐藏>已隐藏>input type=\"text\" value=\"<已隐藏>已隐藏>\" onkeyup=\"checkNum(this,"+json.count+")\" id=\"qBankSelect\">/ <已隐藏>已隐藏>span style=\"float:none;\" id=\"questionBankCount\">" + json.count + "<已隐藏>已隐藏>/span><已隐藏>已隐藏>/div>");
                    }else{
                        $("#questionBankCount").html(json.count);
                        $("#qBankSelect").attr("onkeyup","checkNum(this,"+json.count+")");
                    }
                }else {
                    $("#wrongQuestionCount").html(json.count);
                    $("#wQuestionSelect").attr("onkeyup","checkNum(this,"+json.count+")");
                }
            }
        }
    });
}

var numReg=/^[<已隐藏>-9][<已隐藏>-9]{<已隐藏>,}$/;
var blandReg=/^\s*$/;

function hideCreateDiv() {
    $("#examTitle").val("");
    $("#qBankSelect").val(<已隐藏>);
    $("#wQuestionSelect").val(<已隐藏>);
    $("#examTime").val("");
    resetPublicQuestion();
    $(".grade .grade_check").removeClass("grade_checked");
    $(".grade_check").each(function () {
        var obj = $(this);
        if(obj.attr("type") == <已隐藏>) {
            if(!obj.hasClass("grade_checked")) {
                $(".grade .grade_check").removeClass("grade_checked");
                obj.addClass("grade_checked");
                obj.parent().find(".selectGray").show();
            }
        }else {
            obj.removeClass("grade_checked");
            obj.parent().find(".selectGray").hide();
        }
    });

    $("#createExamId").fullFadeOut();
}

function checkNum(obj,maxNum) {
    var v = obj.value;
    obj.value = v.replace(/[^\d]/g, '');
    var num = obj.value;
    if (blandReg.test(num) || typeof maxNum != "number" || isNaN(maxNum)) {
        return;
    }
    if (parseInt(num) > parseInt(maxNum)) {
        obj.value = maxNum;
        $.toast({type: 'notice', content: '抽题数不允许大于题目总数'});
    }
}

function templateSelfTest(templateId, templateType, practice) {
	if(templateType == <已隐藏>){
        $.toast({type: 'notice', content: '当前自测模版仅支持手机端参与作答！'});
        return;
	}
    var courseId = $("#courseId").val();
    var classId = $("#classId").val();
    var cpi = $("#cpi").val();
    var openc = $("#openc").val();

    $.ajax({
        type: "get",
        dataType: "json",
        url: _HOST_CP<已隐藏>_ + "/mooc<已隐藏>已隐藏>/exam/selftest-template",
        data: {
            "courseId": courseId,
            "classId": classId,
            "cpi": cpi,
            "openc": openc,
            "templateId": templateId,
            "practice": practice
        },
        success: function (result) {
            if (!result.status) {
                $.toast({type: 'failure', content: result.msg});
                return;
            }
            var data = result.data;
            if (data == <已隐藏>) {
                var url = result.url;
                window.open(url);
                return;
            }
            var taskId = result.taskId;
            $("#taskId").val(taskId);
            setTimeout(function () {
                showTaskPop(taskId);
            }, <已隐藏><已隐藏><已隐藏>);
        },
        error: function () {
            $.toast({type: 'failure', content: '创建失败'});
        }
    });
}

function createSelfExam() {
    var obj = $("#createExamId").find(".grade_checked");
    var createType = obj.attr("type");
    var questionNum = <已隐藏>;
    var title = $("#examTitle").val();
    var openc = $("#openc").val();
    var maxSelfQueNum = $("#maxSelfQueNum").val();
    var selectDirs = [];
    var selectTypes = [];
    var selectEasy = [];
    var selectTopics = [];
    var selectLabels = [];
    var recommendSet= {};

    if(blandReg.test(title)){
        $.toast({type: 'failure', content: "请输入试卷标题"});
        return;
    }
    var selType = <已隐藏>;

    var zykCourseId = <已隐藏>;
    var zykEnc = "";
    if(createType == <已隐藏> || createType == 5) {
        selType = $('#select-Type').attr('data');

        if (createType == 5) {
            zykCourseId = $("#zykQuestionBankCourseId").val() || <已隐藏>;
            zykEnc = $("#zykQuestionBankCourseId").attr("data") || "";
            if (zykCourseId <已隐藏>= <已隐藏> || zykEnc.length == <已隐藏>) {
                $.toast({type: "failure", content: "请先选择公共题库课程"});
                return;
            }
            selType = $(".selectQuestionType .grade_check.grade_checked").attr("data") || "";
            if (selType == "") {
                $.toast({type: "failure", content: "请先选择选题类型"});
                return;
            }
        }

        if (selType == <已隐藏>) {
            questionNum = createType == 5 ? $("#zykSelectQuestionCount").val() : $("#qBankSelect").val();
        } else if (selType == <已隐藏>) {
            if ($('.dirCheckNum').length == <已隐藏>) {
                $.toast({type: 'notice', content: "不支持从文件夹选题"});
                return;
            }

            $(".dirCheckNum").each(function () {
                var selectNum = isNaN(parseInt($(this).val())) ? <已隐藏> : parseInt($(this).val());
                if (selectNum == <已隐藏>) {
                    return;
                }
                var sum = isNaN(parseInt($(this).next().text())) ? <已隐藏> : parseInt($(this).next().text());
                if (sum == <已隐藏>) {
                    return;
                }
                if (selectNum > sum) {
                    selectNum = sum;
                }

                questionNum = parseInt(selectNum) + parseInt(questionNum);

                var dirIds = $(this).attr("dirIds");
                var item = {"selectNum" : parseInt(selectNum) ,"dirs": JSON.parse(dirIds)};
                selectDirs.push(item);

            });
        }else if (selType == <已隐藏>) {
            $(".typeQueNum").each(function () {
                var selectNum = isNaN(parseInt($(this).val())) ? <已隐藏> : parseInt($(this).val());
                if (selectNum == <已隐藏>) {
                    return;
                }
                var sum = isNaN(parseInt($(this).next().text())) ? <已隐藏> : parseInt($(this).next().text());
                if (sum == <已隐藏>) {
                    return;
                }
                if (selectNum > sum) {
                    selectNum = sum;
                }
                questionNum = parseInt(selectNum) + parseInt(questionNum);

                var type = $(this).attr("data");
                var typeId = $(this).attr("typeId");
                var item = {"selectNum" : parseInt(selectNum), "type" : parseInt(type), "typeId" : parseInt(typeId)};
                selectTypes.push(item);
            });
        } else if (selType == <已隐藏>) {
            $(".easyNum").each(function () {
                var selectNum = isNaN(parseInt($(this).val())) ? <已隐藏> : parseInt($(this).val());
                if (selectNum == <已隐藏>) {
                    return;
                }
                var sum = isNaN(parseInt($(this).next().text())) ? <已隐藏> : parseInt($(this).next().text());
                if (sum == <已隐藏>) {
                    return;
                }
                if (selectNum > sum) {
                    selectNum = sum;
                }
                questionNum = parseInt(selectNum) + parseInt(questionNum);

                var easy = $(this).attr("data");
                var item = {"selectNum" : parseInt(selectNum), "easy" : parseInt(easy)};
                selectEasy.push(item);
            });
        } else if (selType == 4) {
            $('.selectlione[data="4"]').find(".topicNum").each(function () {
                var selectNum = isNaN(parseInt($(this).val())) ? <已隐藏> : parseInt($(this).val());
                if (selectNum == <已隐藏>) {
                    return true;
                }
                var sum = isNaN(parseInt($(this).next().text())) ? <已隐藏> : parseInt($(this).next().text());
                if (sum == <已隐藏>) {
                    return true;
                }
                if (selectNum > sum) {
                	$(this).val('');
                	 return true;
                }
                questionNum = parseInt(selectNum) + parseInt(questionNum);
                var topicId = $(this).attr("name");
                var item = {"selectNum" : parseInt(selectNum), "topicId" : parseInt(topicId)};
                selectTopics.push(item);
            });
        } else if (selType == 5) {
            $(".labelNum").each(function () {
                var selectNum = parseInt($(this).val(), <已隐藏><已隐藏>) || <已隐藏>;
                if (selectNum === <已隐藏>) {
                    return true;
                }

                var sum = parseInt($(this).data("count"), <已隐藏><已隐藏>) || <已隐藏>;
                if (sum === <已隐藏>) {
                    return true;
                }

                if (selectNum > sum) {
                    $(this).val('');
                    return true;
                }

                questionNum = selectNum + questionNum;

                var labelId = $(this).data("label");
                var item = {"selectNum": parseInt(selectNum), "labelId": parseInt(labelId)};
                selectLabels.push(item);
            });
        }
    }else {
    	selType = $(".checkWrong").find(".wrong_checked").attr('data') || <已隐藏>;
        questionNum = $("#wQuestionSelect").val();
        // 错题回顾-按知识点选题子选项激活时按知识点配额抽题
        if (selType == <已隐藏> && $("#selfTestWrongQuestionByTopic").val() === "true"
                && $(".wrongTopicOptions .grade_check[wrongchecktype='<已隐藏>已隐藏>']").hasClass("grade_checked")) {
            var wrongTopicSum = <已隐藏>;
            $(".wrongTopicPanel").find(".topicNum").each(function () {
                var selectNum = isNaN(parseInt($(this).val())) ? <已隐藏> : parseInt($(this).val());
                if (selectNum == <已隐藏>) {
                    return true;
                }
                var sum = isNaN(parseInt($(this).next().text())) ? <已隐藏> : parseInt($(this).next().text());
                if (sum == <已隐藏>) {
                    return true;
                }
                if (selectNum > sum) {
                	$(this).val('');
                	return true;
                }
                wrongTopicSum = parseInt(selectNum) + parseInt(wrongTopicSum);
                var topicId = $(this).attr("name");
                var item = {"selectNum" : parseInt(selectNum), "topicId" : parseInt(topicId)};
                selectTopics.push(item);
            });
            if (selectTopics.length == <已隐藏>) {
                $.toast({type: 'failure', content: "请填写知识点抽题数量"});
                return;
            }
            questionNum = wrongTopicSum;
        }
     	if(selType == <已隐藏>){
    		 var  recommendNumLimit = <已隐藏><已隐藏><已隐藏>;
    		if(questionNum > recommendNumLimit){
    			 $.toast({type: 'failure', content: '“举一反三”自测的题目数量不能大于' + recommendNumLimit});
    		        return;
    		}
    		var recommendMode =  $(".recommendAmount .Amount_check .amount_checked").attr('data');
    		var recommendEasy =  $(".facilityValue .Amount_check .amount_checked").attr('data');
    		recommendSet.mode = recommendMode;
    		recommendSet.easy = recommendEasy;
    	}
    }

    var examTime = $("#examTime").val();
    if(questionNum ==<已隐藏>) {
        $.toast({type: 'failure', content: "请输入自测的题目数量"});
        return;
    }

    if(parseInt(questionNum) > parseInt(maxSelfQueNum)) {
        $.toast({type: 'failure', content: "抽题数量不能大于"+maxSelfQueNum+"道"});
        return;
    }
    
  var selftestMode = $('.grade-click.graded').attr('data') || <已隐藏>;
  if(selftestMode == <已隐藏>){
	    if(examTime == <已隐藏>) {
	        $.toast({type: 'failure', content: "请输入考试自测时间"});
	        return;
	    }
	    if(examTime > 999999) {
	        $.toast({type: 'failure', content: "考试自测时间超出范围"});
	        return;
	    }
  }

    var courseId =$("#courseId").val();
    var classId =$("#classId").val();
    var cpi = $("#cpi").val();
    var doNoRepeat = $("#doNoRepeat").prop("checked");


    $.ajax({
        type: "post",
        dataType: "json",
        url: _HOST_CP<已隐藏>_ + "/mooc<已隐藏>已隐藏>/exam/create-self-test",
        data: {
            "courseId": courseId,
            "classId" : classId,
            "cpi" : cpi,
            "createType":createType,
            "limitTime": examTime,
            "openc" : openc,
            "questionNum" :questionNum,
            "selectType":selType,
            "selectDirs":JSON.stringify(selectDirs),
            "selectTypes":JSON.stringify(selectTypes),
            "selectEasy":JSON.stringify(selectEasy),
            "selectTopics":JSON.stringify(selectTopics),
            "selectLabels":JSON.stringify(selectLabels),
            "doNoRepeat":doNoRepeat,
            "title":title,
            "selftestMode":selftestMode,
            "recommendSet":JSON.stringify(recommendSet),
            "zykCourseId": zykCourseId,
            "zykEnc": zykEnc
        },

        success: function (json) {
            if(json.status){
            	   // hideCreateDiv();
            	    $("#createExamId").hide();
                    resetPublicQuestion();
            	    setTimeout(function(){
		                var taskId = json.taskId;
		                $('#taskId').val(taskId);
		            	showTaskPop(taskId);
            	    },<已隐藏><已隐藏><已隐藏>);
            }else {
                    $.toast({type: 'failure', content: json.msg});
            }
        },
        error:function () {
            $.toast({type: 'failure', content: '创建失败'});
        }
    });
}

$(function() {
	$('.ranktip').hover(function() {
		$(this).find('.tipsCon').addClass('tipsConHover');
		var answerId = $(this).attr('data');
		if(answerId <已隐藏>= <已隐藏>){
			return;
		}
		if($(this).find('.rank').text() != '*'){
			return;
		}
		getExamRank(answerId);
	}, function() {
		$(this).find('.tipsCon').removeClass('tipsConHover');
	});

    $("#qbankSelect").on("click",".file_arrow",function(){
        if($(this).hasClass("file_arrow_down")){
            $(this).removeClass("file_arrow_down")
            $(this).parent().next().hide();
        }else{
            $(this).addClass("file_arrow_down")
            $(this).parent().next().show();
        }
    })
});

function getExamRank(answerId) {
    var courseId = $("#courseId").val();
    var classId = $("#classId").val();
    var cpi = $("#cpi").val();
    $.ajax({
        type: "get",
        dataType: "json",
        url: _HOST_CP<已隐藏>_ + "/exam/test/myExamRank",
        data: {
            "classId": classId,
            "courseId": courseId,
            "answerId": answerId,
            "cpi": cpi
        },
        success: function (data) {
            if (data.status) {
            	var rankText = data.examRank + '/' + data.studengCount;
            	$('.ranktip .rank').text(rankText);
            } else {
                $.toast({type: 'failure', content: '获取排名失败'});
            }
        },
        error: function (data) {
        	$.toast({type: 'failure', content: '获取排名失败，稍候重试'});
        }
    });
}

$(function() {
	$('.examTipsBtn').click(function() {
		var examTips = $(this).prev().text();
		var examTips = $('#examTipsPop .popWord').text(examTips);
		$('#examTipsPop').fullFadeIn();
		event.stopPropagation();
	});
	$('.insightBtn').click(function(event) {
		event.stopPropagation();
	});

    $("#doNoRepeat").click(function(){
        var type = $(".grade .grade_checked").attr("type");
        if (type == <已隐藏>) {
            var data = $("#select-Type").attr("data");
            selectlione(data);
        } else {
        	var selType= $(".checkWrong").find(".wrong_checked").attr('data');
        	if(selType == <已隐藏>){
        		if(!checkDoNoRepeatControl()){
        			$("#doNoRepeat").prop("checked",false);
        			return;
        		}
        	}
            initCreateDiv(type)
        }
        // 错题知识点树已加载时同步刷新计数（doNoRepeat 影响可抽错题数，避免切回按知识点时展示过期计数）
        if ($("#wrongTopicSelect").children().length > <已隐藏>) {
            loadWrongTopicTree();
        }
    })
});

function checkDoNoRepeatControl(doNoRepeat){
    if((doNoRepeat || $("#doNoRepeat").prop("checked")) && $(".grade .grade_checked").attr("type") == <已隐藏> && $(".checkWrong").find(".wrong_checked").attr('data') == <已隐藏>){
		   $.toast({type: 'notice', content: '“举一反三”不支持设置“自测仅抽取未做过的题目”'});
		   return false;
	  }
	  return true;
   }


function MoveFixed(){
    $('.popMove').css({top:function(){
            return ($(window).height()-$(this).height())/<已隐藏>;
        },left:function(){
            return ($(window).width()-$(this).width())/<已隐藏>;
        }
    });
}

function startSelfTest() {
    if ($("#selfTestWrongQuesRecommend").val() === "true") {
        checkSelfTestRecommend();
    }
    showCreateDiv();
}

function checkSelfTestRecommend() {
    var courseId = $("#courseId").val();
    var classId = $("#classId").val();
    var cpi = $("#cpi").val();
    $.ajax({
        type: "get",
        dataType: "json",
        url: _HOST_CP<已隐藏>_ + "/mooc<已隐藏>已隐藏>/exam/self-recommend",
		timeout: <已隐藏><已隐藏><已隐藏><已隐藏>,
        data: {
            "courseId": courseId,
            "classId": classId,
            "cpi": cpi
        },
        success: function (json) {
            if(json.status && json.recommend) {
			   $('.recommend_mode').show();
			   $('.norecommend_mode').hide();
			   var recommendMode = $('#recommend_mode').jqote();
			   $('#norecommend_mode').replaceWith(recommendMode);
			}
        }
    });
}

// 错题回顾-子选项切换：<已隐藏>已隐藏> 随机抽题（线上原样） <已隐藏>已隐藏> 按知识点选题
function selectWrongMode(type) {
    if ($(".wrongTopicOptions").length == <已隐藏>) {
        return;
    }
    $(".wrongTopicOptions .grade_check").removeClass("grade_checked");
    $(".wrongTopicOptions .grade_check[wrongchecktype='" + type + "']").addClass("grade_checked");
    if (type == <已隐藏>) {
        $(".wrongRandomMode").hide();
        $(".wrongTopicPanel").show();
        if ($("#wrongTopicSelect").children().length == <已隐藏>) {
            loadWrongTopicTree();
        }
    } else {
        $(".wrongRandomMode").show();
        $(".wrongTopicPanel").hide();
    }
}

$(document).on('click', '.wrongTopicOptions li', function () {
    var type = $(this).find(".grade_check").attr("wrongchecktype");
    if (type !== undefined) {
        selectWrongMode(type);
    }
});

// 错题回顾-按知识点抽题：加载错题知识点树
function loadWrongTopicTree() {
    var rate = $("#wrongTopicRateInput").val() || '';
    $.ajax({
        type: "get",
        url: _HOST_CP<已隐藏>_ + "/exam/selftest-wrongtopic",
        data: {
            "isPc": true,
            "courseId": $("#courseId").val(),
            "classId": $("#classId").val(),
            "cpi": $("#cpi").val(),
            "rate": rate || -<已隐藏>,
            "doNoRepeat": $("#doNoRepeat").prop("checked")
        },
        success: function (result) {
            var html = $('#wrongTopicQuesTpl').jqote({"content": result, "rate": rate});
            $('#wrongTopicSelect').html(html);
        }
    });
}

$(document).on('click', '#wrongTopicSelect .icon-arrowRight', function () {
    if ($(this).hasClass("icon-show")) {
        $(this).removeClass("icon-show");
        $(this).parent().parent().next("ul").hide();
    } else {
        $(this).addClass("icon-show");
        $(this).parent().parent().next("ul").show();
    }
});

function continuePreviousSelfTest() {
    var selfTestCheckPop = $("#selfTestCheckPop");
    if (previousSelfTaskId == null || previousSelfTaskId <已隐藏>= <已隐藏>) {
        selfTestCheckPop.fadeOut();
		startSelfTest();
		return;
    }
    $('#taskId').val(previousSelfTaskId);
    showTaskPop(previousSelfTaskId);
    selfTestCheckPop.fadeOut();
    previousSelfTaskId = null;
}

function cancelAndCreate() {
    var selfTestCheckPop = $("#selfTestCheckPop");
    if (previousSelfTaskId == null || previousSelfTaskId <已隐藏>= <已隐藏>) {
        selfTestCheckPop.fadeOut();
		startSelfTest();
		return;
    }
    var courseId = $("#courseId").val();
    var classId = $("#classId").val();
    var cpi = $("#cpi").val();
    $.ajax({
        type: "post",
        dataType: "json",
        url: _HOST_CP<已隐藏>_ + "/mooc<已隐藏>已隐藏>/exam/cancel-pending-self-task?courseId=" + courseId + "&classId=" + classId + "&cpi=" + cpi + "&excludeIds=" + previousSelfTaskId,
		timeout: <已隐藏><已隐藏><已隐藏><已隐藏>,
		success: function (data) {
			startSelfTest();
		},
        error: function () {
            $.toast({type: 'failure', time: 5<已隐藏><已隐藏><已隐藏>, content: '网络错误!'});
        },
        complete: function () {
            previousSelfTaskId = null;
        }
    });
    selfTestCheckPop.fadeOut();
}


function checkPendingSelfTask() {
	if (checkPendingLock === <已隐藏>) {
		return;
    }
    previousSelfTaskId = null;
    checkPendingLock = <已隐藏>;
    if ($("#allowMultiplePendingSelfTask").val() === "true") {
        try {
            startSelfTest();
        } catch (e) {
            console.log(e);
        }
        checkPendingLock = <已隐藏>;
    } else {
        var startSelfTestId = $("#startSelfTestId");
        startSelfTestId.addClass("disableClick");
        var courseId = $("#courseId").val();
        var classId = $("#classId").val();
        var cpi = $("#cpi").val();
        var checkTimeout = setTimeout(function () {
            checkPendingLock = <已隐藏>;
            startSelfTestId.removeClass("disableClick");
		}, <已隐藏>5<已隐藏><已隐藏>);
        $.ajax({
            type: "get",
            dataType: "json",
            url: _HOST_CP<已隐藏>_ + "/mooc<已隐藏>已隐藏>/exam/check-pending-self-task",
			timeout: <已隐藏><已隐藏><已隐藏><已隐藏>,
            data: {
                "courseId": courseId,
                "classId": classId,
                "cpi": cpi
            },
			success: function (data) {
				if (data.status) {
					var pendingTaskId = data["pendingTaskId"];
					if (pendingTaskId !== undefined && pendingTaskId > <已隐藏>) {
						previousSelfTaskId = pendingTaskId;
						$("#selfTestCheckPop").fadeIn();
						MoveFixed();
						return;
					}
				}
				startSelfTest();
			},
            error: function () {
                startSelfTest();
                $.toast({type: 'failure', time: 5<已隐藏><已隐藏><已隐藏>, content: '网络错误!'});
            },
            complete: function () {
                checkPendingLock = <已隐藏>;
                clearTimeout(checkTimeout);
                startSelfTestId.removeClass("disableClick");
            }
        });
    }
}

var showPublicQuestionBankLock = <已隐藏>;
function showPublicQuestionBank() {
    var data = $("#publicQuestionBtn").attr("data") || <已隐藏>;
    if (data == <已隐藏>) {
        return;
    }

    if (showPublicQuestionBankLock == <已隐藏>) {
        return;
    }
    showPublicQuestionBankLock = <已隐藏>;

    var courseId = $("#courseId").val();
    var classId = $("#classId").val();
    var cpi = $("#cpi").val();

    $.ajax({
        type: "get",
        url: _HOST_CP<已隐藏>_ + "/mooc<已隐藏>已隐藏>/exam/public-question-bank/course",
        data: {
            "courseId": courseId,
            "classId": classId,
            "cpi": cpi
        },
        success: function (data) {
            $(".publicQuestionBank").html(data);
            $("#publicQuestionBtn").attr("data", <已隐藏>);
        },
        complete: function () {
            showPublicQuestionBankLock = <已隐藏>;
        }
    });
}

function resetPublicQuestion() {
    $("#publicQuestionBtn").attr("data", <已隐藏>);
    $(".publicQuestionBank").html("");
}
