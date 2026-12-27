function renderPage({parentElement}){
  const page=parentElement.querySelector(".field-page")
  if(page.ready)return
  page.ready=true
  const shell=page.closest(".shell")
  const find=s=>page.querySelector(s)
  const guides=JSON.parse(find("#fg-data").textContent)
  const english=[
    ["Paper and packaging","Can this carton go with paper?","Flatten clean, dry tea or cereal cartons.","Remove liners and loose food first.","Keep greasy pieces separate and check local collection rules."],
    ["Hygiene products","How do I wrap used hygiene products?","Fold the used pad or diaper inward.","Wrap it in paper or a disposal pouch.","Keep it in a covered sanitary bin for separate collection."],
    ["Batteries","Where do spent batteries go?","Store used batteries away from household waste.","Keep them out of reach of children.","Use an authorised battery collection point or recycler."],
    ["Kitchen scraps","How do I sort after cooking?","Put vegetable trimmings and loose tea leaves in the wet bin.","Empty and dry packaging before sorting.","Keep hygiene products and special care items separate."],
    ["Unfamiliar items","What if I cannot identify the material?","Keep the item separate while you check.","Look up its material and condition on the home page.","Confirm collection details with your municipality."],
    ["Local collection","Which neighbourhood should I select?","Use your colony name and sector to narrow the search.","Choose Shahpura village or sector A or B as appropriate.","Confirm collection points and times with your municipality."]
  ]
  const hindi=[
    ["कागज़ और गत्ता","गत्ते का डिब्बा कहाँ रखें?","साफ़, सूखा और बिना कोटिंग वाला गत्ता नीले डिब्बे में रखें।","तेल लगा हिस्सा साफ़ कागज़ से अलग रखें।","तेल लगे गत्ते के लिए स्थानीय सफ़ाईकर्मी से पूछें।"],
    ["सैनिटरी कचरा","सैनिटरी कचरा कैसे लपेटें?","इस्तेमाल हुए पैड और डायपर कागज़ या उनकी थैली में अच्छी तरह लपेटें।","इन्हें ढक्कन वाले लाल डिब्बे में रखें।","इन्हें गीले और सूखे कचरे से अलग सौंपें।"],
    ["बैटरियाँ","पुरानी बैटरियाँ कहाँ दें?","इन्हें घर के दूसरे कचरे में न मिलाएँ।","बच्चों की पहुँच से दूर रखें।","अधिकृत बैटरी संग्रहकर्ता या रीसायक्लर से संपर्क करें।"],
    ["रसोई की आदतें","रसोई में चार तरह का कचरा","बचा खाना और चायपत्ती निथारकर हरे डिब्बे में डालें।","साफ़ सूखे डिब्बे और कागज़ नीले डिब्बे में रखें।","लपेटा हुआ सैनिटरी कचरा और विशेष देखभाल वाला कचरा अलग रखें।"],
    ["अनजान चीज़ें","सही डिब्बा पता न हो तो क्या करें?","अंदाज़ा लगाने के बजाय चीज़ को अलग रखें।","होम पेज पर उसकी स्थिति और सामग्री जाँचें।","संग्रह केंद्र और समय की पुष्टि नगर निगम से करें।"],
    ["स्थानीय संग्रह","कौन सा इलाका चुनें?","कॉलोनी और सेक्टर के नाम से खोजें।","शाहपुरा गाँव या शाहपुरा सेक्टर ए और बी में से सही इलाका चुनें।","कचरा देने की जगह और समय की पुष्टि नगर निगम से करें।"]
  ]
  const examples=JSON.parse(shell.querySelector("#sorting-examples").textContent)
  const sources=[
    examples.filter(([,name])=>/paper|carton|cardboard|envelope/i.test(name) && !/plastic/i.test(name)),
    examples.filter(([type])=>type==="Sanitary"),
    examples.filter(([,name])=>/battery|alkaline|zinc/i.test(name)),
    examples.filter(([type])=>type==="Wet")
  ]
  let offset=Math.floor(Math.random()*1000)
  function showExample(i){
    const node=find("#fg-reader").querySelectorAll(".fg-topic")[i]?.querySelector(".fg-example")
    if(!node)return
    const hi=shell.dataset.lang==="hi"
    const pool=sources[i]
    const example=pool[offset%pool.length]
    node.textContent=(hi?"उदाहरण · ":"Example · ")+example[hi?2:1]
  }
  let selected=0
  const scroll=target=>target.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})
  function render(){
    const hi=shell.dataset.lang==="hi"
    const topics=hi?hindi:english
    const list=find("#fg-list")
    const reader=find("#fg-reader")
    find("#fg-start").textContent=hi?"गाइड पढ़ें ↓":"Read the guide ↓"
    find("#fg-start").onclick=()=>scroll(find(".fg-reading"))
    list.replaceChildren()
    list.setAttribute("aria-label",hi?"विषय":"Guide topics")
    guides.forEach((g,i)=>{
      const btn=document.createElement("button")
      btn.innerHTML=`<span>0${i+1}</span>${topics[i][0]}`
      btn.setAttribute("aria-current",String(i===selected))
      btn.onclick=()=>{
        if(i!==selected) offset++
        selected=i
        showExample(i)
        list.querySelectorAll("button").forEach((el,n)=>el.setAttribute("aria-current",String(n===i)))
        reader.querySelectorAll(".fg-topic").forEach((el,n)=>el.setAttribute("aria-hidden",String(n!==i)))
      }
      list.append(btn)
    })
    reader.innerHTML=guides.map((g,i)=>{
      const [topic,title,...steps]=topics[i]
      const local=i>=4
      return `<section class="fg-topic" aria-hidden="${i!==selected}">
        <b>${topic}</b><h2>${title}</h2><ul>${steps.map(s=>"<li>"+s+"</li>").join("")}</ul>
        ${i<sources.length?'<p class="fg-example"></p>':""}
        <div><a href="${g.source_url}" target="_blank" rel="noopener noreferrer">${hi?"आधिकारिक स्रोत":"Official source"} ↗</a>
        <a href="${local?"/map":"/sorter"}" target="_self">${local?(hi?"इलाका खोजें":"Find your locality"):(hi?"सूची खोलें":"Open checklist")} →</a></div></section>`
    }).join("")
    sources.forEach((_,i)=>showExample(i))
  }
  shell.addEventListener("bc-lang-change",render,{signal:shell.listeners.signal})
  render()
}
