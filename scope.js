window.scopeLesson=root=>{
 const selector=s=>s.replace(/#([\w-]+)/g,'[data-local="$1"]')
 return {q:s=>root.querySelector(selector(s)),all:s=>Array.from(root.querySelectorAll(selector(s)))}
}
if(location.hash&&/\/course(?:\.html)?$/.test(location.pathname)){
 const target=window.unwindLink('course.html'+location.hash).split('#')[1]
 if(target&&target!==location.hash.slice(1))history.replaceState(null,'','#'+target)
}
