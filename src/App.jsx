import { useState, useEffect, useRef, useCallback } from "react";
import "./App.css";

// ─── TYPE DATA ────────────────────────────────────────────────────────────────
const TC = {
  normal:"#9099A1",fire:"#FF9741",water:"#3692DC",electric:"#FBD100",
  grass:"#38BF4B",ice:"#4CD1C0",fighting:"#CE4069",poison:"#AB6AC8",
  ground:"#D97845",flying:"#89AAE3",psychic:"#F97176",bug:"#83C300",
  rock:"#C5B78C",ghost:"#5269AC",dragon:"#0F6AC0",dark:"#5A5465",
  steel:"#5A8EA2",fairy:"#FB89EB"
};
const ALL_TYPES = Object.keys(TC);

const TYPE_CHART = {
  normal:{rock:.5,ghost:0,steel:.5},
  fire:{fire:.5,water:.5,rock:.5,dragon:.5,grass:2,ice:2,bug:2,steel:2},
  water:{water:.5,grass:.5,dragon:.5,fire:2,ground:2,rock:2},
  electric:{electric:.5,grass:.5,dragon:.5,ground:0,water:2,flying:2},
  grass:{fire:.5,grass:.5,poison:.5,flying:.5,bug:.5,dragon:.5,steel:.5,water:2,ground:2,rock:2},
  ice:{water:.5,ice:.5,fire:2,fighting:2,rock:2,steel:2,grass:2,ground:2,dragon:2,flying:2},
  fighting:{poison:.5,bug:.5,psychic:.5,flying:.5,fairy:.5,ghost:0,normal:2,ice:2,rock:2,dark:2,steel:2},
  poison:{poison:.5,ground:.5,rock:.5,ghost:.5,steel:0,grass:2,fairy:2},
  ground:{grass:.5,bug:.5,flying:0,fire:2,electric:2,poison:2,rock:2,steel:2},
  flying:{electric:.5,rock:.5,steel:.5,ground:0,grass:2,fighting:2,bug:2},
  psychic:{psychic:.5,steel:.5,dark:0,fighting:2,poison:2},
  bug:{fire:.5,fighting:.5,flying:.5,ghost:.5,steel:.5,fairy:.5,grass:2,psychic:2,dark:2},
  rock:{fighting:.5,ground:.5,steel:.5,fire:2,ice:2,flying:2,bug:2},
  ghost:{normal:0,psychic:0,dark:.5,ghost:2},
  dragon:{steel:.5,fairy:0,dragon:2,ice:2},
  dark:{fighting:.5,dark:.5,fairy:.5,psychic:2,ghost:2},
  steel:{fire:.5,water:.5,electric:.5,steel:.5,ice:2,rock:2,fairy:2,poison:0},
  fairy:{fire:.5,poison:.5,steel:.5,fighting:2,dragon:2,dark:2},
};

function getDefEff(types) {
  const res={};
  ALL_TYPES.forEach(atk=>{
    let m=1;
    types.forEach(def=>{ m*=(TYPE_CHART[atk]?.[def]??1); });
    if(m!==1) res[atk]=m;
  });
  return res;
}

// ─── NATURES ─────────────────────────────────────────────────────────────────
const NATURES={
  Hardy:{},Lonely:{up:"attack",dn:"defense"},Brave:{up:"attack",dn:"speed"},
  Adamant:{up:"attack",dn:"spatk"},Naughty:{up:"attack",dn:"spdef"},
  Bold:{up:"defense",dn:"attack"},Docile:{},Relaxed:{up:"defense",dn:"speed"},
  Impish:{up:"defense",dn:"spatk"},Lax:{up:"defense",dn:"spdef"},
  Timid:{up:"speed",dn:"attack"},Hasty:{up:"speed",dn:"defense"},
  Serious:{},Jolly:{up:"speed",dn:"spatk"},Naive:{up:"speed",dn:"spdef"},
  Modest:{up:"spatk",dn:"attack"},Mild:{up:"spatk",dn:"defense"},
  Quiet:{up:"spatk",dn:"speed"},Bashful:{},Rash:{up:"spatk",dn:"spdef"},
  Calm:{up:"spdef",dn:"attack"},Gentle:{up:"spdef",dn:"defense"},
  Sassy:{up:"spdef",dn:"speed"},Careful:{up:"spdef",dn:"spatk"},Quirky:{}
};
const NATURE_NAMES=Object.keys(NATURES);

