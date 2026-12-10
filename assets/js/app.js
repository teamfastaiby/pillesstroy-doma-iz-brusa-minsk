(function(){
  "use strict";
  var $=function(s,c){return (c||document).querySelector(s)};
  var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var WA="375291887719";
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var els=$$(".rv");
  if("IntersectionObserver" in window && els.length){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } });
    },{rootMargin:"0px 0px -8% 0px",threshold:.06});
    els.forEach(function(e){io.observe(e)});
  } else { els.forEach(function(e){e.classList.add("in")}); }

  var mn=$(".mnav"), bg=$(".bg"), mc=$(".mclose");
  if(bg&&mn) bg.addEventListener("click",function(){mn.classList.add("on")});
  if(mc&&mn) mc.addEventListener("click",function(){mn.classList.remove("on")});
  $$(".mnav a").forEach(function(a){a.addEventListener("click",function(){mn&&mn.classList.remove("on")})});

  /* параллакс героя */
  var hf=$(".hero__fig img");
  if(hf && !reduce){
    var raf=false;
    window.addEventListener("scroll",function(){
      if(raf) return; raf=true;
      requestAnimationFrame(function(){
        var r=hf.parentElement.getBoundingClientRect();
        if(r.bottom>-100 && r.top<window.innerHeight+100){
          var p=Math.max(-1,Math.min(1,(window.innerHeight-r.top)/(window.innerHeight+r.height)-.5));
          hf.style.transform="translate3d(0,"+(p*-46).toFixed(1)+"px,0) scale(1.02)";
        }
        raf=false;
      });
    },{passive:true});
  }

  /* сечение бруса */
  var brus=$("#brus");
  if(brus){
    var data={
      "100×150":{w:100,h:150,use:"Перегородки, беседки, каркасные элементы"},
      "145×145":{w:145,h:145,use:"Бани, беседки, дома до двух этажей"},
      "190×190":{w:190,h:190,use:"Дома постоянного проживания, большие пролёты"},
      "200×200":{w:200,h:200,use:"Дома с широкими пролётами и вторым светом"}
    };
    var pick=function(k){
      var d=data[k];
      $$("#brus .brus__sizes button").forEach(function(b){ b.classList.toggle("on",b.getAttribute("data-s")===k); });
      $("#brSize").textContent=k.replace("×"," × ")+" мм";
      $("#brUse").textContent=d.use;
      $("#brMass").textContent=(d.w*d.h/1000000*550).toFixed(1).replace(".",",")+" кг / м";
      var W=250, pad=26, sc=Math.min((W-pad*2)/200,(W-pad*2)/200);
      var w=d.w*sc, h=d.h*sc, x=(W-w)/2, y=(W-h)/2;
      var svg=$("#brSvg");
      svg.querySelector("#brRect").setAttribute("x",x); svg.querySelector("#brRect").setAttribute("y",y);
      svg.querySelector("#brRect").setAttribute("width",w); svg.querySelector("#brRect").setAttribute("height",h);
      svg.querySelector("#brG1").setAttribute("x",x); svg.querySelector("#brG1").setAttribute("y",y+h*0.34);
      svg.querySelector("#brG1").setAttribute("width",w);
      svg.querySelector("#brG2").setAttribute("x",x); svg.querySelector("#brG2").setAttribute("y",y+h*0.66);
      svg.querySelector("#brG2").setAttribute("width",w);
      svg.querySelector("#brW").setAttribute("x",x+w/2); svg.querySelector("#brW").setAttribute("y",y-9);
      svg.querySelector("#brW").textContent=d.w;
      svg.querySelector("#brH").setAttribute("x",x+w+10); svg.querySelector("#brH").setAttribute("y",y+h/2+4);
      svg.querySelector("#brH").textContent=d.h;
      $("#brSum").textContent="Профилированный брус "+k.replace("×"," × ")+" мм";
    };
    $$("#brus .brus__sizes button").forEach(function(b){
      b.addEventListener("click",function(){ pick(b.getAttribute("data-s")); });
    });
    pick("145×145");
  }

  /* смета */
  var est=$("#est");
  if(est){
    var st={type:"Дом",area:120,items:{}};
    var draw=function(){
      $("#eType").textContent=st.type;
      $("#eArea").textContent=st.area+" м²";
      $("#eAreaV").textContent=st.area;
      var list=Object.keys(st.items).filter(function(k){return st.items[k]});
      $("#eItems").textContent=list.length?list.join(", "):"не выбрано";
      var floors = st.type==="Дом" ? (st.area>140?"1–2 этажа":"1 этаж") : (st.type==="Баня"?"1 этаж":"открытая");
      $("#eFloors").textContent=floors;
      var kit = st.type==="Дом" ? "стены, перекрытия, стропильная система" : st.type==="Баня" ? "стены, перекрытия, парилка" : "каркас, обвязка, кровля";
      $("#eKit").textContent=kit;
      $("#eSum").textContent=st.type+" · "+st.area+" м²";
    };
    $$("#est .chips").forEach(function(box){
      box.addEventListener("click",function(e){
        var b=e.target.closest("button"); if(!b) return;
        $$("button",box).forEach(function(o){o.classList.remove("on")});
        b.classList.add("on");
        st.type=b.getAttribute("data-v");
        if(st.type==="Беседка" && st.area>60){ st.area=30; $("#eRange").value=30; }
        draw();
      });
    });
    var rg=$("#eRange");
    if(rg) rg.addEventListener("input",function(){ st.area=parseInt(rg.value,10); draw(); });
    $$("#est .checks input").forEach(function(c){
      c.addEventListener("change",function(){
        st.items[c.getAttribute("data-v")]=c.checked;
        c.parentElement.classList.toggle("on",c.checked);
        draw();
      });
    });
    var go=$("#eGo");
    if(go) go.addEventListener("click",function(){
      var list=Object.keys(st.items).filter(function(k){return st.items[k]});
      var lines=["Заявка с сайта — ПилЛесСтрой, дома из профилированного бруса.",
        "Объект: "+st.type,
        "Площадь: "+st.area+" м²",
        "Дополнительно: "+(list.length?list.join(", "):"не выбрано"),
        "Нужен проект и расчёт стоимости."];
      window.open("https://wa.me/"+WA+"?text="+encodeURIComponent(lines.join("\n")),"_blank");
    });
    draw();
  }

  /* форма */
  var f=$("form[data-wa]");
  if(f){
    f.addEventListener("submit",function(e){
      e.preventDefault();
      var v=function(n){var el=f.querySelector('[name="'+n+'"]');return el?String(el.value||"").trim():""};
      var lines=["Заявка с сайта — ПилЛесСтрой, дома из профилированного бруса."];
      if(v("name")) lines.push("Имя: "+v("name"));
      if(v("phone")) lines.push("Телефон: "+v("phone"));
      if(v("kind")) lines.push("Что строим: "+v("kind"));
      if(v("area")) lines.push("Площадь: "+v("area"));
      if(v("place")) lines.push("Участок: "+v("place"));
      if(v("msg")) lines.push("Комментарий: "+v("msg"));
      window.open("https://wa.me/"+WA+"?text="+encodeURIComponent(lines.join("\n")),"_blank");
    });
  }
})();
