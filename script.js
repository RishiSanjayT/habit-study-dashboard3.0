let habits = JSON.parse(localStorage.getItem("habits")) || []
let dailyProgress = JSON.parse(localStorage.getItem("dailyProgress")) || new Array(31).fill(0)
let pdfFiles = JSON.parse(localStorage.getItem("pdfFiles")) || []

let chart

init()

function init(){

generateGreeting()
generateQuote()

renderHabits()
updateStats()
updateChampion()
updateFocus()
updateProgress()

generateCalendar()
generateHeatmap()
generateWeekly()

updateChart()
renderPDFs()

loadTheme()

}

function showPage(page){

document.getElementById("dashboardPage").style.display="none"
document.getElementById("studyPage").style.display="none"

if(page==="dashboard") document.getElementById("dashboardPage").style.display="block"
if(page==="study") document.getElementById("studyPage").style.display="block"

}

function addHabit(){

let name=document.getElementById("habitInput").value
let note=document.getElementById("habitNote").value

if(name==="") return

habits.push({name,note,completed:false,streak:0})

save()
init()

}

function renderHabits(){

let list=document.getElementById("habitList")
list.innerHTML=""

habits.forEach((h,i)=>{

let li=document.createElement("li")

if(h.completed) li.classList.add("completed")

li.innerHTML=`
<div>
<strong>${h.name}</strong><br>
<small>${h.note}</small>
🔥${h.streak}
</div>

<div>
<button onclick="toggleHabit(${i})">✔</button>
<button onclick="deleteHabit(${i})">✖</button>
</div>
`

list.appendChild(li)

})

}

function toggleHabit(i){

habits[i].completed=!habits[i].completed

if(habits[i].completed){

habits[i].streak++

let today=new Date().getDate()

dailyProgress[today]=1

}

localStorage.setItem("dailyProgress",JSON.stringify(dailyProgress))

save()
init()

}

function deleteHabit(i){

habits.splice(i,1)

save()
init()

}

function save(){
localStorage.setItem("habits",JSON.stringify(habits))
}

function updateStats(){

document.getElementById("totalHabits").innerText=habits.length

let completed=habits.filter(h=>h.completed).length
document.getElementById("completedToday").innerText=completed

let best=Math.max(0,...habits.map(h=>h.streak))
document.getElementById("bestStreak").innerText=best

}

function updateChampion(){

if(habits.length===0){
document.getElementById("championText").innerText="None yet"
return
}

let best=habits.reduce((max,h)=>h.streak>max.streak?h:max,habits[0])

document.getElementById("championText").innerText=`${best.name} – ${best.streak} day streak`

}

function updateFocus(){

let focus=document.getElementById("focusList")
focus.innerHTML=""

habits.forEach(h=>{
let li=document.createElement("li")
li.innerText=h.name
focus.appendChild(li)
})

}

function updateProgress(){

let completed=habits.filter(h=>h.completed).length
let percent=habits.length?Math.round(completed/habits.length*100):0

document.getElementById("progressPercent").innerText=percent+"%"

}

function generateGreeting(){

let h=new Date().getHours()
let text=h<12?"Good Morning":h<18?"Good Afternoon":"Good Evening"

document.getElementById("greeting").innerText=text+" 👋"

}

function generateQuote(){

let quotes=[
"Small habits make big changes.",
"Consistency beats motivation.",
"Success is built daily.",
"Stay disciplined."
]

document.getElementById("quoteText").innerText=quotes[Math.floor(Math.random()*quotes.length)]

}

function generateCalendar(){

let calendar=document.getElementById("calendar")
calendar.innerHTML=""

for(let i=1;i<=30;i++){

let d=document.createElement("div")
d.className="day"
d.innerText=i

if(dailyProgress[i]===1){
d.style.background="#216e39"
d.style.color="white"
}

calendar.appendChild(d)

}

}

function generateHeatmap(){

let heat=document.getElementById("heatmap")
heat.innerHTML=""

for(let i=1;i<=30;i++){

let box=document.createElement("div")
box.className="heatbox"

if(dailyProgress[i]===1){
box.classList.add("level3")
}

heat.appendChild(box)

}

}

function generateWeekly(){

let weekly=document.getElementById("weekly")
weekly.innerHTML=""

let days=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]

let todayDay=new Date().getDay()
let today=new Date().getDate()

days.forEach((d,i)=>{

let box=document.createElement("div")

let color=(i===todayDay && dailyProgress[today]===1)?"#216e39":"#ddd"

box.innerHTML=`<small>${d}</small><div class="weekbox" style="background:${color}"></div>`

weekly.appendChild(box)

})

}

function updateChart(){

let ctx=document.getElementById("progressChart")

if(chart) chart.destroy()

chart=new Chart(ctx,{
type:"bar",
data:{
labels:habits.map(h=>h.name),
datasets:[{
label:"Streak",
data:habits.map(h=>h.streak)
}]
}
})

}

function toggleTheme(){

document.body.classList.toggle("dark")

localStorage.setItem("theme",document.body.classList.contains("dark")?"dark":"light")

}

function loadTheme(){

let theme=localStorage.getItem("theme")

if(theme==="dark") document.body.classList.add("dark")

}

/* STUDY MATERIAL FUNCTIONS */

function uploadPDF(){

let input=document.getElementById("pdfUpload")
let file=input.files[0]

if(!file) return

let category=document.getElementById("category").value

let url=URL.createObjectURL(file)

pdfFiles.push({name:file.name,url:url,category:category})

localStorage.setItem("pdfFiles",JSON.stringify(pdfFiles))

renderPDFs()

}

function renderPDFs(){

let list=document.getElementById("pdfList")
list.innerHTML=""

pdfFiles.forEach((pdf,i)=>{

let div=document.createElement("div")
div.className="pdf-item"

div.innerHTML=`
<b>[${pdf.category}]</b>
<button onclick="openPDF('${pdf.url}')">${pdf.name}</button>
<button onclick="deletePDF(${i})">Delete</button>
`

list.appendChild(div)

})

}

function openPDF(url){

document.getElementById("pdfViewer").src=url

}

function deletePDF(i){

pdfFiles.splice(i,1)

localStorage.setItem("pdfFiles",JSON.stringify(pdfFiles))

renderPDFs()

document.getElementById("pdfViewer").src=""

}

function searchPDF(){

let query=document.getElementById("pdfSearch").value.toLowerCase()

let items=document.querySelectorAll(".pdf-item")

items.forEach(item=>{

let text=item.innerText.toLowerCase()

item.style.display=text.includes(query)?"block":"none"

})

}

let dropZone=document.getElementById("dropZone")

dropZone.addEventListener("dragover",(e)=>{
e.preventDefault()
dropZone.classList.add("dragover")
})

dropZone.addEventListener("dragleave",()=>{
dropZone.classList.remove("dragover")
})

dropZone.addEventListener("drop",(e)=>{

e.preventDefault()

dropZone.classList.remove("dragover")

document.getElementById("pdfUpload").files=e.dataTransfer.files

})