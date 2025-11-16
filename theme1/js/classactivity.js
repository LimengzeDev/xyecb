var flow;
$(function () {
    //注意：选项卡 依赖 element 模块，否则无法进行功能性操作
    layui.use(['flow', 'layer'], function () {
        var layer = layui.layer;
        flow = layui.flow;
        getFeaturedActivities();
        getCLassHonors();
        RedirectTimer(30000);
        ValidateLogin();
    });

})

// 获取班级风采
function getFeaturedActivities() {
    $.ajax({
        type: "get",
        url: url + '/api/ecb/api.ashx?action=getFeaturedActivities&type=ClassInfo',
        data: { "id": classid ,"top":0},
        success: function (msg) {
            if (msg.code) {
                $(".classActivity .layui-timeline").empty();
                $.each(msg.data, function (i, n) {
                    var item = $("<li class='layui-timeline-item'><i class='layui-icon layui-timeline-axis'></i><div class='layui-timeline-content layui-text'><h3 class='layui-timeline-title'></h3><div class='Content'><ul></ul></div></div></li>");
                    item.find(".layui-timeline-title").html(i);
                    $.each(n, function () {
                        if (this.FilePath) {
                            var li = $("<li><a><img /></a></li>");
                            var t = new Date().getTime();
                            li.find("img").attr("src", "images/loading.gif").attr("lay-src", webUrl + this.FilePath).attr("layer-src", webUrl + this.FilePath);
                            li.find("a").attr("href", $.getThumbPath(webUrl + this.FilePath)).attr("data-caption", "班级风采:   " + this.Name + "(" + i + ")");
                            item.find(".Content ul").append(li);
                        }
                    })
                    item.find(".Content ul").append("<div class='cb'></div>");
                    $(".classActivity  .layui-timeline").append(item);
                    flow.lazyimg({ scrollElem: ".classActivity", elem: ".classActivity img" });
                })
            }
            //layer.photos({
            //    photos: '.classActivity', anim: 5, shade: [0.5]
            //});
            baguetteBox.run('.classActivity');
        }
    });
};
// 获取班级荣誉
function getCLassHonors() {
    $.ajax({
        type: "get",
        url: url + '/api/ecb/api.ashx?action=getCLassHonors&type=ClassInfo',
        data: { "id": classid, "top": 0,"pageSize":20 },
        success: function (msg) {
            if (msg.code) {
                $(".classHoner ul").empty();
                $.each(msg.data, function () {
                    if (this.FilePath) {
                        var li = $("<li><a><img /></a></li>");
                        var t = new Date().getTime();
                        li.find("img").attr("src", "images/loading.gif").attr("lay-src", webUrl + this.FilePath).attr("layer-src", webUrl + this.FilePath);
                        li.find("a").attr("href",$.getThumbPath( webUrl + this.FilePath)).attr("data-caption", "班级荣誉:   " + this.AwardsName + "(" + new Date(this.AwardsDate).Format("yyyy-MM-dd") + ")");
                        $(".classHoner ul").append(li);
                    }
                })
                $(".classHoner ul").append("<div class='cb'></div>");
                flow.lazyimg({ scrollElem: ".classHoner", elem: ".classHoner img" });
            }
            //layer.photos({
            //    photos: '.classHoner', anim: 5, shade: [0.5]
            //});
            baguetteBox.run('.classHoner');
        }
    });
};