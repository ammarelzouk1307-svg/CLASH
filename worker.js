// CLASH: serve the app interface and the AI chat API from this same Worker.
const APP_HTML = "<!DOCTYPE html>\n<html lang=\"ar\">\n<head>\n<meta charset=\"UTF-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n<meta name=\"theme-color\" content=\"#050505\"><meta name=\"description\" content=\"CLASH — your AI chat space.\">\n<title>CLASH</title>\n<style>\n:root{color-scheme:dark;--bg:#050505;--muted:#686868;--text:#f5f5f5}\n*{box-sizing:border-box}html,body{margin:0;width:100%;min-height:100%;background:var(--bg);color:var(--text)}\nbody{font-family:Inter,\"Segoe UI\",Arial,sans-serif;min-height:100svh;overflow:hidden;background:radial-gradient(ellipse at 50% 42%,#151515 0%,#090909 40%,#050505 75%)}\n.app{min-height:100svh;display:flex;flex-direction:column;align-items:center;position:relative}\n.brand{position:relative;display:block;width:min(370px,94vw);height:104px;margin-top:-8px;margin-bottom:18px;padding:0;line-height:1;color:#f5f5f5;font-size:clamp(52px,9vw,70px);font-weight:900;letter-spacing:8px;filter:drop-shadow(0 8px 26px #ffffff20);overflow:visible;flex:none}\n.brand-b,.brand-rest{position:absolute;top:5px;white-space:nowrap;background:linear-gradient(180deg,#fff 0%,#e4e4e4 48%,#858585 100%);-webkit-background-clip:text;background-clip:text;color:transparent}\n.brand-b{left:50%;transform:translateX(-50%);z-index:2;opacity:0;animation:bEntrance 2s .25s cubic-bezier(.16,1,.3,1) both}\n.brand-rest{left:calc(50% - 55px);width:0;overflow:hidden;letter-spacing:8px;opacity:0;animation:restUnfold .85s 1.35s cubic-bezier(.16,1,.3,1) both}\n.brand:after{content:\"\";position:absolute;bottom:9px;left:50%;transform:translateX(-50%);width:0;height:2px;border-radius:4px;background:linear-gradient(90deg,transparent,#fff,transparent);box-shadow:0 0 16px #ffffff90;animation:underlineIn .55s 2.25s ease-out forwards}\n@keyframes bEntrance{0%{left:50%;transform:translateX(-50%) scale(.82);opacity:0;filter:blur(5px) drop-shadow(0 0 0 #fff)}12%{opacity:1;transform:translateX(-50%) scale(1.08);filter:blur(0) drop-shadow(0 0 22px #ffffff95)}24%,48%{left:50%;transform:translateX(-50%) scale(1);opacity:1;filter:drop-shadow(0 0 12px #ffffff55)}100%{left:calc(50% - 110px);transform:translateX(0) scale(1);opacity:1;filter:drop-shadow(0 0 12px #ffffff35)}}\n@keyframes restUnfold{0%{width:0;opacity:0;clip-path:inset(0 100% 0 0);transform:translateX(-12px);filter:blur(7px)}22%{opacity:1}100%{width:205px;opacity:1;clip-path:inset(0 0 0 0);transform:translateX(0);filter:blur(0)}}\n@keyframes underlineIn{to{width:84px}}\n.center{position:absolute;top:50%;left:50%;width:min(680px,calc(100% - 36px));transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;transition:top .65s cubic-bezier(.2,.75,.2,1),transform .65s cubic-bezier(.2,.75,.2,1),width .3s}\n.prompt{font-size:clamp(19px,4vw,27px);font-weight:400;letter-spacing:-.5px;color:#777;margin-bottom:25px;transition:opacity .3s,transform .4s}\n.input-wrap{width:100%;position:relative;display:flex;align-items:flex-end;gap:10px;padding:8px 9px 8px 15px;border:1px solid #343434;border-radius:25px;background:linear-gradient(145deg,#191919 0%,#121212 58%,#101010 100%);box-shadow:0 9px 30px #0007,inset 0 1px 0 #ffffff08;transition:border-color .25s,background .25s,box-shadow .25s}\n.input-wrap:focus-within{border-color:#4a4a4a;background:linear-gradient(145deg,#1b1b1b 0%,#141414 58%,#111 100%);box-shadow:0 10px 34px #0009,0 0 0 1px #ffffff08}\ntextarea{display:block;flex:1;min-width:0;width:100%;height:44px;min-height:44px;max-height:170px;resize:none;overflow-y:auto;border:0;outline:0;background:transparent;color:#f2f2f2;padding:10px 3px;font:400 16px/1.5 Inter,\"Segoe UI\",Arial,sans-serif;caret-color:white;scrollbar-width:thin;scrollbar-color:#3b3b3b transparent}\ntextarea::placeholder{color:#777}\n.send-button{flex:none;width:36px;height:36px;display:grid;place-items:center;border:1px solid #484848;border-radius:50%;background:linear-gradient(145deg,#333,#222);color:#f2f2f2;cursor:pointer;box-shadow:0 2px 8px #0006;transition:background .2s,transform .2s,border-color .2s,opacity .2s}\n.send-button:hover:not(:disabled){background:linear-gradient(145deg,#414141,#2c2c2c);border-color:#626262;transform:translateY(-1px)}\n.send-button:active:not(:disabled){transform:scale(.94)}\n.send-button:disabled{opacity:.48;cursor:default;box-shadow:none}\n.send-button svg{width:17px;height:17px;display:block}\n.hint{margin-top:15px;color:#444;font-size:10px;letter-spacing:1px;transition:opacity .25s}\n.app.writing .brand{opacity:0;transform:translateY(-12px);height:0;padding:0;margin:0;overflow:hidden;transition:opacity .3s,transform .3s}\n.app.writing .center{top:auto;bottom:20px;transform:translate(-50%,0)}\n.app.writing .prompt{opacity:0;transform:translateY(14px);height:0;margin:0;overflow:hidden}\n.app.writing .hint{opacity:0;height:0;margin:0}\n.app.writing textarea{height:58px}\n.conversation{position:absolute;top:12%;bottom:92px;left:50%;transform:translateX(-50%);width:min(680px,calc(100% - 36px));max-height:none;overflow:auto;display:none;padding:10px 4px 14px;scrollbar-width:thin;scrollbar-color:#333 transparent}\n.app.has-chat .conversation{display:block}\n.line{display:flex;flex-direction:column;gap:7px;margin:0 0 20px;animation:appear .3s ease both}\n.line.user{align-items:flex-start}.line.ai{align-items:flex-end}\n.line .tag{font-size:10px;letter-spacing:1px;color:#626262}\n.line .bubble{max-width:100%;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.8;font-size:15px;color:#eee;background:transparent;border:0;border-radius:0;padding:0}\n.line.user .bubble{display:inline-block;background:#171717;border:1px solid #333;border-radius:15px;padding:11px 15px}\n.line.ai .bubble{background:transparent;border:0;padding:0}\n.line.ai .bubble.code-response{display:block;width:100%;padding:0}\n.code-card{width:100%;min-width:0;margin:10px 0;border:1px solid #303030;border-radius:13px;overflow:hidden;background:#070707}\n.code-head{height:38px;display:flex;align-items:center;justify-content:space-between;padding:0 11px;background:linear-gradient(90deg,#171717,#101010);border-bottom:1px solid #292929}\n.code-lang{font-size:10px;letter-spacing:1.2px;color:#aaa;text-transform:uppercase}\n.code-copy,.assistant-copy{border:1px solid #353535;border-radius:7px;background:#202020;color:#ddd;padding:5px 10px;font-size:11px;cursor:pointer}\n.code-copy:hover,.assistant-copy:hover{background:#2b2b2b}\n.code-card pre{margin:0;padding:14px;max-width:100%;overflow:auto;color:#e9e9e9;font:13px/1.7 ui-monospace,SFMono-Regular,Consolas,monospace;white-space:pre}\n.code-card code{font:inherit}\n.assistant-actions{display:flex;justify-content:flex-start;gap:8px;margin-top:8px}\n.assistant-copy{background:transparent;border-color:transparent;color:#777;padding:4px 8px}\n.assistant-copy:hover{background:#171717;border-color:#303030;color:#ddd}\n.conversation::-webkit-scrollbar{width:4px}\n.conversation::-webkit-scrollbar-track{background:transparent}\n.conversation::-webkit-scrollbar-thumb{background:#292929;border-radius:9px}\n.conversation:hover::-webkit-scrollbar-thumb{background:#454545}\ntextarea::-webkit-scrollbar{width:3px}\ntextarea::-webkit-scrollbar-track{background:transparent}\ntextarea::-webkit-scrollbar-thumb{background:#343434;border-radius:8px}\n@keyframes appear{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}\n@media(max-width:600px){.center{width:calc(100% - 28px)}.app.writing .center{bottom:14px}.input-wrap{border-radius:16px}textarea{font-size:16px;padding:10px 3px}.input-wrap{padding:7px 8px 7px 13px;border-radius:23px}.send-button{width:35px;height:35px}.conversation{top:8%;bottom:82px;width:calc(100% - 28px);max-height:none}}\n@media(prefers-reduced-motion:reduce){.center,.prompt,.hint,.input-wrap,.brand,.brand-b,.brand-rest,.brand:after,.line{animation:none!important;transition:none!important}.brand-b{left:calc(50% - 110px);transform:none}.brand-rest{left:calc(50% - 55px);width:205px;opacity:1;clip-path:none;filter:none;transform:none}}\n</style>\n</head>\n<body>\n<div class=\"app\" id=\"app\">\n<section class=\"center\" id=\"center\">\n<div class=\"brand\" aria-label=\"CLASH\"><span class=\"brand-b\">C</span><span class=\"brand-rest\">LASH</span></div>\n<div class=\"prompt\">What’s on your mind?</div>\n<div class=\"input-wrap\">\n<textarea id=\"writing\" aria-label=\"اكتب رسالتك\" placeholder=\"اكتب اللي في بالك...\" rows=\"1\"></textarea>\n<button class=\"send-button\" id=\"sendButton\" type=\"button\" aria-label=\"إرسال\" title=\"إرسال\">\n<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 19V5\"/><path d=\"m6 11 6-6 6 6\"/></svg>\n</button>\n</div>\n<div class=\"hint\">A QUIET SPACE FOR YOUR THOUGHTS</div>\n</section>\n<section class=\"conversation\" id=\"conversation\" aria-live=\"polite\"></section>\n</div>\n<script>\nconst WORKER_URL=window.location.origin;\nconst app=document.getElementById('app'),writing=document.getElementById('writing'),conversation=document.getElementById('conversation'),sendButton=document.getElementById('sendButton');\nlet history=[],busy=false;\nfunction update(){const hasText=writing.value.trim().length>0||history.length>0;app.classList.toggle('writing',hasText);app.classList.toggle('has-chat',history.length>0);writing.style.height='44px';writing.style.height=Math.max(44,Math.min(writing.scrollHeight,170))+'px';sendButton.disabled=!writing.value.trim()||busy}\nfunction addLine(role,text){app.classList.add('has-chat');const line=document.createElement('div');line.className='line '+role;const tag=document.createElement('div');tag.className='tag';tag.textContent=role==='user'?'YOU':'CLASH';const bubble=document.createElement('div');bubble.className='bubble';bubble.textContent=text;line.append(tag,bubble);conversation.append(line);conversation.scrollTop=conversation.scrollHeight;return bubble}\nfunction renderAssistantReply(target,text){\n  const pattern=/```([^\\n`]*?)\\r?\\n([\\s\\S]*?)```/g;\n  let match,last=0,found=false;\n  while((match=pattern.exec(text))!==null){\n    found=true;\n    if(match.index>last)target.append(document.createTextNode(text.slice(last,match.index)));\n    const language=(match[1]||'code').trim()||'code';\n    const source=match[2].replace(/\\r?\\n$/,'');\n    const card=document.createElement('div');card.className='code-card';\n    const head=document.createElement('div');head.className='code-head';\n    const label=document.createElement('span');label.className='code-lang';label.textContent=language;\n    const copy=document.createElement('button');copy.className='code-copy';copy.type='button';copy.textContent='نسخ الكود';\n    copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(source);copy.textContent='تم النسخ';setTimeout(()=>copy.textContent='نسخ الكود',1500)}catch(e){copy.textContent='تعذر النسخ';setTimeout(()=>copy.textContent='نسخ الكود',1500)}});\n    head.append(label,copy);\n    const pre=document.createElement('pre');const code=document.createElement('code');code.textContent=source;pre.append(code);\n    card.append(head,pre);target.append(card);last=pattern.lastIndex;\n  }\n  if(!found){target.textContent=text;return}\n  if(last<text.length)target.append(document.createTextNode(text.slice(last)));\n  target.classList.add('code-response');\n}\nfunction addAssistantCopy(line,text){\n  const actions=document.createElement('div');\n  actions.className='assistant-actions';\n  const button=document.createElement('button');\n  button.type='button';button.className='assistant-copy';button.textContent='نسخ الرد';\n  button.addEventListener('click',async()=>{\n    try{await navigator.clipboard.writeText(text);button.textContent='تم النسخ';setTimeout(()=>button.textContent='نسخ الرد',1500)}\n    catch(e){button.textContent='تعذر النسخ';setTimeout(()=>button.textContent='نسخ الرد',1500)}\n  });\n  actions.append(button);line.append(actions);\n}\nasync function send(){const text=writing.value.trim();if(!text||busy)return;writing.value='';update();addLine('user',text);history.push({role:'user',content:text});update();busy=true;update();const reply=addLine('ai','جاري التفكير...');try{if(WORKER_URL==='ADD_YOUR_WORKER_URL_HERE')throw new Error('لسه محتاجين رابط Worker العام من Cloudflare');const response=await fetch(WORKER_URL.replace(/\\/$/, '')+'/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:history})});const data=await response.json();if(!response.ok)throw new Error(data.error||'فشل الاتصال');renderAssistantReply(reply,data.reply||'لم يصل رد');addAssistantCopy(reply.parentElement,data.reply||'لم يصل رد');history.push({role:'assistant',content:data.reply||''})}catch(error){reply.textContent='تعذر الرد: '+error.message;reply.style.color='#d99'}finally{busy=false;update();writing.focus();conversation.scrollTop=conversation.scrollHeight}}\nsendButton.addEventListener('click',send);writing.addEventListener('input',update);writing.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}if(e.key==='Escape'&&!history.length){writing.value='';update();writing.blur()}});update();\n</script>\n</body></html>";
const MODEL = "openai/gpt-oss-120b";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = {
      "Access-Control-Allow-Origin": url.origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json; charset=utf-8"
    };

    // Open the Worker URL to see the CLASH app.
    if ((url.pathname === "/" || url.pathname === "/index.html") && request.method === "GET") {
      return new Response(APP_HTML, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store"
        }
      });
    }

    if (url.pathname === "/chat" && request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (url.pathname !== "/chat") {
      return new Response(JSON.stringify({ error: "Not found. Open the CLASH app at the Worker root URL." }), {
        status: 404,
        headers: cors
      });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "The chat endpoint accepts POST requests only." }), {
        status: 405,
        headers: { ...cors, "Allow": "POST, OPTIONS" }
      });
    }

    if (!env.GROQ_API_KEY) {
      return new Response(JSON.stringify({ error: "Missing GROQ_API_KEY secret in Worker settings." }), {
        status: 500,
        headers: cors
      });
    }

    try {
      const body = await request.json();
      if (!Array.isArray(body.messages) || body.messages.length === 0) {
        return new Response(JSON.stringify({ error: "Messages are required." }), {
          status: 400,
          headers: cors
        });
      }

      const messages = [
        {
          role: "system",
          content: "You are CLASH, an Arabic-friendly AI assistant. If the user asks who you are, what your name is, or who made you, answer exactly in Arabic: أنا مساعد ذكي اسمه CLASH، تم صناعتي من قبل المهندس عمار. Reply in the user's language otherwise. When you include code, wrap only the code itself in fenced Markdown blocks with an appropriate language label. Keep every explanation before or after the code block as ordinary text outside the fences. Never wrap the entire answer in a code block just because it contains code. If there is no code, do not use a code block."
        },
        ...body.messages.slice(-24).map(m => ({
          role: ["user", "assistant"].includes(m.role) ? m.role : "user",
          content: String(m.content || "").slice(0, 12000)
        }))
      ];

      const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: MODEL,
          messages,
          temperature: 0.7,
          max_tokens: 1800
        })
      });

      const data = await upstream.json();
      if (!upstream.ok) {
        return new Response(JSON.stringify({
          error: data?.error?.message || "Groq request failed.",
          status: upstream.status
        }), {
          status: 502,
          headers: cors
        });
      }

      return new Response(JSON.stringify({
        reply: data.choices?.[0]?.message?.content || "لم يصل رد من النموذج."
      }), {
        headers: cors
      });
    } catch (err) {
      return new Response(JSON.stringify({
        error: "Worker error: " + (err?.message || "Unknown error")
      }), {
        status: 500,
        headers: cors
      });
    }
  }
};