// ─── META DATA ────────────────────────────────────────────────────────────────
const META_DATA={
  champ:[
    {id:903,name:"sneasler",usage:43.8,role:"Physical Sweeper",tier:"S"},
    {id:445,name:"garchomp",usage:40.4,role:"Sweeper",tier:"S"},
    {id:983,name:"kingambit",usage:38.2,role:"Setup Attacker",tier:"S"},
    {id:902,name:"basculegion",usage:38.2,role:"Physical Attacker",tier:"S"},
    {id:59,name:"arcanine",usage:31.5,role:"Offensive Support",tier:"A"},
    {id:248,name:"tyranitar",usage:29.8,role:"Sand Setter",tier:"A"},
    {id:706,name:"goodra",usage:27.4,role:"Special Tank",tier:"A"},
    {id:663,name:"talonflame",usage:24.1,role:"Tailwind Setter",tier:"A"},
    {id:282,name:"gardevoir",usage:22.6,role:"Trick Room Setter",tier:"A"},
    {id:392,name:"infernape",usage:19.7,role:"Fast Attacker",tier:"B"},
    {id:130,name:"gyarados",usage:18.4,role:"Intimidate Sweeper",tier:"B"},
    {id:143,name:"snorlax",usage:17.1,role:"TR Abuser",tier:"B"},
    {id:701,name:"hawlucha",usage:15.3,role:"Unburden Sweeper",tier:"B"},
    {id:149,name:"dragonite",usage:14.2,role:"Multiscale Attacker",tier:"B"},
    {id:448,name:"lucario",usage:12.8,role:"Setup Sweeper",tier:"C"},
    {id:196,name:"espeon",usage:11.4,role:"TR Setter",tier:"C"},
    {id:131,name:"lapras",usage:10.9,role:"Rain Support",tier:"C"},
    {id:472,name:"gliscor",usage:9.8,role:"Utility",tier:"C"},
  ],
  smogon:[
    {id:1010,name:"iron-valiant",usage:45.2,role:"Mixed Attacker",tier:"S"},
    {id:887,name:"dragapult",usage:38.6,role:"Speed Control",tier:"S"},
    {id:282,name:"gardevoir",usage:32.1,role:"Trick Room",tier:"A"},
    {id:149,name:"dragonite",usage:28.4,role:"Multiscale Sweeper",tier:"A"},
    {id:448,name:"lucario",usage:24.7,role:"Setup Sweeper",tier:"B"},
  ],
};
const CORES=[
  {p1:"basculegion",p2:"kingambit",id1:902,id2:983,teams:228,pct:19.4,desc:"Swift Swim + Sword Dance — core offensivo dominante del meta"},
  {p1:"sneasler",p2:"garchomp",id1:903,id2:445,teams:198,pct:16.8,desc:"Pressione fisica estrema, difficili da wall insieme"},
  {p1:"tyranitar",p2:"garchomp",id1:248,id2:445,teams:187,pct:15.9,desc:"Sand team classico — Intimidate + boost velocità"},
  {p1:"arcanine",p2:"sneasler",id1:59,id2:903,teams:155,pct:13.2,desc:"Fake Out + Intimidate support per Sneasler"},
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const spr=id=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
const art=id=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
const pad=id=>String(id).padStart(4,"0");
const sc=v=>v>=110?"#22c55e":v>=80?"#3b82f6":v>=60?"#f59e0b":v>=40?"#f97316":"#ef4444";
const STAT_N={hp:"HP",attack:"Atk",defense:"Def","special-attack":"SpA","special-defense":"SpD",speed:"Spe"};
const STAT_K={hp:"hp",attack:"attack",defense:"defense","special-attack":"spatk","special-defense":"spdef",speed:"speed"};
const EV_KEYS=["hp","attack","defense","spatk","spdef","speed"];
const STAT_LBL={hp:"HP",attack:"Atk",defense:"Def",spatk:"SpA",spdef:"SpD",speed:"Spe"};

// ─── GLOBAL CACHE ─────────────────────────────────────────────────────────────
const CACHE={};
async function getPoke(id){
  const k=String(id).toLowerCase();
  if(CACHE[k]) return CACHE[k];
  const r=await fetch(`https://pokeapi.co/api/v2/pokemon/${k}`);
  if(!r.ok) throw new Error("not found");
  const d=await r.json();
  CACHE[d.id]=d;CACHE[d.name]=d;
  return d;
}
async function getSpec(id){
  const k=`spec_${id}`;if(CACHE[k]) return CACHE[k];
  const r=await fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`);
  if(!r.ok) return null;
  const d=await r.json();CACHE[k]=d;return d;
}
async function getMoveData(name){
  const k=`mv_${name}`;if(CACHE[k]) return CACHE[k];
  const r=await fetch(`https://pokeapi.co/api/v2/move/${name}`);
  if(!r.ok) return null;
  const d=await r.json();CACHE[k]=d;return d;
}
async function getAbility(name){
  const k=`ab_${name}`;if(CACHE[k]) return CACHE[k];
  const r=await fetch(`https://pokeapi.co/api/v2/ability/${name}`);
  if(!r.ok) return null;
  const d=await r.json();CACHE[k]=d;return d;
}
async function getItem(name){
  const k=`it_${name}`;if(CACHE[k]) return CACHE[k];
  const r=await fetch(`https://pokeapi.co/api/v2/item/${name}`);
  if(!r.ok) return null;
  const d=await r.json();CACHE[k]=d;return d;
}

// All pokemon names list (loaded once)
let ALL_POKEMON_NAMES=[];
fetch("https://pokeapi.co/api/v2/pokemon?limit=1025&offset=0").then(r=>r.json()).then(d=>{ALL_POKEMON_NAMES=d.results.map((x,i)=>({name:x.name,id:i+1}));}).catch(()=>{});

// ─── COMPONENTS ──────────────────────────────────────────────────────────────
function Pill({type,sm}){
  return <span className="tp" style={{background:TC[type]||"#666",fontSize:sm?9:10,padding:sm?"1px 5px":"2px 7px"}}>{type}</span>;
}
function Spin({size=13}){
  return <div className="spin" style={{width:size,height:size}}/>;
}
function MetCard({n,l,col}){
  return(
    <div style={{background:"var(--bg3)",border:"1px solid var(--border)",borderRadius:"var(--r)",padding:"10px 14px"}}>
      <div style={{fontSize:20,fontWeight:700,fontFamily:"var(--mono)",color:col||"var(--red)"}}>{n}</div>
      <div style={{fontSize:10,color:"var(--text3)",fontFamily:"var(--mono)",marginTop:2}}>{l}</div>
    </div>
  );
}

// Pokémon search autocomplete
function PokeSearch({onSelect,placeholder,style}){
  const [q,setQ]=useState("");
  const [results,setResults]=useState([]);
  const [focused,setFocused]=useState(0);
  const [show,setShow]=useState(false);
  const ref=useRef(null);

  useEffect(()=>{
    if(!q.trim()){setResults([]);return;}
    const lower=q.toLowerCase();
    const filtered=ALL_POKEMON_NAMES.filter(p=>p.name.includes(lower)||String(p.id).includes(lower)).slice(0,10);
    setResults(filtered);setShow(true);setFocused(0);
  },[q]);

  async function select(item){
    setQ(item.name);setShow(false);
    try{const p=await getPoke(item.id);onSelect(p);}catch(e){alert("Non trovato.");}
    setQ("");
  }

  function onKey(e){
    if(!show||!results.length) return;
    if(e.key==="ArrowDown"){e.preventDefault();setFocused(f=>Math.min(f+1,results.length-1));}
    else if(e.key==="ArrowUp"){e.preventDefault();setFocused(f=>Math.max(f-1,0));}
    else if(e.key==="Enter"){e.preventDefault();if(results[focused]) select(results[focused]);}
    else if(e.key==="Escape") setShow(false);
  }

  useEffect(()=>{
    function handleClick(e){if(ref.current&&!ref.current.contains(e.target)) setShow(false);}
    document.addEventListener("mousedown",handleClick);
    return()=>document.removeEventListener("mousedown",handleClick);
  },[]);

  return(
    <div className="autocomplete" ref={ref} style={style}>
      <input value={q} onChange={e=>setQ(e.target.value)} onKeyDown={onKey} onFocus={()=>q&&setShow(true)} placeholder={placeholder||"Cerca Pokémon..."}/>
      {show&&results.length>0&&(
        <div className="ac-list">
          {results.map((r,i)=>(
            <div key={r.id} className={`ac-item${i===focused?" focused":""}`} onMouseDown={()=>select(r)}>
              <img src={spr(r.id)} alt={r.name} onError={e=>e.target.style.display="none"}/>
              <span style={{textTransform:"capitalize",color:"var(--text)",fontWeight:500}}>{r.name}</span>
              <span style={{marginLeft:"auto",fontSize:10,color:"var(--text3)",fontFamily:"var(--mono)"}}>#{String(r.id).padStart(3,"0")}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Move autocomplete for a specific Pokémon's learnset
function MoveSearch({moves,value,onChange,placeholder}){
  const [q,setQ]=useState(value||"");
  const [show,setShow]=useState(false);
  const [focused,setFocused]=useState(0);
  const ref=useRef(null);

  useEffect(()=>{setQ(value||"");},[value]);

  const filtered=q.trim()
    ?moves.filter(m=>m.name.toLowerCase().replace(/-/g," ").includes(q.toLowerCase())||m.name.toLowerCase().includes(q.toLowerCase().replace(/ /g,"-"))).slice(0,12)
    :moves.slice(0,12);

  function select(mv){
    setQ(mv.name.replace(/-/g," "));setShow(false);onChange(mv.name.replace(/-/g," "));
  }

  function onKey(e){
    if(!show||!filtered.length) return;
    if(e.key==="ArrowDown"){e.preventDefault();setFocused(f=>Math.min(f+1,filtered.length-1));}
    else if(e.key==="ArrowUp"){e.preventDefault();setFocused(f=>Math.max(f-1,0));}
    else if(e.key==="Enter"){e.preventDefault();if(filtered[focused]) select(filtered[focused]);}
    else if(e.key==="Escape") setShow(false);
  }

  useEffect(()=>{
    function hc(e){if(ref.current&&!ref.current.contains(e.target)) setShow(false);}
    document.addEventListener("mousedown",hc);return()=>document.removeEventListener("mousedown",hc);
  },[]);

  return(
    <div className="autocomplete" ref={ref} style={{position:"relative"}}>
      <input value={q} onChange={e=>{setQ(e.target.value);onChange(e.target.value);setShow(true);setFocused(0);}}
        onFocus={()=>setShow(true)} onKeyDown={onKey} placeholder={placeholder||"Mossa..."}
        style={{fontSize:12}}/>
      {show&&filtered.length>0&&(
        <div className="ac-list">
          {filtered.map((mv,i)=>(
            <div key={mv.name} className={`ac-item${i===focused?" focused":""}`} onMouseDown={()=>select(mv)}>
              <span style={{background:TC[mv.type]||"#666",padding:"1px 5px",borderRadius:3,fontSize:9,fontWeight:700,color:"#fff",flexShrink:0}}>{mv.type}</span>
              <span style={{textTransform:"capitalize",color:"var(--text)",fontWeight:500,flex:1}}>{mv.name.replace(/-/g," ")}</span>
              {mv.power&&<span style={{fontSize:10,color:"var(--text3)",fontFamily:"var(--mono)"}}>{mv.power}BP</span>}
              <span style={{fontSize:9,color:"var(--text3)",marginLeft:4}}>{mv.cat?.slice(0,4)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── POKÉDEX ──────────────────────────────────────────────────────────────────
const GEN_RANGES=[
  {label:"Tutti",min:1,max:1025},
  {label:"Gen I",min:1,max:151},{label:"Gen II",min:152,max:251},
  {label:"Gen III",min:252,max:386},{label:"Gen IV",min:387,max:493},
  {label:"Gen V",min:494,max:649},{label:"Gen VI",min:650,max:721},
  {label:"Gen VII",min:722,max:809},{label:"Gen VIII",min:810,max:905},
  {label:"Gen IX",min:906,max:1025},
];

function Pokedex({onAdd,onCalc}){
  const [gen,setGen]=useState("Tutti");
  const [typeFilter,setTypeFilter]=useState("");
  const [page,setPage]=useState(0);
  const [grid,setGrid]=useState([]);
  const [gridLoad,setGL]=useState(false);
  const [sel,setSel]=useState(null);
  const [detLoad,setDL]=useState(false);
  const [evo,setEvo]=useState([]);
  const [moves,setMoves]=useState([]);
  const [movesLoad,setML]=useState(false);
  const [forms,setForms]=useState([]);
  const [abilityDescs,setAbilityDescs]=useState({});
  const [activeTab,setActiveTab]=useState("stats");
  const PAGE_SIZE=40;

  const genRange=GEN_RANGES.find(g=>g.label===gen)||GEN_RANGES[0];
  const filtered=ALL_POKEMON_NAMES.filter(p=>p.id>=genRange.min&&p.id<=genRange.max);
  const totalPages=Math.ceil(filtered.length/PAGE_SIZE);
  const pageIds=filtered.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE).map(p=>p.id);

  useEffect(()=>{setPage(0);},[gen,typeFilter]);

  useEffect(()=>{
    if(!pageIds.length) return;
    setGL(true);
    Promise.all(pageIds.map(id=>getPoke(id).catch(()=>null))).then(all=>{
      let valid=all.filter(Boolean);
      if(typeFilter) valid=valid.filter(p=>p.types.some(t=>t.type.name===typeFilter));
      setGrid(valid);
    }).finally(()=>setGL(false));
  },[page,gen,typeFilter,ALL_POKEMON_NAMES.length]);

  async function loadDetail(p){
    setSel(p);setDL(true);setEvo([]);setMoves([]);setForms([]);setAbilityDescs({});setActiveTab("stats");
    try{
      // Species + evolution
      const sp=await getSpec(p.id);
      if(sp?.evolution_chain?.url){
        const ev=await fetch(sp.evolution_chain.url).then(r=>r.json());
        const chain=[];let cur=ev.chain;
        while(cur){chain.push(cur.species.name);cur=cur.evolves_to[0]||null;}
        if(chain.length>1){
          const eds=await Promise.all(chain.map(n=>getPoke(n).catch(()=>null)));
          setEvo(eds.filter(Boolean));
        }
      }
      // Alternate forms (mega, gmax, alolan, etc.)
      if(sp?.varieties&&sp.varieties.length>1){
        const formData=await Promise.all(
          sp.varieties.filter(v=>!v.is_default).map(v=>getPoke(v.pokemon.name).catch(()=>null))
        );
        setForms(formData.filter(Boolean));
      }
      // Ability descriptions
      const abDescs={};
      await Promise.all(p.abilities.map(async a=>{
        const ab=await getAbility(a.ability.name).catch(()=>null);
        if(ab){
          const en=ab.effect_entries?.find(e=>e.language.name==="en");
          abDescs[a.ability.name]=en?.short_effect||"";
        }
      }));
      setAbilityDescs(abDescs);
      // Moves
      setML(true);
      const topMoves=p.moves.slice(0,40);
      const mData=await Promise.all(topMoves.map(m=>getMoveData(m.move.name).catch(()=>null)));
      setMoves(mData.filter(Boolean));
      setML(false);
    }catch(e){}
    setDL(false);
  }

  const bst=sel?sel.stats.reduce((s,x)=>s+x.base_stat,0):0;
  const defEff=sel?getDefEff(sel.types.map(t=>t.type.name)):{};

  return(
    <div className="dex-layout">
      {/* LEFT */}
      <div>
        <PokeSearch onSelect={loadDetail} placeholder="Cerca per nome o numero..." style={{marginBottom:10}}/>

        {/* Gen filter */}
        <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:8}}>
          {GEN_RANGES.map(g=>(
            <button key={g.label} className={`itab ${gen===g.label?"on":""}`} style={{fontSize:11,padding:"3px 9px"}} onClick={()=>setGen(g.label)}>{g.label}</button>
          ))}
        </div>

        {/* Type filter */}
        <div style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:10}}>
          <button className="chip" style={{borderColor:!typeFilter?"var(--red)":"",color:!typeFilter?"var(--red)":""}} onClick={()=>setTypeFilter("")}>Tutti</button>
          {ALL_TYPES.map(t=>(
            <button key={t} onClick={()=>setTypeFilter(typeFilter===t?"":t)}
              style={{padding:"2px 6px",borderRadius:4,border:typeFilter===t?"2px solid rgba(255,255,255,.3)":"1px solid transparent",background:TC[t],fontSize:9,fontWeight:700,color:"#fff",cursor:"pointer",opacity:typeFilter&&typeFilter!==t?.5:1}}>
              {t}
            </button>
          ))}
        </div>

        {/* Stats */}
        {ALL_POKEMON_NAMES.length>0&&(
          <div style={{fontSize:11,color:"var(--text3)",fontFamily:"var(--mono)",marginBottom:8}}>
            {filtered.length} Pokémon · Pagina {page+1}/{totalPages||1}
          </div>
        )}

        {/* Grid */}
        {gridLoad?(
          <div style={{display:"flex",alignItems:"center",gap:8,padding:"20px 0",color:"var(--text3)",fontSize:12}}><Spin/>Caricamento...</div>
        ):(
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(76px,1fr))",gap:6,maxHeight:500,overflowY:"auto",paddingRight:4}}>
            {grid.map(p=>(
              <div key={p.id} className={`poke-card ${sel?.id===p.id?"on":""}`} onClick={()=>loadDetail(p)}>
                <img src={spr(p.id)} alt={p.name} style={{width:56,height:56,imageRendering:"pixelated"}}/>
                <div style={{fontSize:10,fontWeight:600,textTransform:"capitalize",color:"var(--text)",marginTop:2}}>{p.name}</div>
                <div style={{fontSize:9,color:"var(--text3)",fontFamily:"var(--mono)"}}>#{String(p.id).padStart(3,"0")}</div>
                <div>{p.types.map(t=><Pill key={t.type.name} type={t.type.name} sm/>)}</div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages>1&&(
          <div style={{display:"flex",gap:4,marginTop:8,justifyContent:"center"}}>
            <button onClick={()=>setPage(0)} disabled={page===0} style={{padding:"4px 8px"}}>«</button>
            <button onClick={()=>setPage(p=>Math.max(0,p-1))} disabled={page===0} style={{padding:"4px 8px"}}>‹</button>
            <span style={{padding:"5px 10px",fontSize:12,color:"var(--text2)",fontFamily:"var(--mono)"}}>{page+1}/{totalPages}</span>
            <button onClick={()=>setPage(p=>Math.min(totalPages-1,p+1))} disabled={page>=totalPages-1} style={{padding:"4px 8px"}}>›</button>
            <button onClick={()=>setPage(totalPages-1)} disabled={page>=totalPages-1} style={{padding:"4px 8px"}}>»</button>
          </div>
        )}
      </div>

      {/* RIGHT — Detail */}
      <div>
        {!sel&&!detLoad&&(
          <div className="card" style={{textAlign:"center",padding:48,color:"var(--text3)"}}>
            <div style={{fontSize:48,marginBottom:12}}>◎</div>
            <div style={{fontSize:15,fontWeight:500,color:"var(--text2)",marginBottom:6}}>Seleziona un Pokémon</div>
            <div style={{fontSize:13}}>Clicca sulla griglia o cerca per nome/numero</div>
          </div>
        )}
        {detLoad&&<div style={{display:"flex",alignItems:"center",gap:10,padding:"30px 0",color:"var(--text3)"}}><Spin size={16}/>Caricamento scheda completa...</div>}
        {sel&&!detLoad&&(
          <div style={{animation:"fadeIn .2s ease"}}>
            {/* Hero card */}
            <div className="card" style={{marginBottom:10}}>
              <div style={{display:"flex",gap:16,alignItems:"flex-start",flexWrap:"wrap"}}>
                {/* Sprite area */}
                <div style={{background:"var(--bg3)",borderRadius:"var(--r2)",padding:12,textAlign:"center",flexShrink:0,minWidth:150}}>
                  <img src={art(sel.id)} onError={e=>e.target.src=spr(sel.id)} alt={sel.name}
                    style={{width:130,height:130,imageRendering:"pixelated",display:"block"}}/>
                  <div style={{marginTop:8}}>{sel.types.map(t=><Pill key={t.type.name} type={t.type.name}/>)}</div>
                  <div style={{marginTop:6,fontSize:10,color:"var(--text3)",fontFamily:"var(--mono)"}}>#{pad(sel.id)}</div>
                  {/* Sprites row */}
                  <div style={{display:"flex",justifyContent:"center",gap:6,marginTop:8}}>
                    {sel.sprites?.front_default&&<img src={sel.sprites.front_default} style={{width:32,height:32,imageRendering:"pixelated"}} title="Normal" alt=""/>}
                    {sel.sprites?.front_shiny&&<img src={sel.sprites.front_shiny} style={{width:32,height:32,imageRendering:"pixelated"}} title="Shiny" alt=""/>}
                  </div>
                </div>
                {/* Info */}
                <div style={{flex:1,minWidth:200}}>
                  <div style={{display:"flex",alignItems:"baseline",gap:10,flexWrap:"wrap",marginBottom:6}}>
                    <span style={{fontSize:24,fontWeight:800,textTransform:"capitalize",color:"var(--text)",letterSpacing:"-.4px"}}>{sel.name}</span>
                    <span className="badge">{`BST ${bst}`}</span>
                  </div>
                  <div style={{display:"flex",gap:14,flexWrap:"wrap",marginBottom:10,fontSize:12,color:"var(--text2)"}}>
                    <span>Peso <strong style={{color:"var(--text)"}}>{(sel.weight/10).toFixed(1)}kg</strong></span>
                    <span>Altezza <strong style={{color:"var(--text)"}}>{(sel.height/10).toFixed(1)}m</strong></span>
                    <span>Base Exp <strong style={{color:"var(--text)"}}>{sel.base_experience||"—"}</strong></span>
                  </div>
                  {/* Abilities */}
                  <div style={{marginBottom:12}}>
                    <div className="sec" style={{marginBottom:5}}>Abilità</div>
                    {sel.abilities.map(a=>(
                      <div key={a.ability.name} style={{marginBottom:5,padding:"6px 10px",background:"var(--bg3)",borderRadius:"var(--r)",border:"1px solid var(--border)"}}>
                        <div style={{fontSize:12,fontWeight:600,textTransform:"capitalize",color:"var(--text)",display:"flex",alignItems:"center",gap:6}}>
                          {a.ability.name.replace(/-/g," ")}
                          {a.is_hidden&&<span style={{fontSize:10,color:"var(--purple)",background:"var(--purplel)",padding:"1px 5px",borderRadius:3,fontFamily:"var(--mono)"}}>Nascosta</span>}
                        </div>
                        {abilityDescs[a.ability.name]&&<div style={{fontSize:11,color:"var(--text3)",marginTop:2,lineHeight:1.4}}>{abilityDescs[a.ability.name]}</div>}
                      </div>
                    ))}
                  </div>
                  {/* Stats */}
                  {sel.stats.map(s=>(
                    <div key={s.stat.name} style={{display:"flex",alignItems:"center",gap:8,marginBottom:5}}>
                      <span style={{fontSize:10,color:"var(--text3)",width:30,fontFamily:"var(--mono)",textTransform:"uppercase",flexShrink:0}}>{STAT_N[s.stat.name]||s.stat.name}</span>
                      <span style={{fontSize:12,fontFamily:"var(--mono)",fontWeight:700,width:28,textAlign:"right",color:sc(s.base_stat),flexShrink:0}}>{s.base_stat}</span>
                      <div style={{flex:1,height:6,background:"var(--bg4)",borderRadius:3,overflow:"hidden"}}>
                        <div style={{height:"100%",borderRadius:3,background:sc(s.base_stat),width:`${Math.min(100,(s.base_stat/255)*100).toFixed(1)}%`,transition:"width .5s"}}/>
                      </div>
                    </div>
                  ))}
                  {/* Actions */}
                  <div style={{display:"flex",gap:7,marginTop:14,flexWrap:"wrap"}}>
                    <button className="pri" onClick={()=>onAdd(sel)}>+ Aggiungi al team</button>
                    <button onClick={()=>onCalc(sel,1)}>→ Calc P1</button>
                    <button onClick={()=>onCalc(sel,2)}>→ Calc P2</button>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div style={{display:"flex",gap:4,marginBottom:10,flexWrap:"wrap"}}>
              {["stats","moves","evo","forms"].map(t=>(
                <button key={t} className={`itab ${activeTab===t?"on":""}`} onClick={()=>setActiveTab(t)}>
                  {t==="stats"?"Debolezze":t==="moves"?`Mosse (${sel.moves.length})`:t==="evo"?"Evoluzioni":"Forme"}
                </button>
              ))}
            </div>

            {/* Tab content */}
            {activeTab==="stats"&&(
              <div className="card">
                <div className="sec" style={{marginBottom:10}}>Efficacia tipi difensiva</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                  {[0,0.25,0.5,2,4].map(mult=>{
                    const types=Object.entries(defEff).filter(([,m])=>m===mult).map(([t])=>t);
                    if(!types.length&&mult!==0) return null;
                    const labels={0:"Immune",0.25:"×0.25",0.5:"×0.5",2:"×2",4:"×4"};
                    const colors={0:"#64748b",0.25:"#22c55e",0.5:"#86efac",2:"#f97316",4:"#ef4444"};
                    return(
                      <div key={mult} style={{background:"var(--bg3)",border:"1px solid var(--border)",borderRadius:"var(--r)",padding:"8px 12px",minWidth:80}}>
                        <div style={{fontSize:11,fontWeight:700,color:colors[mult],fontFamily:"var(--mono)",marginBottom:5}}>{labels[mult]}</div>
                        <div>{types.length?types.map(t=><Pill key={t} type={t} sm/>):<span style={{fontSize:11,color:"var(--text3)"}}>nessuno</span>}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab==="moves"&&(
              <div className="card">
                <div className="sec" style={{marginBottom:10}}>
                  Mosse apprendibili ({sel.moves.length} totali)
                  {movesLoad&&<span style={{marginLeft:8}}><Spin size={10}/></span>}
                </div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:5,maxHeight:400,overflowY:"auto"}}>
                  {moves.map(m=>(
                    <div key={m.name} style={{background:"var(--bg3)",border:"1px solid var(--border)",borderRadius:"var(--r)",padding:"6px 10px",display:"flex",alignItems:"center",gap:6}}>
                      <Pill type={m.type?.name||"normal"} sm/>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:12,fontWeight:500,textTransform:"capitalize",color:"var(--text)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{m.name.replace(/-/g," ")}</div>
                        <div style={{display:"flex",gap:6,marginTop:1}}>
                          <span style={{fontSize:10,color:"var(--text3)"}}>{m.damage_class?.name}</span>
                          {m.power&&<span style={{fontSize:10,color:"var(--text2)",fontFamily:"var(--mono)"}}>BP:{m.power}</span>}
                          {m.accuracy&&<span style={{fontSize:10,color:"var(--text3)",fontFamily:"var(--mono)"}}>{m.accuracy}%</span>}
                          {m.pp&&<span style={{fontSize:10,color:"var(--text3)",fontFamily:"var(--mono)"}}>PP:{m.pp}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                  {sel.moves.slice(40).map(m=>(
                    <div key={m.move.name} style={{background:"var(--bg3)",border:"1px solid var(--border)",borderRadius:"var(--r)",padding:"6px 10px"}}>
                      <div style={{fontSize:12,textTransform:"capitalize",color:"var(--text2)"}}>{m.move.name.replace(/-/g," ")}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab==="evo"&&(
              <div className="card">
                <div className="sec" style={{marginBottom:10}}>Catena evolutiva</div>
                {evo.length>1?(
                  <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
                    {evo.map((ep,i)=>(
                      <div key={ep.id} style={{display:"flex",alignItems:"center",gap:10}}>
                        {i>0&&<span style={{color:"var(--text3)",fontSize:18}}>→</span>}
                        <div onClick={()=>loadDetail(ep)} style={{textAlign:"center",cursor:"pointer",padding:10,borderRadius:"var(--r)",border:"1px solid var(--border)",background:"var(--bg3)",transition:"border-color .15s"}}
                          onMouseEnter={e=>e.currentTarget.style.borderColor="var(--red)"}
                          onMouseLeave={e=>e.currentTarget.style.borderColor="var(--border)"}>
                          <img src={art(ep.id)} onError={e=>e.target.src=spr(ep.id)} alt={ep.name} style={{width:64,height:64,imageRendering:"pixelated",display:"block"}}/>
                          <div style={{fontSize:11,textTransform:"capitalize",color:"var(--text2)",marginTop:4,fontWeight:500}}>{ep.name}</div>
                          <div style={{fontSize:10,color:"var(--text3)",fontFamily:"var(--mono)"}}>#{pad(ep.id)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ):<div style={{color:"var(--text3)",fontSize:13}}>Nessuna evoluzione.</div>}
              </div>
            )}

            {activeTab==="forms"&&(
              <div className="card">
                <div className="sec" style={{marginBottom:10}}>Forme alternative (Mega, Gmax, Alolan, Galarian, Hisuian...)</div>
                {forms.length>0?(
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))",gap:8}}>
                    {forms.map(f=>(
                      <div key={f.id} onClick={()=>loadDetail(f)} className="poke-card" style={{cursor:"pointer"}}>
                        <img src={art(f.id)} onError={e=>e.target.src=spr(f.id)} alt={f.name} style={{width:80,height:80,imageRendering:"pixelated"}}/>
                        <div style={{fontSize:11,fontWeight:600,textTransform:"capitalize",color:"var(--text)",marginTop:4}}>{f.name.replace(/-/g," ")}</div>
                        <div style={{marginTop:3}}>{f.types.map(t=><Pill key={t.type.name} type={t.type.name} sm/>)}</div>
                        <div style={{fontSize:10,color:"var(--text3)",marginTop:2}}>BST {f.stats.reduce((s,x)=>s+x.base_stat,0)}</div>
                      </div>
                    ))}
                  </div>
                ):<div style={{color:"var(--text3)",fontSize:13}}>Nessuna forma alternativa disponibile.</div>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── META ─────────────────────────────────────────────────────────────────────
function Meta({onCore}){
  const [fmt,setFmt]=useState("champ");
  const list=META_DATA[fmt]||META_DATA.champ;
  const tc={S:"#ef4444",A:"#f97316",B:"#22c55e",C:"#3b82f6"};
  const tb={S:"rgba(239,68,68,.15)",A:"rgba(249,115,22,.15)",B:"rgba(34,197,94,.15)",C:"rgba(59,130,246,.15)"};
  return(
    <div>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16,flexWrap:"wrap"}}>
        <span style={{fontSize:11,color:"var(--text3)",fontFamily:"var(--mono)"}}>Formato:</span>
        {[["champ","Champions VGC 2026"],["smogon","Smogon OU"]].map(([id,label])=>(
          <button key={id} className={`itab ${fmt===id?"on":""}`} onClick={()=>setFmt(id)}>{label}</button>
        ))}
        <span style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:5,fontSize:11,color:"var(--text3)",fontFamily:"var(--mono)"}}>
          <span style={{width:6,height:6,borderRadius:"50%",background:"var(--green)",display:"inline-block",animation:"pulse 2s infinite"}}/>
          Live data
        </span>
      </div>

      <div className="meta-hero" style={{marginBottom:18}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
          <div>
            <div style={{fontSize:10,color:"rgba(255,255,255,.5)",fontFamily:"var(--mono)",textTransform:"uppercase",letterSpacing:".1em",marginBottom:4}}>Formato attivo</div>
            <div style={{fontSize:20,fontWeight:700,color:"#fff"}}>{fmt==="champ"?"Pokémon Champions VGC 2026 · Reg M-A":"Smogon OU Gen IX"}</div>
            <div style={{fontSize:13,color:"rgba(255,255,255,.6)",marginTop:4}}>{list.length} Pokémon · snapshot ultimi 7 giorni</div>
          </div>
          <div style={{display:"flex",gap:8}}>
            {["S","A","B","C"].map(t=>(
              <div key={t} style={{textAlign:"center",background:"rgba(255,255,255,.08)",borderRadius:8,padding:"8px 14px"}}>
                <div style={{fontSize:18,fontWeight:800,color:tc[t],fontFamily:"var(--mono)"}}>{t}</div>
                <div style={{fontSize:10,color:"rgba(255,255,255,.5)"}}>{list.filter(x=>x.tier===t).length}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 300px",gap:16,alignItems:"start"}}>
        <div className="card" style={{padding:0,overflow:"hidden"}}>
          <div style={{padding:"10px 14px",borderBottom:"1px solid var(--border)",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <span className="sec">Usage stats</span>
            <span className="badge">{list.length} mons</span>
          </div>
          {list.map((pk,i)=>(
            <div key={pk.id} className="usage-row">
              <span style={{fontSize:11,color:"var(--text3)",fontFamily:"var(--mono)",width:22,flexShrink:0}}>#{i+1}</span>
              <img src={spr(pk.id)} alt={pk.name} style={{width:42,height:42,imageRendering:"pixelated",flexShrink:0}}/>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:13,fontWeight:600,textTransform:"capitalize",color:"var(--text)"}}>{pk.name}</div>
                <div style={{fontSize:11,color:"var(--text3)"}}>{pk.role}</div>
              </div>
              <span style={{fontSize:10,fontWeight:700,padding:"2px 7px",borderRadius:4,background:tb[pk.tier],color:tc[pk.tier],fontFamily:"var(--mono)",border:`1px solid ${tc[pk.tier]}40`,flexShrink:0}}>{pk.tier}</span>
              <div className="usage-bar"><div className="usage-fill" style={{width:`${Math.min(100,(pk.usage/50)*100).toFixed(0)}%`}}/></div>
              <span style={{fontSize:13,fontWeight:700,fontFamily:"var(--mono)",color:"var(--red)",width:42,textAlign:"right",flexShrink:0}}>{pk.usage.toFixed(1)}%</span>
            </div>
          ))}
        </div>
        <div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:12}}>
            <MetCard n={`${list[0].usage}%`} l="Usage #1"/>
            <MetCard n={list.filter(x=>x.tier==="S").length} l="S-tier"/>
          </div>
          <div className="sec" style={{marginBottom:8}}>Core più usati</div>
          {CORES.map((co,i)=>(
            <div key={i} className="card" style={{padding:10,cursor:"pointer",marginBottom:8}}
              onClick={()=>onCore(co.id1,co.id2)}
              onMouseEnter={e=>e.currentTarget.style.borderColor="var(--red)"}
              onMouseLeave={e=>e.currentTarget.style.borderColor="var(--border)"}>
              <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:4}}>
                <span style={{fontSize:10,color:"var(--text3)",fontFamily:"var(--mono)"}}>#{i+1}</span>
                <img src={spr(co.id1)} style={{width:36,height:36,imageRendering:"pixelated"}} alt=""/>
                <span style={{color:"var(--text3)",fontSize:14}}>+</span>
                <img src={spr(co.id2)} style={{width:36,height:36,imageRendering:"pixelated"}} alt=""/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:11,fontWeight:600,textTransform:"capitalize",color:"var(--text)"}}>{co.p1} / {co.p2}</div>
                  <div style={{fontSize:10,color:"var(--text3)",fontFamily:"var(--mono)"}}>{co.pct}%</div>
                </div>
              </div>
              <div style={{fontSize:11,color:"var(--text3)",lineHeight:1.4}}>{co.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── TEAM BUILDER ─────────────────────────────────────────────────────────────
function calcStat(base,iv,ev,level,nature,key){
  if(key==="hp") return Math.floor((2*base+iv+Math.floor(ev/4))*level/100)+level+10;
  const n=NATURES[nature]||{};
  let s=Math.floor((2*base+iv+Math.floor(ev/4))*level/100)+5;
  if(n.up===key) s=Math.floor(s*1.1);
  if(n.dn===key) s=Math.floor(s*.9);
  return s;
}
function mkMon(p){
  return{poke:p,nickname:"",item:"",ability:p.abilities[0]?.ability.name||"",nature:"Hardy",
    evs:{hp:0,attack:0,defense:0,spatk:0,spdef:0,speed:0},
    ivs:{hp:31,attack:31,defense:31,spatk:31,spdef:31,speed:31},
    moves:["","","",""],tera:"",shiny:false,level:50};
}

// Common competitive items
const COMMON_ITEMS=["Life Orb","Choice Band","Choice Scarf","Choice Specs","Leftovers","Rocky Helmet","Eviolite","Assault Vest","Focus Sash","Weakness Policy","Clear Amulet","Booster Energy","Covert Cloak","Safety Goggles","Sitrus Berry","Lum Berry","Mental Herb","Power Herb","White Herb","Terrain Extender","Loaded Dice","Wide Lens","Zoom Lens","King's Rock","Razor Claw","Throat Spray","Protective Pads","Red Card","Shed Shell"];

function ItemSearch({value,onChange}){
  const [q,setQ]=useState(value||"");
  const [show,setShow]=useState(false);
  const ref=useRef(null);
  useEffect(()=>{setQ(value||"");},[value]);
  const filtered=COMMON_ITEMS.filter(i=>i.toLowerCase().includes(q.toLowerCase())).slice(0,10);
  useEffect(()=>{
    function hc(e){if(ref.current&&!ref.current.contains(e.target)) setShow(false);}
    document.addEventListener("mousedown",hc);return()=>document.removeEventListener("mousedown",hc);
  },[]);
  return(
    <div className="autocomplete" ref={ref}>
      <input value={q} onChange={e=>{setQ(e.target.value);onChange(e.target.value);setShow(true);}} onFocus={()=>setShow(true)} placeholder="es: Life Orb, Choice Scarf..."/>
      {show&&filtered.length>0&&(
        <div className="ac-list">
          {filtered.map(item=>(
            <div key={item} className="ac-item" onMouseDown={()=>{setQ(item);onChange(item);setShow(false);}}>
              <span style={{color:"var(--text)",fontWeight:500}}>{item}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TeamBuilder({team,setTeam}){
  const [active,setActive]=useState(0);
  const [showExport,setShowExport]=useState(false);
  const [copied,setCopied]=useState(false);
  const [aiMsgs,setAiMsgs]=useState([{role:"assistant",content:"Ciao! Sono il tuo AI Coach Pokémon. Costruisci il team e ti analizzo sinergie, copertura e punti deboli. Posso suggerirti set competitivi completi con EVs, mosse e nature."}]);
  const [aiInp,setAiInp]=useState("");
  const [aiLoad,setAiLoad]=useState(false);
  const [learnset,setLearnset]=useState([]);
  const msgsRef=useRef(null);

  useEffect(()=>{msgsRef.current?.scrollTo({top:99999,behavior:"smooth"});},[aiMsgs]);

  const mon=team[active];

  // Load learnset when active pokemon changes
  useEffect(()=>{
    if(!mon?.poke) return setLearnset([]);
    // Load move details for autocomplete
    const moves=mon.poke.moves.map(m=>({name:m.move.name,type:"normal",power:null,cat:""}));
    setLearnset(moves);
    // Load type/power for first 60
    Promise.all(mon.poke.moves.slice(0,60).map(m=>getMoveData(m.move.name).catch(()=>null))).then(data=>{
      const enriched=mon.poke.moves.map(m=>{
        const d=data.find(x=>x?.name===m.move.name);
        return{name:m.move.name,type:d?.type?.name||"normal",power:d?.power,cat:d?.damage_class?.name||""};
      });
      setLearnset(enriched);
    });
  },[mon?.poke?.id]);

  function updMon(fn){setTeam(t=>{const n=[...t];n[active]=fn({...n[active]});return n;});}
  function getStatFinal(key){
    if(!mon?.poke) return "—";
    const base=mon.poke.stats.find(s=>STAT_K[s.stat.name]===key)?.base_stat||0;
    return calcStat(base,mon.ivs[key],mon.evs[key],mon.level,mon.nature,key);
  }
  const totalEVs=mon?Object.values(mon.evs).reduce((a,b)=>a+b,0):0;

  function exportShowdown(){
    return team.filter(m=>m?.poke).map(m=>{
      const lines=[];
      const nick=m.nickname?`${m.nickname} (${m.poke.name})`:m.poke.name;
      lines.push(`${nick}${m.item?` @ ${m.item}`:""}`);
      if(m.ability) lines.push(`Ability: ${m.ability.replace(/-/g," ")}`);
      if(m.level!==50) lines.push(`Level: ${m.level}`);
      if(m.tera) lines.push(`Tera Type: ${m.tera.charAt(0).toUpperCase()+m.tera.slice(1)}`);
      const evArr=Object.entries(m.evs).filter(([,v])=>v>0).map(([k,v])=>`${v} ${STAT_LBL[k]}`);
      if(evArr.length) lines.push(`EVs: ${evArr.join(" / ")}`);
      lines.push(`${m.nature} Nature`);
      const ivArr=Object.entries(m.ivs).filter(([,v])=>v<31).map(([k,v])=>`${v} ${STAT_LBL[k]}`);
      if(ivArr.length) lines.push(`IVs: ${ivArr.join(" / ")}`);
      m.moves.filter(Boolean).forEach(mv=>lines.push(`- ${mv}`));
      return lines.join("\n");
    }).join("\n\n");
  }

  async function sendAI(text){
    if(!text?.trim()) return;
    setAiInp("");setAiMsgs(m=>[...m,{role:"user",content:text}]);setAiLoad(true);
    try{
      const ti=team.filter(Boolean).map(m=>m?.poke?.name).filter(Boolean).join(", ")||"team vuoto";
      const sys=`Sei un esperto di Pokémon competitivo VGC 2026 e Smogon. Team corrente: ${ti}. Meta attuale Champions VGC 2026: Sneasler 43.8%, Garchomp 40.4%, Kingambit 38.2%, Basculegion 38.2%. Dai consigli pratici in italiano con set specifici (EVs/mosse/nature) quando richiesti. Max 4 paragrafi.`;
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1200,system:sys,messages:[...aiMsgs,{role:"user",content:text}].slice(-8)})});
      const d=await res.json();
      setAiMsgs(m=>[...m,{role:"assistant",content:d.content?.map(x=>x.text||"").join("")||"Errore."}]);
    }catch(e){setAiMsgs(m=>[...m,{role:"assistant",content:"Errore connessione AI. Riprova."}]);}
    setAiLoad(false);
  }

  return(
    <div>
      <div className="ps-layout" style={{marginBottom:14}}>
        {/* SIDEBAR */}
        <div className="ps-sidebar">
          <div className="ps-sidebar-head">Il tuo team ({team.filter(m=>m?.poke).length}/6)</div>
          {team.map((m,i)=>(
            <div key={i} className={`ps-slot ${active===i?"on":""}`} onClick={()=>setActive(i)}>
              {m?.poke?(
                <>
                  <img src={spr(m.poke.id)} alt="" onError={e=>e.target.style.opacity=0}/>
                  <div style={{minWidth:0,flex:1}}>
                    <div style={{fontSize:12,fontWeight:600,textTransform:"capitalize",color:"var(--text)",lineHeight:1.2}}>{m.nickname||m.poke.name}</div>
                    <div style={{display:"flex",gap:2,marginTop:1}}>{m.poke.types.map(t=><Pill key={t.type.name} type={t.type.name} sm/>)}</div>
                    {m.item&&<div style={{fontSize:10,color:"var(--text3)",marginTop:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>@ {m.item}</div>}
                  </div>
                  <button onClick={e=>{e.stopPropagation();setTeam(t=>{const n=[...t];n[i]=null;return n;});}} style={{padding:"2px 5px",fontSize:10,color:"var(--text3)",flexShrink:0}}>✕</button>
                </>
              ):(
                <span style={{fontSize:12,color:"var(--text3)",opacity:.5}}>— Slot {i+1} —</span>
              )}
            </div>
          ))}
          <div style={{padding:"10px 12px",borderTop:"1px solid var(--border)",marginTop:"auto"}}>
            <button className="sec" style={{width:"100%",marginBottom:6,fontSize:11}} onClick={()=>setShowExport(!showExport)}>
              {showExport?"Chiudi export":"Export Showdown"}
            </button>
            {showExport&&(
              <>
                <textarea readOnly className="export-box" value={exportShowdown()} rows={8} placeholder="Costruisci il team per esportarlo..." onClick={e=>{e.target.select();navigator.clipboard?.writeText(exportShowdown());setCopied(true);setTimeout(()=>setCopied(false),2000);}}/>
                {copied&&<div style={{fontSize:11,color:"var(--green)",textAlign:"center",marginTop:4}}>✓ Copiato!</div>}
              </>
            )}
          </div>
        </div>

        {/* MAIN EDITOR */}
        <div className="ps-main">
          <div className="ps-main-head">
            <PokeSearch onSelect={p=>{setTeam(t=>{const n=[...t];n[active]=mkMon(p);return n;});}} placeholder="Cerca Pokémon per questo slot..." style={{flex:1}}/>
          </div>
          <div className="ps-main-body">
            {!mon?.poke?(
              <div style={{textAlign:"center",padding:48,color:"var(--text3)"}}>
                <div style={{fontSize:36,marginBottom:10}}>⚔</div>
                <div style={{fontSize:14,fontWeight:500,color:"var(--text2)",marginBottom:6}}>Slot {active+1} vuoto</div>
                <div style={{fontSize:12}}>Cerca un Pokémon in alto per aggiungerlo</div>
              </div>
            ):(
              <>
                {/* Header */}
                <div className="ps-section">
                  <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}>
                    <img src={art(mon.poke.id)} onError={e=>e.target.src=spr(mon.poke.id)} alt="" style={{width:56,height:56,imageRendering:"pixelated"}}/>
                    <div style={{flex:1}}>
                      <div style={{fontSize:17,fontWeight:700,textTransform:"capitalize",color:"var(--text)"}}>{mon.poke.name}</div>
                      <div>{mon.poke.types.map(t=><Pill key={t.type.name} type={t.type.name}/>)}</div>
                    </div>
                    <label style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:"var(--text2)",cursor:"pointer"}}>
                      <input type="checkbox" checked={mon.shiny} onChange={e=>updMon(m=>({...m,shiny:e.target.checked}))}/>
                      ✨ Shiny
                    </label>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                    <div>
                      <div className="ps-section-title">Nickname</div>
                      <input value={mon.nickname} onChange={e=>updMon(m=>({...m,nickname:e.target.value}))} placeholder={mon.poke.name} style={{fontSize:13}}/>
                    </div>
                    <div>
                      <div className="ps-section-title">Livello</div>
                      <input type="number" value={mon.level} min={1} max={100} onChange={e=>updMon(m=>({...m,level:+e.target.value}))} style={{width:"100%",fontSize:13}}/>
                    </div>
                    <div>
                      <div className="ps-section-title">Item</div>
                      <ItemSearch value={mon.item} onChange={v=>updMon(m=>({...m,item:v}))}/>
                    </div>
                    <div>
                      <div className="ps-section-title">Abilità</div>
                      <select value={mon.ability} onChange={e=>updMon(m=>({...m,ability:e.target.value}))}>
                        {mon.poke.abilities.map(a=>(
                          <option key={a.ability.name} value={a.ability.name}>{a.ability.name.replace(/-/g," ")}{a.is_hidden?" (H)":""}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="div"/>

                {/* Tera Type */}
                <div className="ps-section">
                  <div className="ps-section-title">Tera Type</div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
                    <button className="chip" style={{borderColor:!mon.tera?"var(--red)":"",color:!mon.tera?"var(--red)":""}} onClick={()=>updMon(m=>({...m,tera:""}))}>—</button>
                    {ALL_TYPES.map(t=>(
                      <button key={t} onClick={()=>updMon(m=>({...m,tera:t}))}
                        style={{padding:"2px 8px",borderRadius:4,border:mon.tera===t?"2px solid rgba(255,255,255,.4)":"1px solid transparent",background:TC[t],fontSize:10,fontWeight:700,color:"#fff",cursor:"pointer",opacity:mon.tera&&mon.tera!==t?.5:1}}>
                        {t.slice(0,3)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="div"/>

                {/* Moves with autocomplete */}
                <div className="ps-section">
                  <div className="ps-section-title">Mosse — solo mosse che {mon.poke.name} può imparare</div>
                  <div className="ps-moves-grid">
                    {[0,1,2,3].map(i=>(
                      <div key={i}>
                        <MoveSearch
                          moves={learnset}
                          value={mon.moves[i]}
                          onChange={v=>updMon(m=>{const mv=[...m.moves];mv[i]=v;return{...m,moves:mv};})}
                          placeholder={`Mossa ${i+1}...`}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="div"/>

                {/* Nature */}
                <div className="ps-section">
                  <div className="ps-section-title">Natura</div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:2,maxHeight:90,overflowY:"auto"}}>
                    {NATURE_NAMES.map(n=>{
                      const nat=NATURES[n];
                      return(
                        <button key={n} className={`nature-btn ${mon.nature===n?"on":""}`} onClick={()=>updMon(m=>({...m,nature:n}))}>
                          {n}{nat.up?<span style={{fontSize:9,opacity:.7,marginLeft:2}}>(+{nat.up.slice(0,3)})</span>:null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="div"/>

                {/* Stats */}
                <div className="ps-section">
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
                    <div className="ps-section-title">Statistiche — EVs / IVs</div>
                    <div style={{fontSize:11,fontFamily:"var(--mono)",color:totalEVs>508?"var(--red)":"var(--text3)"}}>{totalEVs}/508 EVs</div>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"34px 32px 1fr 32px 1fr 44px",gap:4,marginBottom:6}}>
                    {["","Base","EVs","IVs","","Finale"].map((h,i)=>(
                      <div key={i} style={{fontSize:9,color:"var(--text3)",fontFamily:"var(--mono)",textAlign:"center",textTransform:"uppercase"}}>{h}</div>
                    ))}
                  </div>
                  {EV_KEYS.map(key=>{
                    const base=mon.poke.stats.find(s=>STAT_K[s.stat.name]===key)?.base_stat||0;
                    const final=getStatFinal(key);
                    const nat=NATURES[mon.nature]||{};
                    const up=nat.up===key,dn=nat.dn===key;
                    const statBg=final>120?"#16533a":final>90?"#1a3a5c":final>60?"#5c3a0a":"#5c1a1a";
                    return(
                      <div key={key} className="ps-stat-row">
                        <div className="ps-stat-lbl" style={{color:up?"#4ade80":dn?"#f87171":"var(--text2)"}}>{STAT_LBL[key]}</div>
                        <div className="ps-stat-num">{base}</div>
                        <div style={{display:"flex",alignItems:"center",gap:3}}>
                          <input type="number" value={mon.evs[key]} min={0} max={252} step={4} onChange={e=>updMon(m=>({...m,evs:{...m.evs,[key]:Math.min(252,+e.target.value)}}))} style={{width:36,fontSize:11}}/>
                          <input type="range" min={0} max={252} step={4} value={mon.evs[key]} onChange={e=>updMon(m=>({...m,evs:{...m.evs,[key]:+e.target.value}}))}/>
                        </div>
                        <input type="number" value={mon.ivs[key]} min={0} max={31} onChange={e=>updMon(m=>({...m,ivs:{...m.ivs,[key]:Math.min(31,+e.target.value)}}))} style={{width:36,fontSize:11}}/>
                        <div/>
                        <div className="ps-stat-final" style={{background:statBg}}>{final}</div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* AI Coach */}
      <div className="card">
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
          <span style={{background:"var(--purplel)",color:"#c084fc",fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:4,letterSpacing:".06em",fontFamily:"var(--mono)"}}>AI</span>
          <span style={{fontSize:13,fontWeight:600,color:"var(--text)"}}>Coach Pokémon VGC 2026</span>
          {aiLoad&&<Spin size={12}/>}
        </div>
        <div ref={msgsRef} style={{minHeight:80,maxHeight:200,overflowY:"auto",display:"flex",flexDirection:"column",gap:7,marginBottom:10}}>
          {aiMsgs.map((m,i)=>(
            <div key={i} style={{padding:"8px 12px",borderRadius:"var(--r)",fontSize:12,lineHeight:1.6,maxWidth:"95%",background:m.role==="user"?"var(--purplel)":"var(--bg3)",color:m.role==="user"?"#c084fc":"var(--text)",alignSelf:m.role==="user"?"flex-end":"flex-start",border:`1px solid ${m.role==="user"?"var(--purple)":"var(--border)"}`}}>
              {m.content}
            </div>
          ))}
        </div>
        <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:8}}>
          {["Analizza il team","Punti deboli?","Set competitivo Sneasler","Suggerisci 6° Pokémon","Mosse per Garchomp VGC"].map(c=>(
            <button key={c} className="chip" onClick={()=>sendAI(c)} disabled={aiLoad}>{c}</button>
          ))}
        </div>
        <div style={{display:"flex",gap:8}}>
          <input value={aiInp} onChange={e=>setAiInp(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sendAI(aiInp)} placeholder="Chiedi al coach AI..." disabled={aiLoad} style={{flex:1,fontSize:13}}/>
          <button className="pri" onClick={()=>sendAI(aiInp)} disabled={aiLoad||!aiInp.trim()}>Invia</button>
        </div>
      </div>
    </div>
  );
}

// ─── BATTLE CALCULATOR ────────────────────────────────────────────────────────
function initSlot(p){
  if(!p) return{poke:null,nature:"Hardy",evs:{hp:0,attack:252,defense:0,spatk:252,spdef:0,speed:4},ivs:{hp:31,attack:31,defense:31,spatk:31,spdef:31,speed:31},level:50,item:"",ability:"",status:"healthy",tera:"",boosts:{attack:0,defense:0,spatk:0,spdef:0,speed:0},hp:null};
  return{poke:p,nature:"Hardy",evs:{hp:0,attack:252,defense:0,spatk:252,spdef:0,speed:4},ivs:{hp:31,attack:31,defense:31,spatk:31,spdef:31,speed:31},level:50,item:"",ability:p.abilities[0]?.ability.name||"",status:"healthy",tera:"",boosts:{attack:0,defense:0,spatk:0,spdef:0,speed:0},hp:null};
}
function calcStatFinal(slot,key){
  if(!slot?.poke) return 0;
  const base=slot.poke.stats.find(s=>STAT_K[s.stat.name]===key)?.base_stat||0;
  return calcStat(base,slot.ivs[key],slot.evs[key],slot.level,slot.nature,key);
}
function doDamage(att,def,move,weather,terrain,crit,helpingHand,screens){
  if(!att?.poke||!def?.poke||!move?.power) return null;
  const isPhys=move.damage_class?.name==="physical";
  const atkKey=isPhys?"attack":"spatk";
  const defKey=isPhys?"defense":"spdef";
  let atkStat=calcStatFinal(att,atkKey);
  let defStat=calcStatFinal(def,defKey);
  const ab=att.boosts[atkKey]||0,db=def.boosts[defKey]||0;
  if(ab>0) atkStat=Math.floor(atkStat*(2+ab)/2); else if(ab<0) atkStat=Math.floor(atkStat*2/(2-ab));
  if(db>0) defStat=Math.floor(defStat*(2+db)/2); else if(db<0) defStat=Math.floor(defStat*2/(2-db));
  if(isPhys&&att.status==="burned") atkStat=Math.floor(atkStat*.5);
  let dmg=Math.floor(Math.floor(Math.floor(2*att.level/5+2)*move.power*atkStat/Math.max(1,defStat))/50)+2;
  const mvType=move.type?.name;
  if(weather==="sun"){if(mvType==="fire")dmg=Math.floor(dmg*1.5);else if(mvType==="water")dmg=Math.floor(dmg*.5);}
  if(weather==="rain"){if(mvType==="water")dmg=Math.floor(dmg*1.5);else if(mvType==="fire")dmg=Math.floor(dmg*.5);}
  if(terrain==="electric"&&mvType==="electric") dmg=Math.floor(dmg*1.3);
  if(terrain==="grassy"&&mvType==="grass") dmg=Math.floor(dmg*1.3);
  if(terrain==="psychic"&&mvType==="psychic") dmg=Math.floor(dmg*1.3);
  if(terrain==="misty"&&mvType==="dragon") dmg=Math.floor(dmg*.5);
  if(helpingHand) dmg=Math.floor(dmg*1.5);
  if(crit) dmg=Math.floor(dmg*1.5);
  if(screens){if(isPhys&&screens.reflect)dmg=Math.floor(dmg*.5);if(!isPhys&&screens.lightscreen)dmg=Math.floor(dmg*.5);}
  const defTypes=def.tera?[def.tera]:def.poke.types.map(t=>t.type.name);
  let eff=1;
  defTypes.forEach(dt=>{eff*=(TYPE_CHART[mvType]?.[dt]??1);});
  dmg=Math.floor(dmg*eff);
  const attTypes=att.poke.types.map(t=>t.type.name);
  const stab=att.tera?att.tera===mvType:(attTypes.includes(mvType));
  if(stab) dmg=Math.floor(dmg*1.5);
  const rolls=Array.from({length:16},(_,i)=>Math.floor(dmg*(85+i)/100));
  const defHp=calcStatFinal(def,"hp");
  return{min:rolls[0],max:rolls[15],minPct:(rolls[0]/defHp*100).toFixed(1),maxPct:(rolls[15]/defHp*100).toFixed(1),typeEff:eff,stab,isPhys,defHp,rolls};
}
const WEATHERS=["none","sun","rain","sand","snow"];
const TERRAINS=["none","electric","grassy","psychic","misty"];
const STATUSES=["healthy","burned","poisoned","paralyzed","frozen","asleep"];
const BOOST_RANGE=[-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6];

function CalcPanel({slot,setSlot,label}){
  const [mvDetails,setMvD]=useState([]);
  useEffect(()=>{
    if(!slot?.poke) return;
    Promise.all(slot.poke.moves.slice(0,30).map(m=>getMoveData(m.move.name).catch(()=>null)))
      .then(d=>setMvD(d.filter(m=>m?.power)));
  },[slot?.poke?.id]);
  function upd(fn){setSlot(s=>({...s,...fn(s)}));}
  const hpFinal=calcStatFinal(slot,"hp");

  return(
    <div className="calc-side">
      <div className="calc-head">
        {slot?.poke&&<img src={spr(slot.poke.id)} alt="" style={{width:40,height:40,imageRendering:"pixelated"}}/>}
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:13,fontWeight:600,color:"var(--text)",textTransform:"capitalize",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{slot?.poke?.name||label}</div>
          {slot?.poke&&<div>{slot.poke.types.map(t=><Pill key={t.type.name} type={t.type.name} sm/>)}</div>}
        </div>
      </div>
      <div className="calc-body">
        <PokeSearch onSelect={p=>setSlot(initSlot(p))} placeholder="Cerca Pokémon..." style={{marginBottom:10}}/>
        {slot?.poke&&(
          <>
            {/* Stats table */}
            <div style={{marginBottom:10}}>
              <div style={{display:"grid",gridTemplateColumns:"32px 30px 56px 56px 30px 40px",gap:3,marginBottom:4}}>
                {["Stat","Base","EVs","IVs","","Fin."].map((h,i)=>(
                  <div key={i} style={{fontSize:9,color:"var(--text3)",fontFamily:"var(--mono)",textAlign:"center",textTransform:"uppercase"}}>{h}</div>
                ))}
              </div>
              {EV_KEYS.map(key=>{
                const base=slot.poke.stats.find(s=>STAT_K[s.stat.name]===key)?.base_stat||0;
                const final=calcStatFinal(slot,key);
                const nat=NATURES[slot.nature]||{};
                return(
                  <div key={key} style={{display:"grid",gridTemplateColumns:"32px 30px 56px 56px 30px 40px",gap:3,alignItems:"center",marginBottom:3}}>
                    <div style={{fontSize:10,color:nat.up===key?"#4ade80":nat.dn===key?"#f87171":"var(--text2)",fontFamily:"var(--mono)",fontWeight:600}}>{STAT_LBL[key]}</div>
                    <div style={{fontSize:10,textAlign:"center",color:"var(--text2)",fontFamily:"var(--mono)"}}>{base}</div>
                    <input type="number" value={slot.evs[key]} min={0} max={252} step={4} onChange={e=>upd(s=>({evs:{...s.evs,[key]:+e.target.value}}))} style={{width:"100%",fontSize:11}}/>
                    <input type="number" value={slot.ivs[key]} min={0} max={31} onChange={e=>upd(s=>({ivs:{...s.ivs,[key]:+e.target.value}}))} style={{width:"100%",fontSize:11}}/>
                    <div/>
                    <div style={{textAlign:"center",fontSize:11,fontWeight:700,fontFamily:"var(--mono)",color:sc(final),background:"var(--bg4)",borderRadius:4,padding:"2px 3px"}}>{final}</div>
                  </div>
                );
              })}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:8}}>
              <div>
                <div className="ps-section-title" style={{marginBottom:3}}>Natura</div>
                <select value={slot.nature} onChange={e=>upd(()=>({nature:e.target.value}))} style={{fontSize:11}}>
                  {NATURE_NAMES.map(n=><option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div>
                <div className="ps-section-title" style={{marginBottom:3}}>Livello</div>
                <input type="number" value={slot.level} min={1} max={100} onChange={e=>upd(()=>({level:+e.target.value}))} style={{width:"100%",fontSize:12}}/>
              </div>
              <div>
                <div className="ps-section-title" style={{marginBottom:3}}>Status</div>
                <select value={slot.status} onChange={e=>upd(()=>({status:e.target.value}))} style={{fontSize:11}}>
                  {STATUSES.map(s=><option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <div className="ps-section-title" style={{marginBottom:3}}>Item</div>
                <input value={slot.item} onChange={e=>upd(()=>({item:e.target.value}))} placeholder="Life Orb..." style={{fontSize:12}}/>
              </div>
            </div>
            {/* Tera */}
            <div style={{marginBottom:8}}>
              <div className="ps-section-title" style={{marginBottom:4}}>Tera Type</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:3}}>
                <button className="chip" style={{borderColor:!slot.tera?"var(--red)":"",color:!slot.tera?"var(--red)":""}} onClick={()=>upd(()=>({tera:""}))}>—</button>
                {ALL_TYPES.map(t=>(
                  <button key={t} onClick={()=>upd(()=>({tera:t}))}
                    style={{padding:"2px 5px",borderRadius:3,border:slot.tera===t?"2px solid rgba(255,255,255,.4)":"1px solid transparent",background:TC[t],fontSize:9,fontWeight:700,color:"#fff",cursor:"pointer",opacity:slot.tera&&slot.tera!==t?.5:1}}>
                    {t.slice(0,3)}
                  </button>
                ))}
              </div>
            </div>
            {/* Boosts */}
            <div style={{marginBottom:8}}>
              <div className="ps-section-title" style={{marginBottom:4}}>Stage modificatori</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:4}}>
                {["attack","defense","spatk","spdef","speed"].map(k=>(
                  <div key={k} style={{display:"flex",alignItems:"center",gap:4}}>
                    <span style={{fontSize:10,color:"var(--text2)",fontFamily:"var(--mono)",width:28,flexShrink:0}}>{STAT_LBL[k]}</span>
                    <select value={slot.boosts[k]} onChange={e=>upd(s=>({boosts:{...s.boosts,[k]:+e.target.value}}))} style={{flex:1,fontSize:11,padding:"3px 4px"}}>
                      {BOOST_RANGE.map(v=><option key={v} value={v}>{v>0?"+"+v:v}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>
            {/* HP */}
            <div>
              <div className="ps-section-title" style={{marginBottom:4}}>HP correnti</div>
              <div style={{display:"flex",gap:6,alignItems:"center"}}>
                <input type="number" value={slot.hp??hpFinal} min={0} max={hpFinal} onChange={e=>upd(()=>({hp:+e.target.value}))} style={{width:64,fontSize:12}}/>
                <span style={{fontSize:11,color:"var(--text3)",fontFamily:"var(--mono)"}}>/  {hpFinal}</span>
                <button style={{fontSize:11,padding:"3px 8px"}} onClick={()=>upd(()=>({hp:hpFinal}))}>Max</button>
              </div>
            </div>
            {/* Available moves */}
            {mvDetails.length>0&&(
              <div style={{marginTop:10}}>
                <div className="ps-section-title" style={{marginBottom:5}}>Mosse disponibili</div>
                {mvDetails.map(m=>(
                  <div key={m.name} style={{display:"flex",alignItems:"center",gap:6,padding:"4px 8px",background:"var(--bg3)",borderRadius:"var(--r)",marginBottom:3,border:"1px solid var(--border)"}}>
                    <Pill type={m.type?.name||"normal"} sm/>
                    <span style={{fontSize:11,flex:1,textTransform:"capitalize",color:"var(--text)"}}>{m.name.replace(/-/g," ")}</span>
                    <span style={{fontSize:10,color:"var(--text3)",fontFamily:"var(--mono)"}}>{m.damage_class?.name?.slice(0,4)}</span>
                    <span style={{fontSize:11,fontWeight:700,fontFamily:"var(--mono)",color:"var(--yellow)"}}>{m.power}BP</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function BattleCalc({initP1,initP2}){
  const [s1,setS1]=useState(initSlot(initP1));
  const [s2,setS2]=useState(initSlot(initP2));
  const [weather,setWeather]=useState("none");
  const [terrain,setTerrain]=useState("none");
  const [crit,setCrit]=useState(false);
  const [helpingHand,setHH]=useState(false);
  const [reflect,setReflect]=useState(false);
  const [lightscreen,setLS]=useState(false);
  const [selMv1,setMv1]=useState(null);
  const [selMv2,setMv2]=useState(null);
  const [mv1List,setMv1L]=useState([]);
  const [mv2List,setMv2L]=useState([]);

  useEffect(()=>{if(initP1)setS1(initSlot(initP1));},[initP1?.id]);
  useEffect(()=>{if(initP2)setS2(initSlot(initP2));},[initP2?.id]);

  useEffect(()=>{
    if(!s1?.poke) return setMv1L([]);
    Promise.all(s1.poke.moves.slice(0,30).map(m=>getMoveData(m.move.name).catch(()=>null)))
      .then(d=>{setMv1L(d.filter(m=>m?.power));setMv1(null);});
  },[s1?.poke?.id]);
  useEffect(()=>{
    if(!s2?.poke) return setMv2L([]);
    Promise.all(s2.poke.moves.slice(0,30).map(m=>getMoveData(m.move.name).catch(()=>null)))
      .then(d=>{setMv2L(d.filter(m=>m?.power));setMv2(null);});
  },[s2?.poke?.id]);

  const screens={reflect,lightscreen};
  const res12=selMv1?doDamage(s1,s2,selMv1,weather,terrain,crit,helpingHand,screens):null;
  const res21=selMv2?doDamage(s2,s1,selMv2,weather,terrain,crit,false,screens):null;

  function KOBadge({res}){
    if(!res) return null;
    const o=parseFloat(res.minPct)>=100,t=parseFloat(res.minPct)>=50,th=parseFloat(res.minPct)>=34;
    return <span className="result-ko" style={{background:o?"var(--red)":t?"#f97316":th?"var(--blue)":"var(--bg4)",color:o||t||th?"#fff":"var(--text3)"}}>{o?"⚡ OHKO":t?"⚠ 2HKO":th?"◆ 3HKO":"✓ Sopravvive"}</span>;
  }

  function MoveList({moves,selected,onSelect,attSlot,defSlot}){
    return moves.map(m=>{
      const r=doDamage(attSlot,defSlot,m,weather,terrain,crit,helpingHand,screens);
      return(
        <div key={m.name} className={`move-result-row ${selected?.name===m.name?"on":""}`} onClick={()=>onSelect(selected?.name===m.name?null:m)}>
          <Pill type={m.type?.name||"normal"} sm/>
          <span style={{fontSize:12,flex:1,textTransform:"capitalize",color:"var(--text)",fontWeight:500}}>{m.name.replace(/-/g," ")}</span>
          <span style={{fontSize:10,color:"var(--text3)"}}>{m.power}BP</span>
          <span style={{fontSize:12,fontWeight:700,fontFamily:"var(--mono)",color:r?r.typeEff>=2?"#ef4444":r.typeEff===0?"#64748b":"var(--text2)":"var(--text3)",minWidth:80,textAlign:"right"}}>
            {r&&r.typeEff>0?`${r.minPct}–${r.maxPct}%`:r?.typeEff===0?"Immune":"—"}
          </span>
        </div>
      );
    });
  }

  return(
    <div>
      {/* Field */}
      <div className="card" style={{marginBottom:14}}>
        <div className="sec" style={{marginBottom:10}}>Condizioni di campo</div>
        <div style={{display:"flex",gap:20,flexWrap:"wrap"}}>
          <div>
            <div style={{fontSize:11,color:"var(--text3)",marginBottom:5,fontFamily:"var(--mono)"}}>Meteo</div>
            <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
              {WEATHERS.map(w=><button key={w} className={weather===w?"pri":""} onClick={()=>setWeather(w)} style={{padding:"4px 10px",fontSize:11}}>{w==="none"?"Nessuno":w.charAt(0).toUpperCase()+w.slice(1)}</button>)}
            </div>
          </div>
          <div>
            <div style={{fontSize:11,color:"var(--text3)",marginBottom:5,fontFamily:"var(--mono)"}}>Terreno</div>
            <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
              {TERRAINS.map(t=><button key={t} className={terrain===t?"pri":""} onClick={()=>setTerrain(t)} style={{padding:"4px 10px",fontSize:11}}>{t==="none"?"Nessuno":t.charAt(0).toUpperCase()+t.slice(1)}</button>)}
            </div>
          </div>
          <div>
            <div style={{fontSize:11,color:"var(--text3)",marginBottom:5,fontFamily:"var(--mono)"}}>Modificatori</div>
            <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
              {[[crit,setCrit,"Crit"],[helpingHand,setHH,"Helping Hand"],[reflect,setReflect,"Reflect"],[lightscreen,setLS,"Light Screen"]].map(([val,set,label])=>(
                <label key={label} style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:"var(--text2)",cursor:"pointer"}}>
                  <input type="checkbox" checked={val} onChange={e=>set(e.target.checked)}/>
                  {label}
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Two panels */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
        <CalcPanel slot={s1} setSlot={setS1} label="Pokémon 1 (Attaccante)"/>
        <CalcPanel slot={s2} setSlot={setS2} label="Pokémon 2 (Difensore)"/>
      </div>

      {/* Results */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
        {/* P1 → P2 */}
        <div className="card">
          <div style={{fontSize:11,fontWeight:700,color:"var(--text2)",marginBottom:8,fontFamily:"var(--mono)",textTransform:"capitalize"}}>
            {s1?.poke?.name||"P1"} <span style={{color:"var(--red)"}}>→</span> {s2?.poke?.name||"P2"}
          </div>
          {mv1List.length>0?(
            <div style={{maxHeight:280,overflowY:"auto"}}>
              <MoveList moves={mv1List} selected={selMv1} onSelect={setMv1} attSlot={s1} defSlot={s2}/>
            </div>
          ):<div style={{fontSize:12,color:"var(--text3)",padding:"8px 0"}}>Carica un Pokémon per vedere le mosse</div>}
          {res12&&(
            <div className="result-box">
              <div className="result-big">{res12.min} – {res12.max}</div>
              <div className="result-pct">{res12.minPct}% – {res12.maxPct}%</div>
              <div style={{fontSize:11,color:"var(--text3)",fontFamily:"var(--mono)",margin:"4px 0"}}>HP difensore: {res12.defHp} · Eff: ×{res12.typeEff}{res12.stab?" · STAB":""}</div>
              {res12.typeEff===0?<span style={{fontSize:12,color:"#64748b",fontWeight:700}}>Nessun effetto</span>:<KOBadge res={res12}/>}
            </div>
          )}
        </div>
        {/* P2 → P1 */}
        <div className="card">
          <div style={{fontSize:11,fontWeight:700,color:"var(--text2)",marginBottom:8,fontFamily:"var(--mono)",textTransform:"capitalize"}}>
            {s2?.poke?.name||"P2"} <span style={{color:"var(--red)"}}>→</span> {s1?.poke?.name||"P1"}
          </div>
          {mv2List.length>0?(
            <div style={{maxHeight:280,overflowY:"auto"}}>
              <MoveList moves={mv2List} selected={selMv2} onSelect={setMv2} attSlot={s2} defSlot={s1}/>
            </div>
          ):<div style={{fontSize:12,color:"var(--text3)",padding:"8px 0"}}>Carica un Pokémon per vedere le mosse</div>}
          {res21&&(
            <div className="result-box">
              <div className="result-big">{res21.min} – {res21.max}</div>
              <div className="result-pct">{res21.minPct}% – {res21.maxPct}%</div>
              <div style={{fontSize:11,color:"var(--text3)",fontFamily:"var(--mono)",margin:"4px 0"}}>HP difensore: {res21.defHp} · Eff: ×{res21.typeEff}{res21.stab?" · STAB":""}</div>
              {res21.typeEff===0?<span style={{fontSize:12,color:"#64748b",fontWeight:700}}>Nessun effetto</span>:<KOBadge res={res21}/>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── QUIZ ─────────────────────────────────────────────────────────────────────
const QUIZ={
  champ:[
    {q:"Quale Pokémon guida l'usage in Champions VGC 2026 Reg M-A?",o:["Garchomp","Kingambit","Sneasler","Basculegion"],c:2,ex:"Sneasler è al 43.8% — primo nel meta attuale."},
    {q:"Qual è il core #1 in Champions VGC 2026?",o:["Sneasler+Garchomp","Basculegion+Kingambit","Arcanine+Tyranitar","Gardevoir+Garchomp"],c:1,ex:"Basculegion+Kingambit appare nel 19.4% dei team."},
    {q:"Quale meccanica è presente in Pokémon Champions?",o:["Mega Evolution","Z-Moves","Terastallization","Dynamax"],c:2,ex:"Terastallization è la meccanica di Scarlet & Violet."},
    {q:"Cosa rende Incineroar così usato nel meta doubles?",o:["Alta Velocità","Intimidate + Fake Out","STAB Fuoco","Tera Fairy"],c:1,ex:"Intimidate abbassa l'Attacco nemico ogni volta che entra."},
  ],
  types:[
    {q:"Quale tipo è immune agli attacchi Veleno?",o:["Roccia","Acciaio","Fantasma","Normale"],c:1,ex:"Acciaio è immune al Veleno."},
    {q:"Contro quanti tipi è super efficace il Fata?",o:["2","3","4","1"],c:1,ex:"Fata batte Combattimento, Drago e Buio."},
    {q:"Quanti tipi sono immuni all'Elettro?",o:["1","2","0","3"],c:0,ex:"Solo Terra è immune all'Elettrico."},
    {q:"Quale tipo resiste sia a Fuoco che ad Acqua?",o:["Drago","Roccia","Erba","Acciaio"],c:0,ex:"Drago resiste a entrambi."},
  ],
  speed:[
    {q:"Qual è il Pokémon più veloce in assoluto?",o:["Deoxys-S (180)","Ninjask (160)","Regieleki (200)","Electrode (150)"],c:2,ex:"Regieleki ha 200 Speed — il record assoluto."},
    {q:"Speed base di Garchomp?",o:["92","100","102","108"],c:2,ex:"Garchomp ha 102 Spe."},
    {q:"Tailwind moltiplica la velocità per...?",o:["×1.5","×2","×2.5","×3"],c:1,ex:"Tailwind raddoppia la Speed per 4 turni."},
  ],
  calc:[
    {q:"300 HP, subisce 150 danni. Che % è?",o:["40%","45%","50%","60%"],c:2,ex:"150÷300=50%."},
    {q:"Qual è il roll minimo rispetto al massimo?",o:["80%","85%","90%","95%"],c:1,ex:"Il danno minimo è sempre l'85% del massimo."},
    {q:"Se min roll fa ≥100% HP è garantito come...?",o:["OHKO","2HKO","3HKO","Non determinabile"],c:0,ex:"Se il roll minimo fa KO, l'OHKO è guaranteed."},
  ],
};

function DailyQuiz(){
  const [cat,setCat]=useState("champ");
  const [,upd]=useState(0);
  const bank=QUIZ[cat];
  const today=new Date().getDate()%bank.length;
  const q=bank[today];
  const streak=parseInt(localStorage.getItem("gx_streak")||"0");
  const total=parseInt(localStorage.getItem("gx_total")||"0");
  const correct=parseInt(localStorage.getItem("gx_correct")||"0");
  const key=`gx_${cat}_${new Date().toDateString()}`;
  const answered=localStorage.getItem(key);
  const sel=answered!==null?parseInt(answered):-1;
  function answer(i){
    if(sel>=0) return;
    localStorage.setItem(key,i);
    let s=+localStorage.getItem("gx_streak")||0,t=+localStorage.getItem("gx_total")||0,c=+localStorage.getItem("gx_correct")||0;
    t++;if(i===q.c){s++;c++;}else s=0;
    localStorage.setItem("gx_streak",s);localStorage.setItem("gx_total",t);localStorage.setItem("gx_correct",c);
    upd(n=>n+1);
  }
  return(
    <div style={{maxWidth:520,margin:"0 auto"}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:20}}>
        {[[streak,"🔥","Streak"],[total>0?Math.round(correct/total*100)+"%":"—","🎯","Accuratezza"],[total,"📊","Totale"]].map(([v,ic,l],i)=>(
          <div key={i} className="card" style={{textAlign:"center",padding:16}}>
            <div style={{fontSize:24,marginBottom:4}}>{ic}</div>
            <div style={{fontSize:24,fontWeight:700,fontFamily:"var(--mono)",color:"var(--yellow)"}}>{v}</div>
            <div style={{fontSize:11,color:"var(--text3)"}}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:16}}>
        {[["champ","Champions Meta"],["types","Tipi"],["speed","Speed"],["calc","Calcoli"]].map(([k,l])=>(
          <button key={k} className={`itab ${cat===k?"on":""}`} onClick={()=>setCat(k)}>{l}</button>
        ))}
      </div>
      <div className="card">
        <div style={{fontSize:10,color:"var(--text3)",fontFamily:"var(--mono)",marginBottom:12}}>{new Date().toLocaleDateString("it-IT")} · {cat.toUpperCase()}</div>
        <div style={{fontSize:16,fontWeight:600,marginBottom:18,lineHeight:1.6,color:"var(--text)"}}>{q.q}</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:14}}>
          {q.o.map((opt,i)=>{
            let bg="var(--bg3)",bc="var(--border)",tc="var(--text2)";
            if(sel>=0){if(i===q.c){bg="var(--greenl)";bc="var(--green)";tc="#4ade80";}else if(i===sel){bg="var(--redl)";bc="var(--red)";tc="#ff7070";}}
            return(
              <button key={i} onClick={()=>answer(i)} disabled={sel>=0}
                style={{background:bg,border:`1px solid ${bc}`,borderRadius:"var(--r)",padding:"12px 10px",cursor:sel>=0?"default":"pointer",fontSize:13,textAlign:"center",color:tc,fontFamily:"var(--sans)",fontWeight:500,transition:"all .15s"}}>
                {opt}
              </button>
            );
          })}
        </div>
        {sel>=0?(
          <div style={{padding:"10px 14px",borderRadius:"var(--r)",fontSize:13,lineHeight:1.6,background:sel===q.c?"var(--greenl)":"var(--redl)",color:sel===q.c?"#4ade80":"#ff7070",border:`1px solid ${sel===q.c?"var(--green)":"var(--red)"}`}}>
            {sel===q.c?"✓ Corretto! ":"✗ Risposta: "+q.o[q.c]+". "}{q.ex}
          </div>
        ):(
          <div style={{textAlign:"center",fontSize:11,color:"var(--text3)",fontFamily:"var(--mono)"}}>Scegli una risposta — 1 domanda al giorno</div>
        )}
      </div>
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
const TABS=[["dex","ti ti-book-2","Pokédex"],["meta","ti ti-chart-bar","Meta"],["team","ti ti-sword","Team"],["calc","ti ti-calculator","Calc"],["quiz","ti ti-help","Quiz"]];

export default function App(){
  const [tab,setTab]=useState("dex");
  const [team,setTeam]=useState(Array(6).fill(null));
  const [calcP1,setCalcP1]=useState(null);
  const [calcP2,setCalcP2]=useState(null);

  function addToTeam(p){
    if(team.filter(Boolean).length>=6){alert("Team pieno! (6/6)");return;}
    if(team.find(m=>m?.poke?.id===p.id)){alert(`${p.name} è già nel team.`);return;}
    const idx=team.findIndex(m=>!m?.poke);
    if(idx===-1) return;
    setTeam(t=>{const n=[...t];n[idx]=mkMon(p);return n;});
    setTab("team");
  }
  async function addCore(id1,id2){
    try{
      const [a,b]=await Promise.all([getPoke(id1),getPoke(id2)]);
      setTeam(t=>{
        const n=[...t];
        [a,b].forEach(p=>{
          if(!n.find(m=>m?.poke?.id===p.id)){const i=n.findIndex(m=>!m?.poke);if(i!==-1)n[i]=mkMon(p);}
        });
        return n;
      });
      setTab("team");
    }catch(e){}
  }
  function sendToCalc(p,slot){if(slot===1)setCalcP1(p);else setCalcP2(p);setTab("calc");}
  const teamCount=team.filter(m=>m?.poke).length;

  return(
    <div className="app">
      <div className="topbar">
        <div className="brand">
          <div className="brand-ball">G</div>
          <div>
            <div className="brand-name">GianluxaDex</div>
            <div className="brand-sub">by Gianluxa</div>
          </div>
        </div>
        <div className="nav">
          {TABS.map(([id,ic,label])=>(
            <button key={id} className={`ntab ${tab===id?"on":""}`} onClick={()=>setTab(id)}>
              <i className={ic} aria-hidden="true"/>
              {label}
              {id==="team"&&teamCount>0&&<span className="nbadge">{teamCount}</span>}
            </button>
          ))}
        </div>
      </div>
      <div className="pg">
        {tab==="dex"&&<Pokedex onAdd={addToTeam} onCalc={sendToCalc}/>}
        {tab==="meta"&&<Meta onCore={addCore}/>}
        {tab==="team"&&<TeamBuilder team={team} setTeam={setTeam}/>}
        {tab==="calc"&&<BattleCalc initP1={calcP1} initP2={calcP2}/>}
        {tab==="quiz"&&<DailyQuiz/>}
      </div>
      <div className="footer">
        <span>Dati: <strong>PokéAPI</strong> · AI: <strong>Claude Sonnet</strong> · v5.0</span>
        <span><strong>GianluxaDex</strong> by <strong>Gianluxa</strong> · 2025</span>
      </div>
    </div>
  );
}
