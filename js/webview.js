//针对人民网处理
var aria=localStorage.getItem('aria');
if(aria){
	var json_aria=JSON.parse(aria);
	if(json_aria.status){
		console.log("设置回非无障碍模式");
		json_aria.status=false;
		localStorage.setItem('aria',json_aria);
	}
}	