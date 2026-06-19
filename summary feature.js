// ═══════════════════════════════════════════════════════════
// أضف هذا CSS داخل <style> في الملف
// ═══════════════════════════════════════════════════════════
/*
.summary-overlay{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:999;
  display:flex;align-items:flex-end;justify-content:center;}
.summary-overlay.hidden{display:none;}
.summary-box{background:white;border-radius:20px 20px 0 0;width:100%;max-width:720px;
  max-height:85vh;overflow-y:auto;padding:20px 16px 32px;}
.summary-title{font-size:17px;font-weight:800;color:#0F6E56;text-align:right;margin-bottom:4px;}
.summary-sub{font-size:12px;color:#5f5e5a;text-align:right;margin-bottom:16px;}
.summary-pass{text-align:center;padding:30px 0;}
.summary-pass-icon{font-size:56px;margin-bottom:8px;}
.summary-pass-txt{font-size:16px;font-weight:800;color:#0F6E56;}
.summary-sec{margin-bottom:14px;}
.summary-sec-title{font-size:12px;font-weight:800;color:#5f5e5a;text-align:right;
  margin-bottom:6px;padding-right:8px;border-right:3px solid #d3d1c7;}
.summary-item{display:flex;align-items:flex-start;gap:8px;padding:8px 10px;
  border-radius:8px;margin-bottom:4px;text-align:right;}
.summary-item.crit{background:#FAEEDA;}
.summary-item.req{background:#FCEBEB;}
.summary-item-dot{font-size:14px;flex-shrink:0;margin-top:1px;}
.summary-item-txt{font-size:12px;line-height:1.5;flex:1;}
.summary-item-tag{font-size:10px;font-weight:700;padding:1px 6px;border-radius:8px;
  white-space:nowrap;flex-shrink:0;margin-top:2px;}
.summary-close{width:100%;background:#0F6E56;color:white;border:none;border-radius:12px;
  padding:14px;font-size:15px;font-weight:700;cursor:pointer;margin-top:16px;
  font-family:'Segoe UI',Tahoma,Arial,sans-serif;touch-action:manipulation;}
*/

// ═══════════════════════════════════════════════════════════
// أضف هذا HTML قبل </div><!-- /app --> في الملف
// ═══════════════════════════════════════════════════════════
/*
<div class="summary-overlay hidden" id="summaryOverlay">
  <div class="summary-box">
    <div class="summary-title">ملخص الفحص</div>
    <div class="summary-sub" id="summarySubtitle"></div>
    <div id="summaryContent"></div>
    <button class="summary-close" onclick="closeSummary()">إغلاق</button>
  </div>
</div>
*/

// ═══════════════════════════════════════════════════════════
// استبدل دالة updProg الموجودة بهذه
// ═══════════════════════════════════════════════════════════

function updProg(){
  var tot=0, dn=0;
  CL_SECS.forEach(function(sec){
    var idx=0;
    sec.g.forEach(function(grp){
      grp.i.forEach(function(){
        tot++;
        if(ST['s'+sec.n+'_'+idx]) dn++;
        idx++;
      });
    });
  });
  var pct=tot?Math.round(dn/tot*100):0;
  document.getElementById('pFill').style.width=pct+'%';
  document.getElementById('pCount').textContent=dn+' / '+tot;

  // لما يكتمل الفحص — افتح الملخص تلقائياً
  if(tot>0 && dn===tot){
    showSummary();
  }
}

// ═══════════════════════════════════════════════════════════
// أضف هذه الدوال الجديدة
// ═══════════════════════════════════════════════════════════

function showSummary(){
  var missed_crit=[], missed_req=[];

  CL_SECS.forEach(function(sec){
    var idx=0;
    sec.g.forEach(function(grp){
      grp.i.forEach(function(item){
        var key='s'+sec.n+'_'+idx;
        if(!ST[key]){
          var entry={sec:sec.t, txt:item.t, k:item.k};
          if(item.k==='crit') missed_crit.push(entry);
          else if(item.k==='req') missed_req.push(entry);
        }
        idx++;
      });
    });
  });

  var h='';

  // لو كل شيء مؤشر
  if(missed_crit.length===0 && missed_req.length===0){
    document.getElementById('summarySubtitle').textContent='تم تأشير جميع البنود';
    h='<div class="summary-pass">';
    h+='<div class="summary-pass-icon">✅</div>';
    h+='<div class="summary-pass-txt">اكتمل الفحص بدون مخالفات</div>';
    h+='</div>';
    document.getElementById('summaryContent').innerHTML=h;
    document.getElementById('summaryOverlay').classList.remove('hidden');
    return;
  }

  // عدد المخالفات
  var total_missed = missed_crit.length + missed_req.length;
  document.getElementById('summarySubtitle').textContent=
    'بنود غير مؤشرة: '+total_missed+
    (missed_crit.length?' — منها '+missed_crit.length+' حرجة':'');

  // البنود الحرجة أولاً
  if(missed_crit.length){
    h+='<div class="summary-sec">';
    h+='<div class="summary-sec-title">🔴 بنود حرجة — تستوجب رفضاً فورياً</div>';
    missed_crit.forEach(function(e){
      h+='<div class="summary-item crit">';
      h+='<div class="summary-item-dot">⚠</div>';
      h+='<div class="summary-item-txt">'+e.txt+'<br><span style="font-size:10px;color:#854F0B;">'+e.sec+'</span></div>';
      h+='</div>';
    });
    h+='</div>';
  }

  // البنود الإلزامية
  if(missed_req.length){
    h+='<div class="summary-sec">';
    h+='<div class="summary-sec-title">🟠 بنود إلزامية — تصحيح قبل الإفراج</div>';
    missed_req.forEach(function(e){
      h+='<div class="summary-item req">';
      h+='<div class="summary-item-dot">●</div>';
      h+='<div class="summary-item-txt">'+e.txt+'<br><span style="font-size:10px;color:#A32D2D;">'+e.sec+'</span></div>';
      h+='</div>';
    });
    h+='</div>';
  }

  document.getElementById('summaryContent').innerHTML=h;
  document.getElementById('summaryOverlay').classList.remove('hidden');
}

function closeSummary(){
  document.getElementById('summaryOverlay').classList.add('hidden');
}
