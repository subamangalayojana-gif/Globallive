const sampleRooms = [
  {name:"Luna Studio",tag:"Music & conversation",viewers:128,initials:"LS",tone:"purple"},
  {name:"Nova Live",tag:"Meet the community",viewers:86,initials:"NL",tone:"blue"},
  {name:"Mira Lounge",tag:"Chat & chill",viewers:54,initials:"ML",tone:"rose"},
  {name:"Kai After Hours",tag:"Creator Q&A",viewers:42,initials:"KA",tone:"gold"},
  {name:"The Violet Room",tag:"Live discussions",viewers:31,initials:"VR",tone:"purple"},
  {name:"Skyline Social",tag:"Global hangout",viewers:19,initials:"SS",tone:"blue"}
];
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
let user = null;
let supabaseClient = null;
let authReady = false;
let balance = Number(localStorage.getItem("gl_balance") || 24.50);
let toastTimer;
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600)}
function roomCard(room){return `<article class="room-card"><div class="room-thumb ${room.tone}"><span class="creator-symbol">${room.initials}</span><span class="room-live">● LIVE DEMO</span></div><div class="room-card-body"><h3>${room.name}</h3><p>${room.tag}</p><div class="room-meta"><span class="view-count">◉ ${room.viewers} viewers</span><button class="btn secondary room-open" data-name="${room.name}">View room</button></div></div></article>`}
function renderRooms(){$("#room-grid").innerHTML=sampleRooms.slice(0,3).map(roomCard).join("");$("#creator-grid").innerHTML=sampleRooms.map(roomCard).join("");$$(".room-open").forEach(b=>b.addEventListener("click",()=>openRoom(b.dataset.name)))}
function showView(name){$$(".view").forEach(v=>v.classList.add("hidden"));const target=$("#"+name+"-view");if(target)target.classList.remove("hidden");$$("[data-view]").forEach(a=>a.classList.toggle("active",a.dataset.view===name));window.scrollTo({top:0,behavior:"smooth"})}
$$("[data-view]").forEach(el=>el.addEventListener("click",e=>{e.preventDefault();showView(el.dataset.view)}));
$("#age-check").addEventListener("change",e=>$("#enter-site").disabled=!e.target.checked);
$("#enter-site").addEventListener("click",()=>{if($("#age-check").checked){sessionStorage.setItem("gl_age_ok","1");$("#age-gate").classList.add("hidden")}});
if(sessionStorage.getItem("gl_age_ok")==="1")$("#age-gate").classList.add("hidden");
function openModal(html){$("#modal-content").innerHTML=html;$("#modal").classList.remove("hidden")}
function closeModal(){$("#modal").classList.add("hidden")}
$("#modal-close").addEventListener("click",closeModal);$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal()});
function getSupabaseClient(){
  if(supabaseClient) return supabaseClient;
  const url = window.GLOBAL_LIVE_SUPABASE_URL || "";
  const key = window.GLOBAL_LIVE_SUPABASE_ANON_KEY || "";
  if(!window.supabase || !url.startsWith("https://") || !key ||
     url.includes("PASTE_YOUR_") || key.includes("PASTE_YOUR_")){
    return null;
  }
  supabaseClient = window.supabase.createClient(url, key);
  return supabaseClient;
}
function authForm(mode){
  const signup = mode === "signup";
  const client = getSupabaseClient();
  if(!client){
    openModal(`<p class="eyebrow">SUPABASE SETUP</p><h2>Connect your database</h2>
      <p class="muted">The website files are ready, but the Supabase Project URL and anon/publishable key have not been added yet. Open supabase-config.js and fill in those two values. Never use a service_role or secret key here.</p>`);
    return;
  }
  openModal(`<p class="eyebrow">${signup?"JOIN THE COMMUNITY":"WELCOME BACK"}</p>
    <h2>${signup?"Create your account":"Log in"}</h2>
    <p class="muted">Use an email address you can access. A confirmation email may be required.</p>
    <form id="auth-form">
      ${signup?'<div class="field"><label>Display name</label><input id="auth-name" required maxlength="60" placeholder="Your display name"></div>':''}
      <div class="field"><label>Email address</label><input id="auth-email" type="email" required autocomplete="email" placeholder="you@example.com"></div>
      <div class="field"><label>Password</label><input id="auth-pass" type="password" required minlength="8" autocomplete="${signup?'new-password':'current-password'}" placeholder="At least 8 characters"></div>
      ${signup?'<div class="field"><label>Account type</label><select id="auth-role"><option value="viewer">Viewer</option><option value="creator">Creator applicant</option></select></div>':''}
      <p id="auth-message" class="muted" role="status" aria-live="polite"></p>
      <button class="btn primary full" id="auth-submit" type="submit">${signup?"Create account":"Log in"}</button>
    </form>`);
  $("#auth-form").addEventListener("submit", async e=>{
    e.preventDefault();
    const button=$("#auth-submit");
    const message=$("#auth-message");
    button.disabled=true;
    message.textContent="Please wait…";
    const email=$("#auth-email").value.trim();
    const password=$("#auth-pass").value;
    try{
      if(signup){
        const displayName=$("#auth-name").value.trim();
        const role=$("#auth-role").value;
        const {data,error}=await client.auth.signUp({
          email,password,
          options:{data:{display_name:displayName, account_type:role}}
        });
        if(error) throw error;
        if(data.session){
          user={name:displayName,email,role};
          closeModal(); updateHeader();
          toast("Account created and signed in.");
        }else{
          message.textContent="Registration received. Check your email and confirm your address, then log in.";
          button.disabled=false;
        }
      }else{
        const {data,error}=await client.auth.signInWithPassword({email,password});
        if(error) throw error;
        user={
          name:data.user.user_metadata?.display_name || email.split("@")[0],
          email:data.user.email,
          role:data.user.user_metadata?.account_type || "viewer"
        };
        closeModal(); updateHeader();
        toast("You are logged in.");
      }
    }catch(error){
      message.textContent=error.message || "Something went wrong. Please try again.";
      button.disabled=false;
    }
  });
}
async function updateHeader(){
  const loginButton=$("#login-open");
  const signupButton=$("#signup-open");
  if(user){
    loginButton.textContent=user.name || user.email;
    signupButton.textContent="Log out";
    $("#studio-name").textContent=user.name || user.email;
  }else{
    loginButton.textContent="Log in";
    signupButton.textContent="Join now";
    $("#studio-name").textContent="New Creator";
  }
}
async function initializeAuth(){
  const client=getSupabaseClient();
  if(!client){authReady=true;return;}
  const {data:{session}}=await client.auth.getSession();
  if(session?.user){
    const u=session.user;
    user={name:u.user_metadata?.display_name || u.email?.split("@")[0],email:u.email,role:u.user_metadata?.account_type || "viewer"};
  }
  updateHeader();
  client.auth.onAuthStateChange((_event,session)=>{
    const u=session?.user;
    user=u?{name:u.user_metadata?.display_name || u.email?.split("@")[0],email:u.email,role:u.user_metadata?.account_type || "viewer"}:null;
    updateHeader();
  });
  authReady=true;
}
$("#login-open").addEventListener("click",()=>user?showView(user.role==="creator"?"studio":"home"):authForm("login"));
$("#signup-open").addEventListener("click",async()=>{
  if(user){
    const client=getSupabaseClient();
    if(client) await client.auth.signOut();
    user=null; updateHeader(); toast("Logged out.");
  }else authForm("signup");
});
$("#hero-join").addEventListener("click",()=>authForm("signup"));
function openRoom(name){openModal(`<p class="eyebrow"><span class="live-dot"></span> LIVE ROOM PREVIEW</p><h2>${name}</h2><div class="room-thumb purple" style="height:190px;border-radius:12px;margin:18px 0"><span class="creator-symbol">▶</span></div><p class="muted">This is a simulated room. Camera broadcasting, live video, and real-time chat are not connected in this GitHub Pages prototype.</p><div class="field"><label>Send a demo gift</label><select id="gift-choice"><option value="1">Sparkle — 1 token</option><option value="5">Star — 5 tokens</option><option value="10">Diamond — 10 tokens</option></select></div><button class="btn primary full" id="send-gift">Send demo gift</button>`);$("#send-gift").addEventListener("click",()=>{const value=Number($("#gift-choice").value);if(!user){closeModal();authForm("signup");return}balance+=value*.8;localStorage.setItem("gl_balance",balance.toFixed(2));$("#creator-balance").textContent="$"+balance.toFixed(2);closeModal();toast("Demo gift sent. Creator receives 80% in this simulation.")})}
$("#start-live").addEventListener("click",()=>openModal(`<p class="eyebrow">CREATOR STUDIO</p><h2>Start a live session</h2><p class="muted">Broadcasting is not connected in this demo. A production build needs a streaming provider, verified creator access and moderation.</p><div class="field"><label>Stream title</label><input placeholder="Give your live room a title"></div><button class="btn primary full" id="fake-live">Preview live room</button>`));
document.addEventListener("click",e=>{if(e.target.id==="fake-live"){closeModal();toast("Live preview is not connected yet.")}});
$("#withdraw-demo").addEventListener("click",()=>toast("Demo only: payouts are not enabled."));
$("#report-link").addEventListener("click",e=>{e.preventDefault();openModal(`<p class="eyebrow">SAFETY</p><h2>Report a concern</h2><p class="muted">This demo does not transmit reports. Production reports must reach a staffed moderation team.</p><div class="field"><label>Reason</label><select><option>Underage concern</option><option>Non-consensual content</option><option>Harassment or abuse</option><option>Other safety concern</option></select></div><button class="btn primary full" id="report-demo">Submit demo report</button>`);$("#report-demo").addEventListener("click",()=>{closeModal();toast("Demo report recorded only in this session.")})});
$("#activity-list").innerHTML=[["Gift received · Sparkle","+$0.80"],["Gift received · Star","+$4.00"],["Welcome bonus · Demo","+$19.70"]].map(x=>`<div class="activity-row"><span>${x[0]}</span><span>${x[1]}</span></div>`).join("");
renderRooms();$("#creator-balance").textContent="$"+balance.toFixed(2);initializeAuth();
