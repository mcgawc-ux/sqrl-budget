import { useState, useEffect, useRef } from "react";

const FONT_LINK = `https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=DM+Mono:wght@300;400;500&display=swap`;

const FULL_LOGO = "/full-logo.png";
const ICON_LOGO = "/dashboard-icon.png";

// ─── Splash Screen ────────────────────────────────────────────────────────────
function SplashScreen({ onDone }) {
  const [fading, setFading] = useState(false);
  useEffect(() => {
    const t1 = setTimeout(() => setFading(true), 1600);
    const t2 = setTimeout(() => onDone(), 2100);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);
  return (
    <div style={{
      position:"fixed", inset:0, background:"#F5F1EB",
      display:"flex", alignItems:"center", justifyContent:"center",
      zIndex:9999, transition:"opacity 0.5s ease",
      opacity: fading ? 0 : 1, pointerEvents:"none",
    }}>
      <img src={FULL_LOGO} alt="SQRL" style={{
        width:"54%", maxWidth:240,
        opacity: fading ? 0 : 1,
        transition:"opacity 0.4s ease",
      }}/>
    </div>
  );
}


// ─── Onboarding ───────────────────────────────────────────────────────────────
const ONBOARDING_STEPS = [
  {
    key: "welcome",
    title: "Welcome to SQRL",
    body: "A calm, simple budgeting tool. No accounts, no cloud — just your money, on your device.",
    cta: "Get started",
  },
  {
    key: "how",
    title: "How it works",
    body: "Create budget categories — like Groceries or Dining — set an amount, and track spending as you go. Budgets reset on your schedule.",
    cta: "Got it",
  },
  {
    key: "rollover",
    title: "Rollover budgets",
    body: "Unspent money carries forward to the next period automatically. Overspend and it comes out of the next period too.",
    cta: "Nice",
  },
  {
    key: "setup",
    title: "Create your first category",
    body: "Let's set up a budget category together. You can always add more later.",
    cta: "Create a category",
    isCta: true,
  },
];

function OnboardingScreen({ onDone, onCreateCategory }) {
  const [step, setStep] = useState(0);
  const [fading, setFading] = useState(false);
  const current = ONBOARDING_STEPS[step];
  const isLast = step === ONBOARDING_STEPS.length - 1;

  function advance() {
    if (isLast) { onCreateCategory(); onDone(); return; }
    setFading(true);
    setTimeout(() => { setStep(s => s + 1); setFading(false); }, 200);
  }

  return (
    <div style={{
      position:"fixed", inset:0, background:"#F5F1EB", zIndex:9998,
      display:"flex", flexDirection:"column", alignItems:"center",
      justifyContent:"space-between", padding:"72px 36px 56px",
    }}>
      {/* Logo */}
      <img src={FULL_LOGO} alt="SQRL" style={{width:"54%", maxWidth:240, opacity:0.9}}/>

      {/* Content */}
      <div style={{
        textAlign:"center", opacity: fading?0:1,
        transition:"opacity 0.2s ease", width:"100%",
      }}>
        <div style={{
          fontSize:24, fontWeight:600, color:"#1A1A1A",
          letterSpacing:"-0.02em", marginBottom:16, lineHeight:1.2,
        }}>
          {current.title}
        </div>
        <div style={{
          fontSize:15, fontWeight:400, color:"#666",
          lineHeight:1.65, letterSpacing:"-0.01em", maxWidth:300, margin:"0 auto",
        }}>
          {current.body}
        </div>
      </div>

      {/* Bottom */}
      <div style={{width:"100%"}}>
        {/* Step dots */}
        <div style={{display:"flex", justifyContent:"center", gap:6, marginBottom:28}}>
          {ONBOARDING_STEPS.map((_,i) => (
            <div key={i} style={{
              width: i===step?20:6, height:6, borderRadius:3,
              background: i===step?"#1A1A1A":"#D6D0C8",
              transition:"all 0.3s ease",
            }}/>
          ))}
        </div>
        <button onClick={advance} style={{
          width:"100%", padding:"17px", background:"#1A1A1A", color:"#F5F1EB",
          border:"none", borderRadius:6, fontSize:14,
          fontFamily:"'DM Mono',monospace", letterSpacing:"0.12em",
          textTransform:"uppercase", cursor:"pointer",
        }}>
          {current.cta}
        </button>
        {step < ONBOARDING_STEPS.length - 1 && (
          <button onClick={onDone} style={{
            width:"100%", padding:"14px", background:"transparent",
            color:"#AAA", border:"none", fontSize:11,
            fontFamily:"'DM Mono',monospace", letterSpacing:"0.12em",
            textTransform:"uppercase", cursor:"pointer", marginTop:8,
          }}>
            Skip
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Period Helpers ────────────────────────────────────────────────────────────
// resetDay: 1–28, the day-of-month when the global budget resets
function getPeriodStart(resetDay) {
  const now = new Date();
  const day = resetDay || 1;
  // If today is on or after the reset day this month, period started this month
  // Otherwise it started last month
  let year = now.getFullYear();
  let month = now.getMonth();
  if (now.getDate() < day) {
    month -= 1;
    if (month < 0) { month = 11; year -= 1; }
  }
  // Clamp day to valid range for that month
  const maxDay = new Date(year, month + 1, 0).getDate();
  const clampedDay = Math.min(day, maxDay);
  const d = new Date(year, month, clampedDay, 0, 0, 0, 0);
  return d.toISOString();
}

// Returns the ISO string for the NEXT period start after a given period start
function getNextPeriodStart(periodStartISO, resetDay) {
  const ps = new Date(periodStartISO);
  let year = ps.getFullYear();
  let month = ps.getMonth() + 1; // next month
  if (month > 11) { month = 0; year += 1; }
  const maxDay = new Date(year, month + 1, 0).getDate();
  const clampedDay = Math.min(resetDay || 1, maxDay);
  return new Date(year, month, clampedDay, 0, 0, 0, 0).toISOString();
}

function intervalLabel() { return "Monthly"; }

function uid() { return "x" + Math.random().toString(36).slice(2,10); }
function fmt(n) {
  return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",minimumFractionDigits:2}).format(n);
}
function fmtDate(iso) {
  return new Date(iso).toLocaleDateString("en-US",{month:"short",day:"numeric"});
}

// ─── Seed Data ────────────────────────────────────────────────────────────────
const N = Date.now();
const DEFAULT_CATS = [];
const DEFAULT_TXN = {};
function loadStorage(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch(e) { return fallback; }
}
const INIT_CATS = loadStorage("sqrl_cats", DEFAULT_CATS);
const INIT_TXN  = loadStorage("sqrl_txns", DEFAULT_TXN);

// ─── Budget Math ──────────────────────────────────────────────────────────────
function currentTxns(catId, allTxns, resetDay) {
  const ps = getPeriodStart(resetDay);
  return (allTxns[catId]||[]).filter(t => t.date >= ps);
}
function spentAmt(catId, allTxns, resetDay) {
  return currentTxns(catId,allTxns,resetDay).reduce((s,t)=>s+t.amount,0);
}
function effectiveBudget(cat, rollover) {
  return cat.budget + (rollover[cat.id]?.amount||0);
}
function remainingAmt(cat, allTxns, rollover, resetDay) {
  return effectiveBudget(cat,rollover) - spentAmt(cat.id,allTxns,resetDay);
}
function pctSpent(cat, allTxns, rollover, resetDay) {
  const eb = effectiveBudget(cat,rollover); if(eb<=0)return 1;
  return Math.min(Math.max(spentAmt(cat.id,allTxns,resetDay)/eb,0),1);
}

// ─── Ring ─────────────────────────────────────────────────────────────────────
function Ring({progress,size=52,stroke=3}) {
  const r=(size-stroke*2)/2, circ=2*Math.PI*r;
  const color=progress>=1?"#C0392B":progress>0.75?"#D97706":"#1A1A1A";
  return (
    <svg width={size} height={size} style={{transform:"rotate(-90deg)",flexShrink:0}}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#E0DBD3" strokeWidth={stroke}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={circ*(1-progress)} strokeLinecap="round"
        style={{transition:"stroke-dashoffset 0.55s cubic-bezier(0.4,0,0.2,1),stroke 0.3s"}}/>
    </svg>
  );
}

// ─── Swipeable Row ────────────────────────────────────────────────────────────
function SwipeRow({txn, onDelete}) {
  const [ox, setOx] = useState(0);
  const [active, setActive] = useState(false);
  const sx = useRef(null);
  const THRESH = 80;
  return (
    <div style={{position:"relative",overflow:"hidden",borderBottom:"1px solid #E8E4DC"}}>
      <div style={{position:"absolute",right:0,top:0,bottom:0,width:100,background:"#C0392B",
        display:"flex",alignItems:"center",justifyContent:"center"}}>
        <span style={{fontSize:9,fontFamily:"'DM Mono',monospace",letterSpacing:"0.14em",
          textTransform:"uppercase",color:"#fff"}}>Delete</span>
      </div>
      <div
        onTouchStart={e=>{sx.current=e.touches[0].clientX;setActive(true);}}
        onTouchMove={e=>{if(sx.current===null)return;const d=e.touches[0].clientX-sx.current;if(d<0)setOx(Math.max(d,-110));}}
        onTouchEnd={()=>{if(ox<-THRESH)onDelete();else setOx(0);setActive(false);sx.current=null;}}
        style={{display:"flex",justifyContent:"space-between",alignItems:"center",
          padding:"14px 24px",background:"#F5F1EB",
          transform:`translateX(${ox}px)`,
          transition:active?"none":"transform 0.25s cubic-bezier(0.4,0,0.2,1)"}}>
        <div>
          <div style={{fontSize:14,fontWeight:400,color:"#1A1A1A",marginBottom:2}}>{txn.desc}</div>
          <div style={{fontSize:10,fontFamily:"'DM Mono',monospace",color:"#AAA",letterSpacing:"0.06em"}}>
            {fmtDate(txn.date)}
          </div>
        </div>
        <div style={{fontSize:15,fontWeight:500,color:"#1A1A1A",fontVariantNumeric:"tabular-nums"}}>
          −{fmt(txn.amount)}
        </div>
      </div>
    </div>
  );
}

// ─── Shared primitives ────────────────────────────────────────────────────────
const OVL={position:"fixed",inset:0,background:"rgba(0,0,0,0.35)",zIndex:200,
  display:"flex",alignItems:"flex-end",justifyContent:"center",backdropFilter:"blur(2px)"};
const SHT={background:"#F5F1EB",width:"100%",maxWidth:390,borderRadius:"16px 16px 0 0",
  padding:"0 0 44px",boxShadow:"0 -8px 40px rgba(0,0,0,0.12)",
  animation:"slideUp 0.28s cubic-bezier(0.32,0.72,0,1)",maxHeight:"92vh",overflowY:"auto"};
const HDL={width:36,height:4,background:"#D6D0C8",borderRadius:2,margin:"12px auto 20px"};
const MLBL={fontSize:11,fontFamily:"'DM Mono',monospace",letterSpacing:"0.16em",textTransform:"uppercase",color:"#888"};
const LBL={...MLBL,fontSize:10,color:"#AAA",display:"block",marginBottom:8};
const TINPUT={fontSize:15,fontFamily:"'Outfit',sans-serif",fontWeight:400,color:"#1A1A1A",
  border:"none",borderBottom:"1px solid #D6D0C8",background:"transparent",outline:"none",
  width:"100%",paddingBottom:8,letterSpacing:"-0.01em"};
const BPRIM={width:"100%",padding:"16px",background:"#1A1A1A",color:"#F5F1EB",
  border:"none",borderRadius:4,fontSize:13,fontFamily:"'DM Mono',monospace",
  letterSpacing:"0.12em",textTransform:"uppercase",cursor:"pointer"};
const BSEC={width:"100%",padding:"14px",background:"transparent",color:"#888",
  border:"1px solid #D6D0C8",borderRadius:4,fontSize:11,fontFamily:"'DM Mono',monospace",
  letterSpacing:"0.12em",textTransform:"uppercase",cursor:"pointer",display:"block"};

// ─── Category Editor ──────────────────────────────────────────────────────────
function CatEditor({cat, onSave, onDelete, onClose}) {
  const isNew = !cat.id;
  const [name, setName]           = useState(cat.name||"");
  const [budget, setBudget]       = useState(cat.budget?String(cat.budget):"");


  function save() {
    if(!name.trim()||!parseFloat(budget))return;
    onSave({id:cat.id||uid(),name:name.trim(),budget:parseFloat(budget)});
  }

  return (
    <div style={OVL} onClick={onClose}>
      <div style={SHT} onClick={e=>e.stopPropagation()}>
        <div style={HDL}/>
        <div style={{padding:"0 24px 16px",borderBottom:"1px solid #D6D0C8"}}>
          <div style={MLBL}>{isNew?"New category":"Edit category"}</div>
        </div>
        <div style={{padding:"20px 24px 0"}}>
          <label style={LBL}>Category name</label>
          <input style={{...TINPUT,marginBottom:20}} placeholder="e.g. Groceries"
            value={name} onChange={e=>setName(e.target.value)} autoFocus/>

          <label style={LBL}>Budget amount</label>
          <div style={{display:"flex",alignItems:"center",borderBottom:"2px solid #1A1A1A",paddingBottom:6,marginBottom:22}}>
            <span style={{fontSize:26,fontWeight:300,color:"#888",marginRight:4}}>$</span>
            <input style={{fontSize:30,fontWeight:300,fontFamily:"'Outfit',sans-serif",color:"#1A1A1A",
              border:"none",background:"transparent",outline:"none",width:"100%",letterSpacing:"-0.02em"}}
              type="text" inputMode="decimal" pattern="[0-9]*\.?[0-9]*" placeholder="0.00"
              value={budget}
              onChange={e=>{ const v=e.target.value; if(/^\d*\.?\d*$/.test(v)) setBudget(v); }}/>
          </div>

          <button style={BPRIM} onClick={save}>{isNew?"Create category":"Save changes"}</button>
          {!isNew&&onDelete&&(
            <button style={{...BSEC,color:"#C0392B",borderColor:"rgba(192,57,43,0.2)",marginTop:8}}
              onClick={onDelete}>Delete category</button>
          )}
          <button style={{...BSEC,marginTop:8}} onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function BudgetApp() {
  const [splashDone, setSplashDone] = useState(false);
  const [onboarded, setOnboarded] = useState(()=> {
    try { return localStorage.getItem("sqrl_onboarded") === "true"; } catch(e) { return false; }
  });
  const [cats,    setCats]    = useState(INIT_CATS);
  const [txns,    setTxns]    = useState(INIT_TXN);
  const [rollover,setRollover]= useState(loadStorage("sqrl_rollover", {}));
  const [resetDay,setResetDay]= useState(loadStorage("sqrl_resetDay", 1));
  const [view,    setView]    = useState("dashboard");
  const [showSettings, setShowSettings] = useState(false);
  const [activeId,setActiveId]= useState(null);
  const [amount,  setAmount]  = useState("");
  const [desc,    setDesc]    = useState("");
  const [sort,    setSort]    = useState("date");
  const [pressed, setPressed] = useState(null);
  const [pressedAdd, setPressedAdd] = useState(null);
  const [editCat, setEditCat] = useState(null);

  const activeCat = cats.find(c=>c.id===activeId);

  // ── Fonts & keyframes ──
  useEffect(()=>{
    const FONT_LINK = `https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=DM+Mono:wght@300;400;500&display=swap`;
    if(!document.getElementById("bf-font")){
      const l=document.createElement("link");l.id="bf-font";l.rel="stylesheet";l.href=FONT_LINK;
      document.head.appendChild(l);
    }
    if(!document.getElementById("bf-kf")){
      const s=document.createElement("style");s.id="bf-kf";
      s.textContent=`
        @keyframes slideUp{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}}
        input::placeholder{color:#CCC}
        *{box-sizing:border-box;-webkit-font-smoothing:antialiased}
        ::-webkit-scrollbar{width:0}
      `;
      document.head.appendChild(s);
    }
  },[]);

  // ── Rollover engine ──
  useEffect(()=>{
    setRollover(prev=>{
      const next={...prev};
      let changed=false;
      const ps = getPeriodStart(resetDay);
      cats.forEach(cat=>{
        const stored=next[cat.id];
        // Only roll over if we've moved to a new period
        if(!stored||stored.periodStart!==ps){
          let leftover=0;
          if(stored){
            const prevSpent=(txns[cat.id]||[])
              .filter(t=>t.date>=stored.periodStart&&t.date<ps)
              .reduce((s,t)=>s+t.amount,0);
            const prevBudget=cat.budget+(stored.amount||0);
            // Allow negative rollover (overspend carries forward as debt)
            leftover=prevBudget-prevSpent;
          }
          next[cat.id]={periodStart:ps,amount:leftover};
          changed=true;
        }
      });

      // ── Balance rollovers: apply surplus from positive cats to negative cats ──
      if(changed){
        const surplus = cats.reduce((s,cat)=>s+Math.max(next[cat.id]?.amount||0,0),0)
                      - cats.reduce((s,cat)=>s+Math.max(cat.budget+(next[cat.id]?.amount||0),0),0);
        // Find total surplus and total deficit
        let totalSurplus = cats.reduce((s,cat)=>{
          const ro=next[cat.id]?.amount||0; return s+(ro>0?ro:0);
        },0);
        let totalDeficit = cats.reduce((s,cat)=>{
          const ro=next[cat.id]?.amount||0; return s+(ro<0?Math.abs(ro):0);
        },0);
        if(totalSurplus>0&&totalDeficit>0){
          const transferable=Math.min(totalSurplus,totalDeficit);
          const deficitCats=cats.filter(cat=>(next[cat.id]?.amount||0)<0);
          const surplusCats=cats.filter(cat=>(next[cat.id]?.amount||0)>0);
          // Distribute proportionally to deficit categories
          deficitCats.forEach(cat=>{
            const deficit=Math.abs(next[cat.id].amount);
            const share=(deficit/totalDeficit)*transferable;
            next[cat.id]={...next[cat.id],amount:next[cat.id].amount+share,balanced:share};
          });
          // Deduct proportionally from surplus categories
          surplusCats.forEach(cat=>{
            const surplus=next[cat.id].amount;
            const share=(surplus/totalSurplus)*transferable;
            next[cat.id]={...next[cat.id],amount:next[cat.id].amount-share};
          });
          changed=true;
        }
      }

      return changed?next:prev;
    });
  },[cats,resetDay]);

  // ── Persist resetDay ──
  useEffect(()=>{ try { localStorage.setItem("sqrl_resetDay", JSON.stringify(resetDay)); } catch(e){} }, [resetDay]);

  // ── Persist to localStorage ──
  useEffect(()=>{ try { localStorage.setItem("sqrl_cats", JSON.stringify(cats)); } catch(e){} }, [cats]);
  useEffect(()=>{ try { localStorage.setItem("sqrl_txns", JSON.stringify(txns)); } catch(e){} }, [txns]);
  useEffect(()=>{ try { localStorage.setItem("sqrl_rollover", JSON.stringify(rollover)); } catch(e){} }, [rollover]);

  const totalRemaining=cats.reduce((s,c)=>s+remainingAmt(c,txns,rollover),0);
  const todayStr=new Date().toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"}).toUpperCase();

  function completeOnboarding() {
    try { localStorage.setItem("sqrl_onboarded", "true"); } catch(e) {}
    setOnboarded(true);
  }

  function openExpense(id){setActiveId(id);setAmount("");setDesc("");setView("expense");}
  function openDetail(id){setActiveId(id);setSort("date");setView("detail");}

  function addExpense(){
    const n=parseFloat(amount);if(!n||n<=0)return;
    const t={id:uid(),amount:n,desc:desc.trim()||"Expense",date:new Date().toISOString()};
    setTxns(prev=>({...prev,[activeId]:[t,...(prev[activeId]||[])]}));
    setView("dashboard");
  }

  function deleteTxn(catId,txnId){
    setTxns(prev=>({...prev,[catId]:(prev[catId]||[]).filter(t=>t.id!==txnId)}));
  }

  function resetCat(id){
    const cat=cats.find(c=>c.id===id);
    const ps=getPeriodStart(cat.interval,cat.customDays,cat.anchor);
    setTxns(prev=>({...prev,[id]:(prev[id]||[]).filter(t=>t.date<ps)}));
    setRollover(prev=>({...prev,[id]:{periodStart:ps,amount:0}}));
    setView("dashboard");
  }

  function saveCat(data){
    const isNew=!cats.find(c=>c.id===data.id);
    if(isNew){setCats(p=>[...p,data]);setTxns(p=>({...p,[data.id]:[]}))}
    else setCats(p=>p.map(c=>c.id===data.id?data:c));
    setEditCat(null);
  }

  function deleteCat(id){
    setCats(p=>p.filter(c=>c.id!==id));
    setTxns(p=>{const n={...p};delete n[id];return n;});
    setRollover(p=>{const n={...p};delete n[id];return n;});
    setEditCat(null);setView("dashboard");
  }

  function sortedTxns(catId,cat){
    const list=[...currentTxns(catId,txns,resetDay)];
    return sort==="amount"?list.sort((a,b)=>b.amount-a.amount):list.sort((a,b)=>new Date(b.date)-new Date(a.date));
  }

  return (
    <div style={{fontFamily:"'Outfit',sans-serif",background:"#F5F1EB",minHeight:"100vh",
      display:"flex",justifyContent:"center"}}>

      {/* ── SPLASH ── */}
      {!splashDone && <SplashScreen onDone={()=>setSplashDone(true)}/>}

      {/* ── ONBOARDING ── */}
      {splashDone && !onboarded && (
        <OnboardingScreen
          onDone={completeOnboarding}
          onCreateCategory={()=>{ completeOnboarding(); setEditCat({}); }}
        />
      )}

      <div style={{width:"100%",maxWidth:390,background:"#F5F1EB",minHeight:"100vh",position:"relative"}}>

        {/* HEADER */}
        <div style={{padding:"52px 24px 20px",borderBottom:"1px solid #D6D0C8"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
            {/* Icon in corner */}
            <img src={ICON_LOGO} alt="SQRL" style={{width:28,height:28,objectFit:"contain"}}/>
            <div style={{display:"flex",gap:12,alignItems:"center"}}>
              <span style={{fontSize:10,fontFamily:"'DM Mono',monospace",color:"#AAA",letterSpacing:"0.1em"}}>
                {todayStr}
              </span>
              <div style={{display:"flex",gap:8,alignItems:"center"}}>
                <button onClick={()=>setShowSettings(true)}
                  style={{background:"transparent",border:"1px solid #D6D0C8",borderRadius:20,
                    cursor:"pointer",padding:"7px 12px",lineHeight:1,
                    fontSize:10,fontFamily:"'DM Mono',monospace",letterSpacing:"0.12em",
                    textTransform:"uppercase",color:"#888"}}>
                  Settings
                </button>
                <button onClick={()=>setEditCat({})}
                  style={{display:"flex",alignItems:"center",gap:5,
                    background:"#1A1A1A",border:"none",borderRadius:20,cursor:"pointer",
                    padding:"7px 13px 7px 10px",lineHeight:1}}>
                  <span style={{fontSize:16,color:"#F5F1EB",lineHeight:1,marginTop:-1}}>+</span>
                  <span style={{fontSize:10,fontFamily:"'DM Mono',monospace",letterSpacing:"0.12em",
                    textTransform:"uppercase",color:"#F5F1EB"}}>New Category</span>
                </button>
              </div>
            </div>
          </div>
          <div style={{marginTop:20}}>
            <div style={{fontSize:12,color:"#888",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:2}}>
              Total remaining
            </div>
            <div style={{fontSize:38,fontWeight:300,letterSpacing:"-0.02em",lineHeight:1,
              color:totalRemaining<0?"#C0392B":"#1A1A1A"}}>
              {fmt(totalRemaining)}
            </div>
          </div>
        </div>

        {/* CATEGORY LIST */}
        <div style={{paddingBottom:100}}>
          {cats.length===0&&(
            <div style={{padding:"52px 24px",textAlign:"center"}}>
              <div style={{fontSize:11,fontFamily:"'DM Mono',monospace",color:"#CCC",
                letterSpacing:"0.14em",textTransform:"uppercase",marginBottom:20}}>
                No categories yet
              </div>
              <button style={{...BPRIM,maxWidth:220,margin:"0 auto"}} onClick={()=>setEditCat({})}>
                Create first category
              </button>
            </div>
          )}
          {cats.map(cat=>{
            const rem=remainingAmt(cat,txns,rollover,resetDay);
            const p=pctSpent(cat,txns,rollover,resetDay);
            const ro=rollover[cat.id]?.amount||0;
            return (
              <div key={cat.id}>
                <div style={{display:"flex",alignItems:"center",padding:"18px 24px",gap:12,
                  userSelect:"none",WebkitTapHighlightColor:"transparent"}}>
                  {/* Detail tap zone */}
                  <div style={{display:"flex",alignItems:"center",gap:12,flex:1,minWidth:0,
                    cursor:"pointer",borderRadius:6,
                    background:pressed===cat.id?"#EDE9E1":"transparent",
                    transition:"background 0.12s",padding:"4px 0"}}
                    onPointerDown={()=>setPressed(cat.id)}
                    onPointerUp={()=>{setPressed(null);openDetail(cat.id);}}
                    onPointerLeave={()=>setPressed(null)}>
                    <Ring progress={p}/>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:15,fontWeight:500,color:"#1A1A1A",letterSpacing:"-0.01em",
                        marginBottom:3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                        {cat.name}
                      </div>
                      <div style={{fontSize:10,fontFamily:"'DM Mono',monospace",color:"#AAA",
                        letterSpacing:"0.1em",textTransform:"uppercase",display:"flex",gap:8,flexWrap:"wrap"}}>
                        <span>Monthly · {fmt(cat.budget)}</span>
                        {ro!==0&&<span style={{color:ro>0?"#4A7C59":"#C0392B"}}>
                          {ro>0?`+${fmt(ro)} rollover`:`−${fmt(Math.abs(ro))} overspend`}
                        </span>}
                      </div>
                    </div>
                    <div style={{textAlign:"right",flexShrink:0}}>
                      <div style={{fontSize:17,fontWeight:400,letterSpacing:"-0.02em",
                        fontVariantNumeric:"tabular-nums",color:rem<0?"#C0392B":"#1A1A1A"}}>
                        {fmt(rem)}
                      </div>
                      <div style={{fontSize:10,fontFamily:"'DM Mono',monospace",color:"#AAA",
                        letterSpacing:"0.06em",marginTop:2}}>
                        {fmt(spentAmt(cat.id,txns,resetDay))} spent
                      </div>
                    </div>
                  </div>
                  {/* Circular add button */}
                  <button
                    onPointerDown={e=>{e.stopPropagation();setPressedAdd(cat.id);}}
                    onPointerUp={e=>{e.stopPropagation();setPressedAdd(null);openExpense(cat.id);}}
                    onPointerLeave={()=>setPressedAdd(null)}
                    style={{
                      width:34,height:34,borderRadius:"50%",flexShrink:0,
                      background:pressedAdd===cat.id?"#444":"#1A1A1A",
                      border:"none",color:"#F5F1EB",fontSize:22,lineHeight:1,
                      cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",
                      transition:"background 0.1s",boxShadow:"0 2px 8px rgba(0,0,0,0.12)",
                    }}>
                    +
                  </button>
                </div>
                <div style={{height:1,background:"#D6D0C8",margin:"0 24px"}}/>
              </div>
            );
          })}
        </div>





        {/* EXPENSE ENTRY */}
        {view==="expense"&&activeCat&&(
          <div style={OVL} onClick={()=>setView("dashboard")}>
            <div style={SHT} onClick={e=>e.stopPropagation()}>
              <div style={HDL}/>
              <div style={{padding:"0 24px 16px",borderBottom:"1px solid #D6D0C8"}}>
                <div style={MLBL}>New expense</div>
                <div style={{fontSize:22,fontWeight:500,color:"#1A1A1A",letterSpacing:"-0.02em",marginTop:4}}>
                  {activeCat.name}
                </div>
              </div>
              <div style={{padding:"20px 24px 0"}}>
                <label style={LBL}>Amount</label>
                <div style={{display:"flex",alignItems:"center",borderBottom:"2px solid #1A1A1A",
                  marginBottom:20,paddingBottom:6}}>
                  <span style={{fontSize:28,fontWeight:300,color:"#888",marginRight:4}}>$</span>
                  <input style={{fontSize:32,fontWeight:300,fontFamily:"'Outfit',sans-serif",
                    color:"#1A1A1A",border:"none",background:"transparent",outline:"none",
                    width:"100%",letterSpacing:"-0.02em"}}
                    type="text" inputMode="decimal" pattern="[0-9]*\.?[0-9]*" placeholder="0.00"
                    value={amount}
                    onChange={e=>{ const v=e.target.value; if(/^\d*\.?\d*$/.test(v)) setAmount(v); }}
                    autoFocus/>
                </div>
                <label style={LBL}>Description (optional)</label>
                <input style={{...TINPUT,marginBottom:28}} type="text" placeholder="What was this for?"
                  value={desc} onChange={e=>setDesc(e.target.value)}
                  onKeyDown={e=>e.key==="Enter"&&addExpense()}/>
                <button style={BPRIM} onClick={addExpense}>Record expense</button>
                <button style={{...BSEC,marginTop:10}} onClick={()=>setView("dashboard")}>Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* DETAIL SHEET */}
        {view==="detail"&&activeCat&&(
          <div style={OVL} onClick={()=>setView("dashboard")}>
            <div style={SHT} onClick={e=>e.stopPropagation()}>
              <div style={HDL}/>
              <div style={{padding:"0 24px 16px",borderBottom:"1px solid #D6D0C8"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div>
                    <div style={MLBL}>{intervalLabel()} budget</div>
                    <div style={{fontSize:22,fontWeight:500,color:"#1A1A1A",letterSpacing:"-0.02em",marginTop:4}}>
                      {activeCat.name}
                    </div>
                  </div>
                  <button onClick={()=>{setEditCat(activeCat);setView("dashboard");}}
                    style={{background:"none",border:"none",cursor:"pointer",padding:"4px 0",
                      fontSize:11,fontFamily:"'DM Mono',monospace",letterSpacing:"0.12em",
                      textTransform:"uppercase",color:"#AAA",marginTop:4}}>
                    Edit
                  </button>
                </div>
              </div>

              <div style={{padding:"16px 24px",borderBottom:"1px solid #D6D0C8"}}>
                {(rollover[activeId]?.amount||0)!==0&&(
                  <div style={{display:"flex",alignItems:"center",marginBottom:10,
                    padding:"7px 10px",
                    background:(rollover[activeId]?.amount||0)>0?"rgba(74,124,89,0.08)":"rgba(192,57,43,0.07)",
                    borderRadius:3}}>
                    <span style={{fontSize:9,fontFamily:"'DM Mono',monospace",letterSpacing:"0.12em",
                      textTransform:"uppercase",
                      color:(rollover[activeId]?.amount||0)>0?"#4A7C59":"#C0392B"}}>
                      {(rollover[activeId]?.amount||0)>0
                        ? `↩ ${fmt(rollover[activeId].amount)} carried forward`
                        : `↩ ${fmt(Math.abs(rollover[activeId].amount))} overspend carried forward`}
                    </span>
                  </div>
                )}
                <div style={{height:3,background:"#E0DBD3",borderRadius:2,overflow:"hidden",marginBottom:8}}>
                  <div style={{height:"100%",borderRadius:2,
                    width:`${Math.min(pctSpent(activeCat,txns,rollover,resetDay)*100,100)}%`,
                    background:pctSpent(activeCat,txns,rollover,resetDay)>=1?"#C0392B"
                      :pctSpent(activeCat,txns,rollover,resetDay)>0.75?"#D97706":"#1A1A1A",
                    transition:"width 0.55s cubic-bezier(0.4,0,0.2,1)"}}/>
                </div>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:10,
                  fontFamily:"'DM Mono',monospace",color:"#AAA",letterSpacing:"0.06em"}}>
                  <span>{fmt(spentAmt(activeId,txns,resetDay))} spent</span>
                  <span style={{color:remainingAmt(activeCat,txns,rollover,resetDay)<0?"#C0392B":"inherit",fontWeight:500}}>
                    {fmt(remainingAmt(activeCat,txns,rollover,resetDay))} left
                  </span>
                  <span>{fmt(effectiveBudget(activeCat,rollover))} total</span>
                </div>
              </div>

              <div style={{display:"flex",gap:6,padding:"10px 24px",borderBottom:"1px solid #D6D0C8",
                justifyContent:"space-between"}}>
                <div style={{display:"flex",gap:6}}>
                  {["date","amount"].map(m=>(
                    <button key={m} onClick={()=>setSort(m)} style={{fontSize:9,
                      fontFamily:"'DM Mono',monospace",letterSpacing:"0.14em",textTransform:"uppercase",
                      padding:"5px 10px",border:"1px solid",
                      borderColor:sort===m?"#1A1A1A":"#D6D0C8",
                      background:sort===m?"#1A1A1A":"transparent",
                      color:sort===m?"#F5F1EB":"#AAA",borderRadius:2,cursor:"pointer"}}>{m}</button>
                  ))}
                </div>
                <div style={{display:"flex",gap:6}}>
                  <button onClick={()=>{setView("expense");setAmount("");setDesc("");}}
                    style={{fontSize:9,fontFamily:"'DM Mono',monospace",letterSpacing:"0.14em",
                      textTransform:"uppercase",padding:"5px 10px",border:"1px solid #1A1A1A",
                      background:"transparent",color:"#1A1A1A",borderRadius:2,cursor:"pointer"}}>
                    + Add
                  </button>
                  <button onClick={()=>resetCat(activeId)}
                    style={{fontSize:9,fontFamily:"'DM Mono',monospace",letterSpacing:"0.14em",
                      textTransform:"uppercase",padding:"5px 10px",
                      border:"1px solid rgba(192,57,43,0.25)",
                      background:"transparent",color:"#C0392B",borderRadius:2,cursor:"pointer"}}>
                    Reset
                  </button>
                </div>
              </div>

              <div style={{maxHeight:300,overflowY:"auto"}}>
                {sortedTxns(activeId).length===0?(
                  <div style={{padding:"32px 24px",textAlign:"center",fontSize:12,
                    fontFamily:"'DM Mono',monospace",color:"#BBB",letterSpacing:"0.08em"}}>
                    No expenses this period
                  </div>
                ):(
                  sortedTxns(activeId).map(txn=>(
                    <SwipeRow key={txn.id} txn={txn} onDelete={()=>deleteTxn(activeId,txn.id)}/>
                  ))
                )}
              </div>
              <div style={{padding:"8px 24px 0",fontSize:9,fontFamily:"'DM Mono',monospace",
                color:"#CCC",letterSpacing:"0.08em",textAlign:"center"}}>
                ← swipe left to delete
              </div>
            </div>
          </div>
        )}

        {/* SETTINGS SHEET */}
        {showSettings&&(
          <div style={OVL} onClick={()=>setShowSettings(false)}>
            <div style={SHT} onClick={e=>e.stopPropagation()}>
              <div style={HDL}/>
              <div style={{padding:"0 24px 16px",borderBottom:"1px solid #D6D0C8"}}>
                <div style={MLBL}>Budget settings</div>
              </div>
              <div style={{padding:"20px 24px 0"}}>
                <label style={LBL}>Monthly reset date</label>
                <div style={{fontSize:12,fontFamily:"'DM Mono',monospace",color:"#AAA",
                  letterSpacing:"0.06em",marginBottom:14}}>
                  Budget resets on the {resetDay}{resetDay===1?"st":resetDay===2?"nd":resetDay===3?"rd":"th"} of each month.
                  All categories share this date.
                </div>
                <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:28}}>
                  {[1,5,10,14,15,20,25,28].map(d=>(
                    <button key={d} onClick={()=>setResetDay(d)} style={{
                      width:46,padding:"9px 0",border:"1px solid",
                      borderColor:resetDay===d?"#1A1A1A":"#D6D0C8",
                      background:resetDay===d?"#1A1A1A":"transparent",
                      color:resetDay===d?"#F5F1EB":"#888",
                      borderRadius:3,cursor:"pointer",fontSize:12,
                      fontFamily:"'DM Mono',monospace",letterSpacing:"0.06em",
                      textTransform:"uppercase"}}>
                      {d}
                    </button>
                  ))}
                </div>
                <label style={LBL}>Custom reset date (1–28)</label>
                <div style={{display:"flex",alignItems:"center",gap:10,
                  borderBottom:"1px solid #D6D0C8",paddingBottom:6,marginBottom:28}}>
                  <input style={{fontSize:22,fontWeight:300,fontFamily:"'Outfit',sans-serif",
                    color:"#1A1A1A",border:"none",background:"transparent",outline:"none",
                    width:72,letterSpacing:"-0.01em"}}
                    type="text" inputMode="numeric" pattern="[0-9]*" placeholder="1"
                    value={resetDay}
                    onChange={e=>{
                      const v=parseInt(e.target.value)||1;
                      setResetDay(Math.min(Math.max(v,1),28));
                    }}/>
                  <span style={{fontSize:11,fontFamily:"'DM Mono',monospace",color:"#AAA",
                    letterSpacing:"0.1em",textTransform:"uppercase"}}>of the month</span>
                </div>
                <button style={BPRIM} onClick={()=>setShowSettings(false)}>Done</button>
              </div>
            </div>
          </div>
        )}

        {/* CATEGORY EDITOR */}
        {editCat!==null&&(
          <CatEditor
            cat={editCat}
            onSave={saveCat}
            onDelete={editCat.id?()=>deleteCat(editCat.id):null}
            onClose={()=>setEditCat(null)}
          />
        )}
      </div>
    </div>
  );
}
