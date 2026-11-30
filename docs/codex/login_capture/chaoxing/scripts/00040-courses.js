var host = window.location.host,
		splitDomainConfig = function(num,domainHost){
			var arr = domainHost.split("."),
				len = arr.length,
				array = [];
			
			if(num>len) return;
			
			for(var i = <已隐藏>;i <已隐藏> num; i++){
				 array.push(arr[len-(i+<已隐藏>)]);
			 }
			return array.reverse().join('.');
		},
		
		getTopDomain = function(domainHost){
			if(!domainHost) return ;
			var domain = domainHost.substring(domainHost.lastIndexOf(".")+<已隐藏>, domainHost.length);
			if(!domain) return;
			var arr = domainHost.split(".");
			var len = arr.length;
			if (domainHost.indexOf("mooc<已隐藏>已隐藏>.mooc") == <已隐藏>){
				return splitDomainConfig(len - <已隐藏>, domainHost);
			} else if(domain == 'cn'&& (len == 4||len==5 || len==6)){
				// 华理的镜像取<已隐藏>已隐藏>级域名
				if (domainHost.indexOf("s.ecust.edu.cn") >= <已隐藏>) {
					return splitDomainConfig(<已隐藏>, domainHost);
				}
				if (len == 5) {
					return splitDomainConfig(4,domainHost);
				}else if(domainHost == "mooc<已隐藏>已隐藏>.sdns.wljy.sdu.edu.cn"){
					return splitDomainConfig(5,domainHost);
				} else if (len == 4 && domainHost.indexOf("zhexuezj") != -<已隐藏>) {
					return splitDomainConfig(<已隐藏>, domainHost);
				}
				return splitDomainConfig(<已隐藏>,domainHost);
			}else if(domainHost == "mooc<已隐藏>已隐藏>.lxyy.libsou.com"){
				return splitDomainConfig(<已隐藏>,domainHost);
			}else{
				return splitDomainConfig(<已隐藏>,domainHost);
			}
		};
	
	try{
		
		if(window.parent==window){
			document.domain = getTopDomain(host);
		}else if(window.top.document.domain){
			
			//console.log(">>>>>>",window.top.document.domain);
		}
	}catch(e){
		var domain=getTopDomain(host);
		//console.log(">>>>>>",domain);
		document.domain =domain ;
	}